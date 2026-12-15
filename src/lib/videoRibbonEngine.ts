import * as THREE from 'three';
import { R2_BASE, VENTURES, type VentureItem } from '../data/projects';

export interface RibbonDomRefs {
  track: HTMLElement;
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  l1: HTMLElement;
  l2: HTMLElement;
  cap: HTMLElement;
  hint: HTMLElement;
  pager: HTMLElement;
  cross: HTMLElement;
  glow: HTMLElement;
  rule: HTMLElement;
  nameEl: HTMLElement;
  playBtn: HTMLElement;
  playRing: SVGCircleElement;
}

export interface RibbonEngineOptions {
  refs: RibbonDomRefs;
  onSelectVenture: (venture: VentureItem) => void;
  onProgressChange?: (p: number) => void;
  onPlayingChange?: (playing: boolean) => void;
}

export interface RibbonEngineHandle {
  setFrozen: (value: boolean) => void;
  scrollToProgress: (targetProgress: number) => void;
  toggleCinematicPlay: () => void;
  stopCinematicPlay: () => void;
  getProgress: () => number;
  destroy: () => void;
}

interface GridRect {
  x: number;
  y: number;
  w: number;
  h: number;
  vw: number;
  vh: number;
  c: number;
  r: number;
}

interface RibbonCard {
  i: number;
  venture: VentureItem;
  v: HTMLVideoElement;
  tex: THREE.VideoTexture;
  geo: THREE.PlaneGeometry;
  mat: THREE.ShaderMaterial;
  mesh: THREE.Mesh;
  rect: GridRect | null;
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - (1 - t) ** 3;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function createVideoRibbonEngine({
  refs,
  onSelectVenture,
  onProgressChange,
  onPlayingChange,
}: RibbonEngineOptions): RibbonEngineHandle {
  const isSoftwareGl = detectSoftwareWebGL();

  /* ---------- renderer ---------- */
  const renderer = new THREE.WebGLRenderer({
    canvas: refs.canvas,
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

  const scene = new THREE.Scene();
  const FOV = 35;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

  /* ---------- ribbon path ---------- */
  let path: THREE.CatmullRomCurve3 | null = null;
  let PATH_L = 1;
  const SAMPLES = 1200;
  const pathP: THREE.Vector3[] = [];
  const pathT: THREE.Vector3[] = [];
  const PH0 = -1.5;
  const PH1 = Math.PI * 2 + 1.35;

  function buildPath() {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160;
      const ph = mix(PH0, PH1, t);
      const cs = Math.cos(ph);
      const u = 2 * t - 1;
      // Shallow arc close to camera, then long runs far behind it
      const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
      const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
      pts.push(
        new THREE.Vector3(
          edge * Math.sin(ph) * depth * 0.561,
          0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63,
          -depth
        )
      );
    }
    path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    path.arcLengthDivisions = 1500;
    PATH_L = path.getLength();
    pathP.length = 0;
    pathT.length = 0;
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES;
      pathP.push(path.getPointAt(u));
      pathT.push(path.getTangentAt(u));
    }
  }

  const at = (s: number, outPos: THREE.Vector3, outTan: THREE.Vector3) => {
    const f = clamp(s / PATH_L) * SAMPLES;
    const i = Math.min(SAMPLES - 1, Math.floor(f));
    const k = f - i;
    outPos.lerpVectors(pathP[i], pathP[i + 1], k);
    outTan.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
  };

  /* ---------- cards ---------- */
  const CARD_W = 2.1;
  const CARD_H = 1.32;
  const GAP = 0.03;
  const STEP = CARD_W + GAP;
  const NX = 28;
  const NY = 3;

  const vs = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const fs = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.075),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
}`;

  const cards: RibbonCard[] = VENTURES.map((venture, i) => {
    const v = document.createElement('video');
    Object.assign(v, {
      crossOrigin: 'anonymous',
      muted: true,
      loop: true,
      playsInline: true,
      preload: 'auto',
      src: R2_BASE + venture.videoPath,
    });
    v.setAttribute('playsinline', '');
    v.setAttribute('muted', '');

    const tex = new THREE.VideoTexture(v);
    tex.colorSpace = THREE.NoColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;

    const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
    const mat = new THREE.ShaderMaterial({
      vertexShader: vs,
      fragmentShader: fs,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        map: { value: tex },
        cover: { value: new THREE.Vector2(1, 1) },
        aspect: { value: CARD_W / CARD_H },
        ready: { value: 0 },
        radius: { value: 0.018 },
      },
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const card: RibbonCard = { i, venture, v, tex, geo, mat, mesh, rect: null };
    v.addEventListener('loadeddata', () => {
      if (v.videoWidth > 0 && v.videoHeight > 0) {
        const va = v.videoWidth / v.videoHeight;
        const ca = CARD_W / CARD_H;
        mat.uniforms.cover.value.set(va > ca ? ca / va : 1, va > ca ? 1 : va / ca);
        mat.uniforms.ready.value = 1;
      }
    });
    return card;
  });

  /* ---------- layout ---------- */
  const GZ = 8;
  let W = 1;
  let H = 1;
  let asp = 1;
  let cols = 3;
  let rows = 2;
  let tanH = 0.3153;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    asp = W / H;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    camera.aspect = asp;
    camera.fov = asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
    camera.updateProjectionMatrix();
    tanH = Math.tan((camera.fov * Math.PI) / 360);
    cols = asp < 0.9 ? 2 : 3;
    rows = asp < 0.9 ? 3 : 2;
  }

  window.addEventListener('resize', resize);
  resize();
  buildPath();

  function grid(i: number): GridRect {
    const vh = 2 * GZ * tanH;
    const vw = vh * asp;
    const gw = vw * (cols === 3 ? 0.74 : 0.88);
    const gap = gw * 0.017;
    const cw = (gw - gap * (cols - 1)) / cols;
    const ch = cw / (CARD_W / CARD_H);
    const gh = ch * rows + gap * 1.6 * (rows - 1);
    const c = i % cols;
    const r = Math.floor(i / cols);
    return {
      x: -gw / 2 + cw / 2 + c * (cw + gap),
      y: gh / 2 - ch / 2 - r * (ch + gap * 1.6),
      w: cw,
      h: ch,
      vw,
      vh,
      c,
      r,
    };
  }

  /* ---------- scroll & cinematic playback ---------- */
  const FULL_CINEMATIC_MS = 5000;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 27;

  let target = 0;
  let p = 0;
  let frozen = false;
  let destroyed = false;
  let lastReportedBucket = -1;

  let isPlaying = false;
  let hasPressedPlay = false;
  let orbDock = 0;
  let playStartTime = 0;
  let playStartP = 0;
  let playDurationMs = FULL_CINEMATIC_MS;
  let isProgrammaticScroll = false;

  const setPlayingState = (next: boolean) => {
    if (isPlaying === next) return;
    isPlaying = next;
    onPlayingChange?.(isPlaying);
  };

  const stopCinematicPlay = () => {
    if (!isPlaying) return;
    setPlayingState(false);
    // Sync target to current visual p so stopping feels immediate and grounded
    const maxScroll = Math.max(1, refs.track.offsetHeight - window.innerHeight);
    target = p;
    isProgrammaticScroll = true;
    window.scrollTo(0, target * maxScroll);
    requestAnimationFrame(() => {
      isProgrammaticScroll = false;
    });
  };

  const startCinematicPlay = () => {
    const maxScroll = Math.max(1, refs.track.offsetHeight - window.innerHeight);
    // If already near the end, restart cleanly from p = 0 for the full experience
    if (p > 0.9) {
      p = 0;
      target = 0;
      isProgrammaticScroll = true;
      window.scrollTo(0, 0);
      requestAnimationFrame(() => {
        isProgrammaticScroll = false;
      });
    }
    hasPressedPlay = true;
    playStartP = p;
    playStartTime = performance.now();
    playDurationMs = Math.max(700, (1 - playStartP) * FULL_CINEMATIC_MS);
    setPlayingState(true);
  };

  const toggleCinematicPlay = () => {
    if (isPlaying) {
      stopCinematicPlay();
    } else {
      startCinematicPlay();
    }
  };

  const readScroll = () => {
    if (isProgrammaticScroll || isPlaying) return;
    const maxScroll = Math.max(1, refs.track.offsetHeight - window.innerHeight);
    target = clamp(window.scrollY / maxScroll);
  };

  const handleUserInterrupt = () => {
    if (isPlaying) stopCinematicPlay();
  };

  const handleUserKeyInterrupt = (e: KeyboardEvent) => {
    if (!isPlaying) return;
    if (
      e.key === 'ArrowDown' ||
      e.key === 'ArrowUp' ||
      e.key === 'PageDown' ||
      e.key === 'PageUp' ||
      e.key === ' ' ||
      e.key === 'Home' ||
      e.key === 'End'
    ) {
      stopCinematicPlay();
    }
  };

  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('wheel', handleUserInterrupt, { passive: true });
  window.addEventListener('touchstart', handleUserInterrupt, { passive: true });
  window.addEventListener('keydown', handleUserKeyInterrupt);
  readScroll();

  /* ---------- pose ---------- */
  const op = new THREE.Vector3();
  const ot = new THREE.Vector3();
  const up = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0);
  const vp = new THREE.Vector3();

  function poseRibbon(c: RibbonCard, head: number) {
    const pos = c.geo.attributes.position as THREE.BufferAttribute;
    const centre = head - c.i * STEP;
    for (let iy = 0; iy <= NY; iy++) {
      for (let ix = 0; ix <= NX; ix++) {
        const k = iy * (NX + 1) + ix;
        const lu = ix / NX - 0.5;
        const lv = 0.5 - iy / NY;
        at(centre + lu * CARD_W, op, ot);
        up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
        vp.copy(op).addScaledVector(up, lv * CARD_H);
        pos.setXYZ(k, vp.x, vp.y, vp.z);
      }
    }
    pos.needsUpdate = true;
  }

  function poseGrid(c: RibbonCard, q: number) {
    const g = grid(c.i);
    const pos = c.geo.attributes.position as THREE.BufferAttribute;
    const dx = (g.c - (cols - 1) / 2) * 1.2;
    const dy = g.r < rows / 2 ? 1 : -1;
    const ox = dx * g.vw * 0.62 * (1 - q);
    const oy = dy * g.vh * (g.c === 1 ? 0.95 : 0.34) * (1 - q);
    const tilt = (1 - q) * 0.22 * (g.c - 1 || 0.5) * dy;
    const cs = Math.cos(tilt);
    const sn = Math.sin(tilt);
    for (let iy = 0; iy <= NY; iy++) {
      for (let ix = 0; ix <= NX; ix++) {
        const k = iy * (NX + 1) + ix;
        const x = (ix / NX - 0.5) * g.w;
        const y = (0.5 - iy / NY) * g.h;
        pos.setXYZ(
          k,
          g.x + ox + x * cs - y * sn,
          g.y + oy + x * sn + y * cs,
          -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI)
        );
      }
    }
    pos.needsUpdate = true;
    c.rect = g;
  }

  const RIB_A = 0.14;
  const RIB_B = 0.63;

  function renderFrame() {
    const pp = p;
    // Headline glides across the viewport in opposite directions
    const rise = 1 - out(span(pp, 0, 0.12));
    const run = mix(-50, 76, span(pp, 0, 0.58));
    refs.l1.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`;
    refs.l2.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`;

    const capA = 1 - span(pp, 0.52, 0.57);
    refs.cap.style.opacity = String(capA);
    refs.cap.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;

    const intro = 1 - span(pp, 0, 0.05);
    const introStr = String(intro);
    const hintAlpha = isPlaying || hasPressedPlay ? Math.min(intro, 1 - orbDock) : intro;
    refs.hint.style.opacity = String(clamp(hintAlpha));
    refs.pager.style.opacity = introStr;
    refs.cross.style.opacity = introStr;
    refs.glow.style.opacity = introStr;
    refs.hint.style.pointerEvents = hintAlpha > 0.05 ? 'auto' : 'none';
    refs.pager.style.pointerEvents = intro > 0.05 ? 'auto' : 'none';

    refs.rule.style.transform = `scaleX(${ease(span(pp, 0.72, 0.86))})`;
    refs.rule.style.top = '50%';

    // Move "+" smoothly to top middle on press (and when scrolled off the intro frame)
    if (pp < 0.005 && !isPlaying) hasPressedPlay = false;
    const dockTarget = isPlaying || hasPressedPlay || pp > 0.015 ? 1 : 0;
    orbDock += (dockTarget - orbDock) * (isSoftwareGl ? 0.38 : 0.16);
    if (Math.abs(dockTarget - orbDock) < 0.0005) orbDock = dockTarget;
    const dock = ease(orbDock);
    const parkedY = W <= 760 ? 34 : 42;
    const dy = (parkedY - H * 0.375) * dock;
    const orbScale = mix(1, W <= 760 ? 0.82 : 0.78, dock);
    refs.playBtn.style.transform = `translate3d(0,${dy}px,0) scale(${orbScale})`;
    refs.playRing.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    refs.playRing.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - pp)}`;

    // Ribbon along the rail, then flight into the 3x2 grid
    const pr = span(pp, RIB_A, RIB_B);
    const head = mix(0, PATH_L + cards.length * STEP, pr);
    for (const c of cards) {
      const s = head - c.i * STEP;
      const end = PATH_L - CARD_W;
      if (s < end) {
        c.mesh.visible = s > CARD_W;
        c.rect = null;
        if (c.mesh.visible) poseRibbon(c, head);
      } else if (c.i < cols * rows) {
        const st = mix(RIB_A, RIB_B, (end + c.i * STEP) / (PATH_L + cards.length * STEP));
        const q = out(span(pp, st, st + 0.13));
        c.mesh.visible = q > 0.001;
        if (c.mesh.visible) poseGrid(c, q);
      } else {
        c.mesh.visible = false;
        c.rect = null;
      }
    }

    renderer.render(scene, camera);

    if (onProgressChange) {
      const bucket = pp > 0.86 ? 2 : pp > 0.14 ? 1 : 0;
      if (bucket !== lastReportedBucket) {
        lastReportedBucket = bucket;
        onProgressChange(pp);
      }
    }
  }

  /* ---------- hover & click ---------- */
  function hitTestCard(clientX: number, clientY: number): RibbonCard | null {
    if (p <= 0.82) return null;
    const nx = clientX / W - 0.5;
    const ny = 0.5 - clientY / H;
    for (const c of cards) {
      const g = c.rect;
      if (!g) continue;
      const x = nx * g.vw;
      const y = ny * g.vh;
      if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) {
        return c;
      }
    }
    return null;
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (frozen) return;
    const hit = p > 0.86 ? hitTestCard(e.clientX, e.clientY) : null;
    refs.nameEl.style.opacity = hit ? '1' : '0';
    refs.canvas.style.cursor = hit ? 'pointer' : 'default';
    if (hit) {
      refs.nameEl.textContent = `${hit.venture.title}  ↗`;
      refs.nameEl.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 16}px)`;
    }
  };

  const handlePointerLeave = () => {
    refs.nameEl.style.opacity = '0';
    refs.canvas.style.cursor = 'default';
  };

  const handleCanvasClick = (e: MouseEvent) => {
    if (frozen) return;
    const hit = hitTestCard(e.clientX, e.clientY);
    if (hit) {
      refs.nameEl.style.opacity = '0';
      onSelectVenture(hit.venture);
    }
  };

  refs.stage.addEventListener('pointermove', handlePointerMove);
  refs.stage.addEventListener('pointerleave', handlePointerLeave);
  refs.canvas.addEventListener('click', handleCanvasClick);

  /* ---------- loop ---------- */
  let rafId = 0;
  let timerId = 0;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      timerId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (destroyed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        timerId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        timerId = window.setTimeout(cb, 80);
      }
    };
    timerId = window.setTimeout(poll, 5);
  }

  function loop() {
    if (destroyed) return;
    if (!frozen) {
      if (isPlaying) {
        const elapsed = performance.now() - playStartTime;
        const u = clamp(elapsed / playDurationMs);
        // Gentle cinema curve: soft ease at start/end, steady unhurried cruise through the 3D ribbon
        const shaped = 0.72 * u + 0.28 * (u * u * (3 - 2 * u));
        target = mix(playStartP, 1, shaped);
        const maxScroll = Math.max(1, refs.track.offsetHeight - window.innerHeight);
        isProgrammaticScroll = true;
        window.scrollTo(0, target * maxScroll);
        isProgrammaticScroll = false;

        if (u >= 1 && Math.abs(1 - p) < 0.0012) {
          p = 1;
          target = 1;
          setPlayingState(false);
        }
      }

      const alpha = isSoftwareGl ? 0.35 : isPlaying ? 0.16 : 0.09;
      p += (target - p) * alpha;
      if (Math.abs(target - p) < 0.00005) p = target;
      for (const c of cards) {
        if (c.mesh.visible && c.v.paused) c.v.play().catch(() => {});
        else if (!c.mesh.visible && !c.v.paused) c.v.pause();
      }
      renderFrame();
    }
    if (isSoftwareGl) {
      afterDraw(loop);
    } else {
      rafId = requestAnimationFrame(loop);
    }
  }

  // Initial synchronous frame so p = 0 paints cleanly immediately
  renderFrame();
  if (isSoftwareGl) {
    afterDraw(loop);
  } else {
    rafId = requestAnimationFrame(loop);
  }

  return {
    setFrozen(value: boolean) {
      frozen = value;
      if (frozen) {
        if (isPlaying) stopCinematicPlay();
        refs.nameEl.style.opacity = '0';
        for (const c of cards) {
          if (!c.v.paused) c.v.pause();
        }
      }
    },
    scrollToProgress(targetProgress: number) {
      if (isPlaying) stopCinematicPlay();
      const maxScroll = Math.max(0, refs.track.offsetHeight - window.innerHeight);
      window.scrollTo({
        top: clamp(targetProgress) * maxScroll,
        behavior: 'smooth',
      });
    },
    toggleCinematicPlay,
    stopCinematicPlay,
    getProgress() {
      return p;
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('wheel', handleUserInterrupt);
      window.removeEventListener('touchstart', handleUserInterrupt);
      window.removeEventListener('keydown', handleUserKeyInterrupt);
      refs.stage.removeEventListener('pointermove', handlePointerMove);
      refs.stage.removeEventListener('pointerleave', handlePointerLeave);
      refs.canvas.removeEventListener('click', handleCanvasClick);
      for (const c of cards) {
        c.v.pause();
        c.v.removeAttribute('src');
        c.v.load();
        c.tex.dispose();
        c.geo.dispose();
        c.mat.dispose();
        scene.remove(c.mesh);
      }
      renderer.dispose();
    },
  };
}

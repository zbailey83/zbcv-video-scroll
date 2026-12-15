import { useEffect, useRef, useState } from 'react';
import { ContactModal } from './components/ContactModal';
import { MenuOverlay } from './components/MenuOverlay';
import { ProjectModal } from './components/ProjectModal';
import { PROFILE, type VentureItem } from './data/projects';
import { createVideoRibbonEngine, type RibbonEngineHandle } from './lib/videoRibbonEngine';

const SCROLL_STOPS = [0, 0.24, 0.42, 0.94];

export default function App() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLButtonElement>(null);
  const pagerRef = useRef<HTMLDivElement>(null);
  const crossRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const playBtnRef = useRef<HTMLButtonElement>(null);
  const playRingRef = useRef<SVGCircleElement>(null);

  const engineRef = useRef<RibbonEngineHandle | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [activeVenture, setActiveVenture] = useState<VentureItem | null>(null);
  const [inGrid, setInGrid] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (
      !trackRef.current ||
      !stageRef.current ||
      !canvasRef.current ||
      !l1Ref.current ||
      !l2Ref.current ||
      !capRef.current ||
      !hintRef.current ||
      !pagerRef.current ||
      !crossRef.current ||
      !glowRef.current ||
      !ruleRef.current ||
      !nameRef.current ||
      !playBtnRef.current ||
      !playRingRef.current
    ) {
      return;
    }

    const engine = createVideoRibbonEngine({
      refs: {
        track: trackRef.current,
        stage: stageRef.current,
        canvas: canvasRef.current,
        l1: l1Ref.current,
        l2: l2Ref.current,
        cap: capRef.current,
        hint: hintRef.current,
        pager: pagerRef.current,
        cross: crossRef.current,
        glow: glowRef.current,
        rule: ruleRef.current,
        nameEl: nameRef.current,
        playBtn: playBtnRef.current,
        playRing: playRingRef.current,
      },
      onSelectVenture: (venture) => setActiveVenture(venture),
      onProgressChange: (progress) => setInGrid(progress > 0.86),
      onPlayingChange: (playing) => setIsPlaying(playing),
    });

    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const hasOverlay = menuOpen || contactOpen || activeVenture !== null;

  useEffect(() => {
    engineRef.current?.setFrozen(hasOverlay);
  }, [hasOverlay]);

  const handleStep = (direction: -1 | 1) => {
    const engine = engineRef.current;
    if (!engine) return;
    const current = engine.getProgress();
    if (direction === 1) {
      const next = SCROLL_STOPS.find((stop) => stop > current + 0.04) ?? SCROLL_STOPS[SCROLL_STOPS.length - 1];
      engine.scrollToProgress(next);
    } else {
      const prev =
        [...SCROLL_STOPS].reverse().find((stop) => stop < current - 0.04) ?? SCROLL_STOPS[0];
      engine.scrollToProgress(prev);
    }
  };

  const handleFooterAction = () => {
    if (inGrid) {
      engineRef.current?.scrollToProgress(0);
    } else {
      engineRef.current?.scrollToProgress(0.94);
    }
  };

  return (
    <>
      <div id="track" ref={trackRef}>
        <main className="stage" id="stage" ref={stageRef}>
          <h1 aria-label={PROFILE.name}>
            <div className="hl" id="l1" ref={l1Ref} aria-hidden="true">
              <span>ZACH</span>
            </div>
            <div className="hl" id="l2" ref={l2Ref} aria-hidden="true">
              <span>BAILEY</span>
            </div>
          </h1>

          <div id="cap" ref={capRef}>
            {PROFILE.tagline}
          </div>

          <div id="glow" ref={glowRef} />
          <div id="cross" ref={crossRef} />
          <div id="rule" ref={ruleRef} />

          <canvas id="gl" ref={canvasRef} />

          <button
            type="button"
            ref={playBtnRef}
            className="play-orb"
            data-playing={isPlaying ? 'true' : 'false'}
            onClick={() => engineRef.current?.toggleCinematicPlay()}
            aria-label={
              isPlaying
                ? 'Pause cinematic motion'
                : inGrid
                  ? 'Replay full cinematic motion'
                  : 'Play full cinematic motion'
            }
            aria-pressed={isPlaying}
          >
            <svg className="play-orb-ring" viewBox="0 0 58 58" aria-hidden="true">
              <circle
                cx="29"
                cy="29"
                r="27"
                fill="none"
                stroke="rgba(244,241,234,0.14)"
                strokeWidth="1"
              />
              <circle
                ref={playRingRef}
                cx="29"
                cy="29"
                r="27"
                fill="none"
                stroke="#f4f1ea"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
            </svg>
            <span className="play-orb-plus" aria-hidden="true" />
            <span className="play-orb-tip" aria-hidden="true">
              {isPlaying ? 'PAUSE' : inGrid ? 'REPLAY' : 'PLAY'}
            </span>
          </button>

          <button
            type="button"
            id="hint"
            ref={hintRef}
            onClick={() => setContactOpen(true)}
          >
            START A PROJECT &nbsp;→
          </button>

          <header className="top">
            <button
              type="button"
              className="logo"
              onClick={() => engineRef.current?.scrollToProgress(0)}
              aria-label="Scroll to top"
            >
              <svg viewBox="0 0 22 18" aria-hidden="true">
                <path d="M11 0l11 18h-6.200L11 9.600 6.200 18H0z" />
              </svg>
              {PROFILE.handle}
            </button>

            <div id="pager" ref={pagerRef}>
              <button
                type="button"
                aria-label="Previous section"
                onClick={() => handleStep(-1)}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next section"
                onClick={() => handleStep(1)}
              >
                →
              </button>
            </div>

            <nav className="acts" aria-label="Primary actions">
              <button type="button" onClick={() => setMenuOpen(true)}>
                MENU
                <b aria-hidden="true" />
              </button>
            </nav>
          </header>

          <footer className="bot">
            <p>{PROFILE.footerStatement}</p>
            <div className="mid">
              AI SYSTEMS<s>/</s>SEARCH<s>/</s>MEDIA<s>/</s>VENTURES
            </div>
            <div className="bot-right">
              <button type="button" className="r" onClick={handleFooterAction}>
                {inGrid ? 'BACK TO TOP' : 'VIEW VENTURES'}
              </button>
              <button
                type="button"
                className="pill-btn"
                onClick={() => setContactOpen(true)}
              >
                <i aria-hidden="true" />
                LET&apos;S TALK
              </button>
            </div>
          </footer>

          <div id="name" ref={nameRef} />
        </main>
      </div>

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onSelectVenture={(venture) => setActiveVenture(venture)}
        onOpenContact={() => setContactOpen(true)}
        onJumpToGrid={() => engineRef.current?.scrollToProgress(0.94)}
      />

      <ProjectModal
        venture={activeVenture}
        onClose={() => setActiveVenture(null)}
        onSelectVenture={(venture) => setActiveVenture(venture)}
        onOpenContact={() => setContactOpen(true)}
      />

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </>
  );
}

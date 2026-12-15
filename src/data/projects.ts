export interface VentureItem {
  id: string;
  index: string;
  title: string;
  domain: string;
  url: string;
  videoPath: string;
  category: string;
  role: string;
  summary: string;
  details: string;
  focus: string[];
  inGrid: boolean;
}

export const R2_BASE = 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/';

// Uses the exact eight CORS-enabled R2 video streams for the 3D ribbon and 3x2 grid,
// mapped to Zach Bailey's six public ZachBCV.com ventures plus two ribbon-only entries.
export const VENTURES: VentureItem[] = [
  {
    id: 'seo-littleton',
    index: '01',
    title: 'SEO Littleton',
    domain: 'seolittleton.com',
    url: 'https://seolittleton.com',
    videoPath: 'designs/roadster-3d-car-landing.mp4',
    category: 'Local Search & AI Visibility',
    role: 'Founder',
    summary:
      'Owner-led local search and AI search visibility practice for service businesses across Littleton and the Denver metro area.',
    details:
      'Built to bridge classic technical SEO with modern AEO and GEO workflows—helping local operators show up reliably across Google Maps, organic search, and AI answer engines.',
    focus: ['Local SEO', 'AEO & GEO Strategy', 'Search Architecture', 'Denver Metro'],
    inGrid: true,
  },
  {
    id: 'distropixel',
    index: '02',
    title: 'DistroPixel',
    domain: 'distropixel.com',
    url: 'https://distropixel.com',
    videoPath: 'aaaf/living-portrait-hero.mp4',
    category: 'Digital Media Agency',
    role: 'Founder',
    summary:
      'Independent digital media agency delivering media strategy, creative production, websites, paid acquisition, and measurement.',
    details:
      'An execution-focused studio pairing crisp web systems and visual production with measurable customer acquisition and attribution.',
    focus: ['Media Strategy', 'Creative Production', 'Web Systems', 'Paid Acquisition'],
    inGrid: true,
  },
  {
    id: 'outclaw-ai',
    index: '03',
    title: 'OutClaw AI',
    domain: 'outclaw.xyz',
    url: 'https://outclaw.xyz',
    videoPath: 'aaaf/oraciteslArea.mp4',
    category: 'AI Publishing & Workflows',
    role: 'Publisher & Builder',
    summary:
      'Publishing outlet and resource hub providing practical guides, tool evaluations, and workflows for builders deploying AI in real operations.',
    details:
      'Focused on cutting through hype with tested prompts, context engineering patterns, and repeatable automation stacks for small teams and operators.',
    focus: ['AI Workflows', 'Tool Reviews', 'Context Engineering', 'Applied Automation'],
    inGrid: true,
  },
  {
    id: 'ads-agent-andromeda',
    index: '04',
    title: 'Ads Agent Andromeda',
    domain: 'adsagentmeta.com',
    url: 'https://adsagentmeta.com',
    videoPath: 'aaaf/medusa-jellyfish-hero.mp4',
    category: 'AI Ad Operations',
    role: 'Creator',
    summary:
      'Public blueprint and early-access build for an AI-driven Meta advertising agent connecting research, creative, lead quality, and campaign ops.',
    details:
      'Designed around closed-loop campaign intelligence—linking audience research, creative iteration, CRM lead-quality signals, and live budget discipline.',
    focus: ['Meta Ads AI', 'Creative Testing', 'Lead Quality Loops', 'Campaign Ops'],
    inGrid: true,
  },
  {
    id: 'prompt-engineers-playbook',
    index: '05',
    title: "The Prompt Engineer's Playbook",
    domain: 'amazon.com',
    url: 'https://zachbcv.com',
    videoPath: 'designs/ink-reveal-hover.mp4',
    category: 'Published Book',
    role: 'Author',
    summary:
      'Published guide detailing structured prompting frameworks and practical strategies for AI-driven business solutions.',
    details:
      'Written for operators, marketers, and founders looking to turn raw language models into dependable business systems and content pipelines.',
    focus: ['AI Strategy', 'Prompt Systems', 'Business Playbooks', 'Published Author'],
    inGrid: true,
  },
  {
    id: 'all-the-tools-ai',
    index: '06',
    title: '@AllTheToolsAI',
    domain: 'youtube.com/@AllTheToolsAI',
    url: 'https://youtube.com/@AllTheToolsAI',
    videoPath: 'designs/space-voyage-video.mp4',
    category: 'YouTube & Video Guides',
    role: 'Host & Creator',
    summary:
      'Accompanying OutClaw AI YouTube channel featuring software walkthroughs, AI tool reviews, and hands-on technical tips.',
    details:
      'Direct, demo-first video breakdowns showing how modern AI tools and web systems hold up in day-to-day production work.',
    focus: ['Video Breakdowns', 'Software Reviews', 'Hands-On Demos', 'AI Guides'],
    inGrid: true,
  },
  {
    id: 'seo-content-systems',
    index: '07',
    title: 'SEO Content Systems',
    domain: 'zachbcv.com',
    url: 'https://zachbcv.com',
    videoPath: 'designs/helion-dispatch-landing.mp4',
    category: 'Agency Systems',
    role: 'SEO Content Systems Lead',
    summary:
      'Building scalable SEO content systems, editorial marketing workflows, and AI-assisted automation supporting organic and paid media.',
    details:
      'Operational systems designed for repeatability across multi-location and service-sector accounts.',
    focus: ['Content Systems', 'Marketing Workflows', 'AI Automation'],
    inGrid: false,
  },
  {
    id: 'zachbcv-index',
    index: '08',
    title: 'ZachBCV Public Index',
    domain: 'zachbcv.com',
    url: 'https://zachbcv.com',
    videoPath: 'designs/honey-bee-melli-landing.mp4',
    category: 'Central Hub',
    role: 'Zach Bailey',
    summary:
      'Central public index mapping Zach Bailey’s ventures across AI context, business automation, web systems, and search visibility.',
    details:
      'Maintained from Littleton, Colorado as an open map of active practices, experiments, writing, and digital properties.',
    focus: ['Public Index', 'Littleton, CO', 'Digital Media'],
    inGrid: false,
  },
];

export const PROFILE = {
  name: 'Zach Bailey',
  handle: 'ZACHBCV',
  location: 'Littleton, Colorado · Denver Metro',
  tagline: 'Digital media, AI systems and search visibility from Littleton, Colorado.',
  footerStatement:
    'Public index of AI systems, search strategy, digital media ventures and experiments built by Zach Bailey.',
  bio: 'Digital media strategist, builder, and publisher based in Littleton, Colorado. Work sits at the intersection of AI context, business automation, web systems, and practical search visibility across SEO, AEO, and GEO.',
  experience: [
    {
      role: 'SEO Content Systems Lead',
      org: 'Local SEO Agency',
      detail:
        'Architecting SEO content systems, editorial workflows, organic/paid media support, and applied AI automation.',
    },
    {
      role: 'Founder',
      org: 'SEO Littleton & DistroPixel',
      detail:
        'Leading owner-operated local search visibility in the Denver metro and independent digital media production.',
    },
    {
      role: 'Publisher & Author',
      org: "OutClaw AI · The Prompt Engineer's Playbook",
      detail:
        'Publishing AI operations guides, software breakdowns (@AllTheToolsAI), and applied prompting strategies.',
    },
  ],
  links: [
    { label: 'ZachBCV.com', href: 'https://zachbcv.com' },
    { label: 'YouTube (@AllTheToolsAI)', href: 'https://youtube.com/@AllTheToolsAI' },
    { label: 'SEO Littleton', href: 'https://seolittleton.com' },
    { label: 'DistroPixel', href: 'https://distropixel.com' },
    { label: 'OutClaw AI', href: 'https://outclaw.xyz' },
    { label: 'Ads Agent Andromeda', href: 'https://adsagentmeta.com' },
  ],
};

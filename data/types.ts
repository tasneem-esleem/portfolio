/**
 * Shape of a language's content file.
 * Every visible string on the site lives in `data/en.ts` or `data/ar.ts`,
 * and both files must satisfy this type, so TypeScript flags a missing translation.
 */

export type Locale = "en" | "ar";

/** Keys of the real brand logos in components/ui/ToolIcon.tsx */
export type ToolKey =
  | "react"
  | "next"
  | "typescript"
  | "javascript"
  | "tailwind"
  | "html"
  | "css"
  | "framer"
  | "gsap"
  | "mongodb"
  | "git"
  | "github"
  | "figma"
  | "vercel"
  | "node"
  | "axios"
  | "render"
  | "nestjs"
  | "prisma"
  | "postgresql"
  | "swiper";

export type ProjectCategory = "web" | "team" | "creative";

export interface Project {
  /** Stable id, used in the URL: /work/<id> */
  id: string;
  title: string;
  /** What kind of work it is, e.g. "Graduation project". */
  kind: string;
  category: ProjectCategory;
  description: string;
  role: string;
  contribution: string;
  outcome: string;
  highlights?: string[];
  /** Short chips on the project panel. */
  tags: string[];
  tech: string[];
  /** Shown in the fake browser bar on the panel. */
  domain: string;
  /** Live URL. Use "#" when there is no public link yet. */
  href: string;
  repo?: string;
  image: string;
  imageAlt: string;
  /** Which device frame shows the screenshot on the home page. */
  device: "laptop" | "tablet";
  /** Screenshot height / width; tall full-page shots scroll inside the device. */
  ratio: number;
}

export interface SiteContent {
  meta: { title: string; description: string };
  nav: {
    links: { href: string; label: string }[];
    hire: string;
    menu: string;
    close: string;
    skip: string;
    home: string;
    primary: string;
  };
  toggles: { language: string; languageAria: string; toDark: string; toLight: string };
  /** The welcome screen: role label and the short bio that types itself. */
  intro: { role: string; bio: string; stack: string; skip: string };
  hero: {
    eyebrow: string;
    hi: string;
    name: string;
    line1: string;
    line2: string;
    intro: string;
    primaryCta: string;
    cvCta: string;
    /** Path to your CV inside /public (e.g. "/cv.pdf"). Empty hides the button. */
    cvHref: string;
    toolsLabel: string;
    tools: ToolKey[];
    badgeValue: string;
    badgeLabel: string;
    thatsMe: string;
    codeFile: string;
    codeName: string;
    codeSkills: string[];
    codeMission: string;
    portrait: string;
    /** The same photo cut out from its background (transparent PNG), used in the hero. */
    cutout: string;
    portraitAlt: string;
  };
  about: {
    eyebrow: string;
    titleA: string;
    titleAccent: string;
    titleB: string;
    /** The statement that lights up word by word. */
    body: string;
    portraitName: string;
    portraitRole: string;
    signature: string;
    /** The "developer pass" badge. */
    pass: {
      title: string;
      id: string;
      basedLabel: string;
      basedPlace: string;
      stackLabel: string;
      stack: string;
      statusLabel: string;
      status: string;
      hint: string;
    };
    /** Counted-up numbers (keep them true). `suffix` follows the number, e.g. "+" or "%". */
    stats: { value: number; suffix: string; label: string }[];
    values: { icon: "pixel" | "user" | "clock" | "chat"; title: string; body: string }[];
    journeyTitle: string;
    journey: { title: string; body: string }[];
    cta: string;
  };
  services: {
    eyebrow: string;
    title: string;
    intro: string;
    deliverablesLabel: string;
    items: {
      icon: "code" | "pen" | "chart" | "refresh";
      title: string;
      /** Short, memorable line under the title. */
      tagline: string;
      body: string;
      deliverables: string[];
    }[];
    ctaNote: string;
    cta: string;
    /** Words used inside the animated demo scenes. */
    demo: {
      design: string;
      code: string;
      before: string;
      after: string;
      landingTitle: string;
      landingCta: string;
      landingToast: string;
      oldSite: string;
      newSite: string;
      /** Hints on the interactive screens. */
      compareHint: string;
      tryHint: string;
      compiled: string;
    };
  };
  skills: {
    eyebrow: string;
    title: string;
    body: string;
    cta: string;
    prev: string;
    next: string;
    /** Filter chips above the slider. */
    filters: { all: string; frontend: string; design: string; tools: string };
    flipHint: string;
    flipHintTouch: string;
    usedFor: string;
    /** `use` is where the tool was really used (shown on the back of the card). */
    items: { icon: ToolKey; name: string; area: string; category: "frontend" | "design" | "tools"; use: string }[];
  };
  projects: Project[];
  work: {
    eyebrow: string;
    titleA: string;
    titleB: string;
    allProjects: string;
    allProjectsHref: string;
    viewCase: string;
    open: string;
    /** Hint on long screenshots that the page scrolls on hover / tap. */
    scrollHint: string;
    scrollHintTouch: string;
    back: string;
    labels: {
      role: string;
      type: string;
      tools: string;
      contribution: string;
      outcome: string;
      highlights: string;
      live: string;
      code: string;
      noLink: string;
      next: string;
    };
    cursorView: string;
  };
  marquee: string;
  contact: {
    eyebrow: string;
    title: string;
    /** The big headline, split over two lines (the photo sits at the start of the second). */
    lineA: string;
    lineB: string;
    body: string;
    cta: string;
    replies: string;
    nowLabel: string;
    now: { title: string; body: string }[];
    prev: string;
    next: string;
    follow: string;
    email: string;
    copy: string;
    copied: string;
    copyFailed: string;
    sendEmail: string;
    localTime: string;
    socials: { label: string; short: string; href: string }[];
    /** The contact form (opens in a dialog from the call-to-action button). */
    form: {
      title: string;
      intro: string;
      name: string;
      email: string;
      message: string;
      send: string;
      sending: string;
      close: string;
      privacy: string;
      orEmail: string;
      successTitle: string;
      successBody: string;
      sendAnother: string;
      errors: {
        name: string;
        email: string;
        message: string;
        rate_limited: string;
        captcha: string;
        server: string;
      };
    };
  };
  footer: { rights: string; made: string; backToTop: string; thanks: string };
}

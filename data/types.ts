/**
 * Shape of a language's content file.
 * Every visible string on the site lives in `data/en.ts` or `data/ar.ts`,
 * and both files must satisfy this type, so TypeScript flags a missing translation.
 */

export type Locale = "en" | "ar";

export type SectionId = "about" | "projects" | "skills" | "contact";

export interface Project {
  /** Stable id, also used for React keys. */
  id: string;
  title: string;
  /** Short context line, e.g. "Graduation project". */
  kind: string;
  description: string;
  /** Optional bullet highlights, shown on the featured card. */
  highlights?: string[];
  tech: string[];
  /** Live URL. Use "#" when there is no public link yet. */
  href: string;
  /** Optional source-code URL. */
  repo?: string;
  /** Path inside /public. */
  image: string;
  imageAlt: string;
  featured?: boolean;
  /** Creative / multimedia work gets its own card treatment. */
  creative?: boolean;
}

export interface SkillGroup {
  id: "frontend" | "backend" | "design" | "ai";
  title: string;
  blurb: string;
  items: string[];
}

export interface SiteContent {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    links: { id: SectionId; label: string }[];
    menu: string;
    close: string;
    skip: string;
    home: string;
    primary: string;
  };
  toggles: {
    language: string; // label of the *other* language, shown on the button
    languageAria: string;
    themeToDark: string;
    themeToLight: string;
  };
  hero: {
    firstName: string;
    lastName: string;
    role: string;
    intro: string;
    location: string;
    primaryCta: string;
    secondaryCta: string;
    motifLabel: string;
  };
  about: {
    title: string;
    paragraphs: string[];
    facts: { label: string; value: string }[];
  };
  projects: {
    title: string;
    intro: string;
    featuredLabel: string;
    creativeLabel: string;
    visit: string;
    code: string;
    noLink: string;
    items: Project[];
  };
  skills: {
    title: string;
    intro: string;
    groups: SkillGroup[];
  };
  contact: {
    title: string;
    body: string;
    email: string;
    copy: string;
    copied: string;
    copyFailed: string;
    sendEmail: string;
    socials: { label: string; href: string; handle: string }[];
  };
  footer: {
    line: string;
    credit: string;
    backToTop: string;
  };
  preloader: string;
}

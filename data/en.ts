import type { SiteContent } from "./types";

/**
 * English content. Edit text here; the Arabic version lives in `data/ar.ts`
 * and shares the same shape.
 */
const en: SiteContent = {
  meta: {
    title: "Tasneem Esleem | Front-End Developer",
    description:
      "Front-end developer from Gaza building clean, fast and animated websites with React, Next.js and Tailwind CSS.",
  },

  nav: {
    links: [
      { href: "#top", label: "Home" },
      { href: "#about", label: "About" },
      { href: "#services", label: "Services" },
      { href: "#skills", label: "Skills" },
      { href: "#projects", label: "Projects" },
      { href: "#contact", label: "Contact" },
    ],
    hire: "Hire Me",
    menu: "Open menu",
    close: "Close menu",
    skip: "Skip to content",
    home: "Tasneem Esleem, home",
    primary: "Main",
  },

  toggles: { language: "عربي", languageAria: "Switch to Arabic", toDark: "Switch to dark mode", toLight: "Switch to light mode" },

  intro: {
    role: "Front-End Developer",
    bio: "A front-end developer from Gaza who turns ideas into clean, animated websites people love to use.",
    stack: "React · Next.js · TypeScript", skip: "Skip intro" },

  hero: {
    eyebrow: "I'm a front-end developer",
    hi: "Hi, I'm",
    name: "Tasneem",
    line1: "I build websites",
    line2: "people remember.",
    intro:
      "A front-end developer who turns ideas into clean, fast and animated websites — beautiful on every screen, easy to use, impossible to forget.",
    primaryCta: "View My Work",
    cvCta: "Download CV",
    cvHref: "", // TODO: put your CV in /public (e.g. /cv.pdf) and write the path here
    toolsLabel: "Technologies I work with",
    tools: ["html", "css", "javascript", "typescript", "react", "next", "tailwind", "git"],
    badgeValue: "04",
    badgeLabel: "Projects built",
    thatsMe: "that's me!",
    codeFile: "developer.js",
    codeName: "Tasneem",
    codeSkills: ["React", "Next.js", "Motion"],
    codeMission: "Build things people love",
    portrait: "/images/tasneem.jpg",
    cutout: "/images/tasneem-portrait.png",
    portraitAlt: "Portrait of Tasneem Esleem",
  },

  about: {
    eyebrow: "About me",
    titleA: "Developer by profession,",
    titleAccent: "storyteller",
    titleB: "by nature.",
    body: "I studied multimedia, then fell for code. Today I build websites that work beautifully and make sense — for the brand, for the user, and for the business behind them.",
    portraitName: "Tasneem Esleem",
    portraitRole: "Front-End Developer",
    signature: "Tasneem",
    pass: {
      title: "Developer pass",
      id: "TE-2026",
      basedLabel: "Based in",
      basedPlace: "Gaza, Palestine",
      stackLabel: "Stack",
      stack: "React · Next.js · TypeScript",
      statusLabel: "Status",
      status: "Open to work",
      hint: "Drag me",
    },
    stats: [
      { value: 4, label: "Projects built" },
      { value: 16, label: "Tools in my stack" },
      { value: 1, label: "Short film in production" },
    ],
    values: [
      { icon: "pixel", title: "Pixel-perfect", body: "Every spacing and font size on purpose." },
      { icon: "user", title: "User-first", body: "Clear flows people understand instantly." },
      { icon: "clock", title: "On time", body: "Clear timelines and steady updates." },
      { icon: "chat", title: "Honest talk", body: "You always know where your project is." },
    ],
    journeyTitle: "My journey so far",
    journey: [
      { title: "Multimedia", body: "Studied motion, storytelling and visual design — the eye I still build with." },
      { title: "Fell for code", body: "HTML, CSS and JavaScript, then React: turning designs into things that work." },
      { title: "Real products", body: "Masar Al-Tamayuz as my graduation project, Learn Smart, an online store and a restaurant platform." },
      { title: "Now", body: "Building with Next.js, learning AI Engineering, and producing a 3D short film." },
    ],
    cta: "Let's work together",
  },

  services: {
    eyebrow: "Services",
    title: "From idea to interface — here's how I can help",
    intro: "Pick what you need. Every project gets the same care: clean code, smooth motion, and pages that feel fast on any screen.",
    deliverablesLabel: "What you get",
    items: [
      {
        icon: "code",
        title: "Front-End Development",
        tagline: "Your idea, live in the browser.",
        body: "Fast, accessible websites and web apps built with React, Next.js and TypeScript — structured to grow with you.",
        deliverables: ["React / Next.js app", "Responsive on every screen", "SEO-ready", "Deployed on Vercel"],
      },
      {
        icon: "pen",
        title: "Design to Code",
        tagline: "Pixel-perfect, not pixel-close.",
        body: "Hand me a Figma file; I hand back a website that looks exactly like it — and moves even better.",
        deliverables: ["Figma to code", "Reusable components", "Design tokens", "Smooth animations"],
      },
      {
        icon: "chart",
        title: "Landing Pages",
        tagline: "First impressions that convert.",
        body: "A focused page with a clear story, strong calls to action and motion that guides the eye.",
        deliverables: ["Story-driven layout", "Micro-interactions", "Fast loading", "Analytics-ready"],
      },
      {
        icon: "refresh",
        title: "Website Redesign",
        tagline: "Same brand, brand-new feel.",
        body: "A modern look, faster pages and a structure your visitors actually understand — without losing who you are.",
        deliverables: ["UX review", "Modern UI", "Speed boost", "Arabic & English (RTL)"],
      },
    ],
    ctaNote: "Not sure which one you need?",
    cta: "Let's talk it through",
    demo: {
      design: "Design",
      code: "Live site",
      before: "Before",
      after: "After",
      landingTitle: "Launch your idea today",
      landingCta: "Get started",
      landingToast: "Thanks! I'll be in touch.",
      oldSite: "Welcome to our website",
      newSite: "Built to be remembered",
      compareHint: "Move across the screen to compare",
      tryHint: "Your turn: click the button",
      compiled: "Compiled",
    },
  },

  skills: {
    eyebrow: "My skills",
    title: "Skills That Bring Ideas to Life",
    body: "I use modern tools and a multimedia eye to build websites that are fast, accessible and a pleasure to use.",
    cta: "Work with me",
    prev: "Previous skills",
    next: "Next skills",
    filters: { all: "All", frontend: "Front-end", design: "Design & motion", tools: "Tools & deploy" },
    flipHint: "Hover a card to see where I've used it",
    flipHintTouch: "Tap a card to see where I've used it",
    usedFor: "Where I use it",
    items: [
      { icon: "react", name: "React", area: "UI library", level: 90, category: "frontend", use: "Component-driven interfaces for Learn Smart and Reda Online Store." },
      { icon: "next", name: "Next.js", area: "Framework", level: 85, category: "frontend", use: "Masar Al-Tamayuz, my graduation project, and this portfolio." },
      { icon: "typescript", name: "TypeScript", area: "Language", level: 75, category: "frontend", use: "Typed, safer code — this whole site is written in it." },
      { icon: "javascript", name: "JavaScript", area: "Language", level: 88, category: "frontend", use: "The foundation under every project I've built." },
      { icon: "html", name: "HTML5", area: "Markup", level: 95, category: "frontend", use: "Semantic, accessible structure that screen readers understand." },
      { icon: "css", name: "CSS", area: "Styling", level: 90, category: "frontend", use: "Layouts, responsive design and animations — including RTL for Arabic." },
      { icon: "tailwind", name: "Tailwind CSS", area: "Styling", level: 92, category: "frontend", use: "Learn Smart, Reda Online Store and this portfolio." },
      { icon: "framer", name: "Framer Motion", area: "Animation", level: 85, category: "design", use: "Every animation you see on this site." },
      { icon: "gsap", name: "GSAP", area: "Animation", level: 70, category: "design", use: "Timeline and scroll-driven animations." },
      { icon: "figma", name: "Figma", area: "UI design", level: 75, category: "design", use: "Wireframes and screens before I write a line of code." },
      { icon: "axios", name: "REST APIs", area: "Axios", level: 80, category: "tools", use: "Live product data from the DummyJSON API in Reda Online Store." },
      { icon: "git", name: "Git", area: "Version control", level: 80, category: "tools", use: "Every project I build, with a clean commit history." },
      { icon: "github", name: "GitHub", area: "Collaboration", level: 82, category: "tools", use: "Sharing my code and collaborating on team projects." },
      { icon: "vercel", name: "Vercel", area: "Deployment", level: 85, category: "tools", use: "Where Masar Al-Tamayuz is live." },
      { icon: "render", name: "Render", area: "Deployment", level: 75, category: "tools", use: "Where Learn Smart is deployed." },
    ],
  },

  projects: [
    {
      id: "masar",
      title: "Masar Al-Tamayuz",
      kind: "Graduation project",
      category: "web",
      description:
        "An educational platform for Tawjihi students, with subject videos, quizzes and everything they need to prepare in one place.",
      role: "Front-end development and UI", // TODO: confirm your exact role
      contribution:
        "Built the platform's interface in Next.js, connected it to the NestJS API, and designed the study flow students follow every day.", // TODO: confirm
      outcome: "Live on Vercel and used as my graduation project.",
      highlights: [
        "AI that writes new practice questions from past papers",
        "A past-exams archive that generates fresh exams",
        "A daily study plan for every student",
      ],
      tags: ["Web App", "AI", "Education"],
      tech: ["Next.js", "NestJS", "Prisma", "PostgreSQL"],
      domain: "masar.app",
      href: "https://frontend-sfal.vercel.app",
      image: "/images/masar-page.jpg",
      imageAlt: "Masar Al-Tamayuz home page",
      device: "laptop",
      ratio: 1.461,
    },
    {
      id: "learn-smart",
      title: "Learn Smart",
      kind: "E-learning platform",
      category: "web",
      description:
        "An online learning platform for secondary-school students: study materials for every subject, clear explanations, progress tracking and direct contact with students.",
      role: "Design and full-stack build",
      contribution: "Designed the screens, built the React front end and connected it to the backend.",
      outcome: "Deployed on Render.",
      highlights: [
        "Study materials for eight subjects, from Physics to Arabic",
        "Interactive tests that track each student's progress",
        "Instant notifications and direct communication with students",
      ],
      tags: ["E-learning", "React", "Responsive"],
      tech: ["React", "Tailwind CSS", "MongoDB", "Render"],
      domain: "learnsmart.app",
      href: "#", // TODO: add the live Learn Smart URL
      image: "/images/learn-smart-page.jpg",
      imageAlt: "Learn Smart home page: study materials, features and student reviews",
      device: "laptop",
      ratio: 3.142,
    },
    {
      id: "reda-store",
      title: "Reda Online Store",
      kind: "E-commerce store",
      category: "web",
      description: "An online store with category browsing, product search, ratings, a wishlist and a cart, fed by live product data.",
      role: "Front-end development",
      contribution: "Built the catalogue, product pages, search and category browsing, wishlist and cart, using live data from the DummyJSON API.",
      outcome: "A complete, responsive shopping front end.",
      highlights: [
        "Search and category browsing",
        "Product pages with gallery, rating and stock status",
        "Wishlist and cart counters always in view",
      ],
      tags: ["E-commerce", "API", "Swiper"],
      tech: ["React", "Tailwind CSS", "Swiper", "DummyJSON API"],
      domain: "reda.store",
      href: "#", // TODO: add the live store URL
      image: "/images/reda-store-page.jpg",
      imageAlt: "Reda Online Store product page for sunglasses",
      device: "laptop",
      ratio: 0.93,
    },
    {
      id: "restaurant-platform",
      title: "Smart Restaurant Platform", // TODO: the project's real name
      kind: "Subscription platform",
      category: "web",
      description: "A subscription platform for restaurants: manage the menu, give every staff role its own access, and run everything from one dashboard.",
      role: "Front-end development", // TODO: confirm your exact role
      contribution: "Built the public site and the restaurant panel's interface, in Arabic and English.", // TODO: confirm
      outcome: "A bilingual platform restaurants can subscribe to and run from one place.",
      highlights: [
        "Flexible menu management: items and categories anytime",
        "Role-based access for kitchen, waiters, cashiers and delivery",
        "Subscription plans with a personal dashboard",
      ],
      tags: ["SaaS", "Dashboard", "AR / EN"],
      tech: ["Front-end", "Responsive UI", "Arabic & English"], // TODO: the real tech stack
      domain: "restaurant.app",
      href: "#", // TODO: add the live URL
      image: "/images/restaurant-page.jpg",
      imageAlt: "Restaurant platform home page: smart subscription, our story and services",
      device: "tablet",
      ratio: 1.734,
    },
  ],

  work: {
    eyebrow: "Featured projects",
    titleA: "Selected work,",
    titleB: "crafted with intention.",
    allProjects: "All projects",
    allProjectsHref: "https://github.com/tasneem-esleem",
    viewCase: "View case study",
    open: "Open project",
    scrollHint: "Hover to scroll the page",
    scrollHintTouch: "Tap to scroll the page",
    back: "All work",
    labels: {
      role: "My role",
      type: "Type",
      tools: "Built with",
      contribution: "What I did",
      outcome: "Outcome",
      highlights: "Highlights",
      live: "Visit live site",
      code: "Source code",
      noLink: "Live link coming soon",
      next: "Next project",
    },
    cursorView: "View",
  },

  marquee: "Let's work together",

  contact: {
    eyebrow: "Let's work together",
    title: "Have a project in mind?",
    lineA: "Have a project",
    lineB: "in mind?",
    body: "I'm always open to new roles, projects and collaborations. Let's create something amazing together.",
    cta: "Get In Touch",
    replies: "Usually replies within a day",
    nowLabel: "Right now",
    now: [
      { title: "Open to work", body: "Looking for front-end roles and freelance projects where design and code meet." },
      { title: "Learning", body: "Deepening my skills in AI Engineering, one small project at a time." },
      { title: "Side project", body: "Bringing my 3D short film, The Egg in the Enchanted Forest, to life." },
    ],
    prev: "Previous",
    next: "Next",
    follow: "Follow me",
    email: "tasneemesleem48@gmail.com",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Couldn't copy. Select the address instead.",
    sendEmail: "Write an email",
    localTime: "Local time in Gaza",
    socials: [
      { label: "LinkedIn", short: "in", href: "https://www.linkedin.com/in/tasneem-esleem-21aa22304/" },
      { label: "GitHub", short: "Gh", href: "https://github.com/tasneem-esleem" },
    ],
  },

  footer: { rights: "All rights reserved.", made: "Made with care in Palestine", backToTop: "Back to top", thanks: "Thanks for scrolling all the way down!" },
};

export default en;

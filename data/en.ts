import type { SiteContent } from "./types";

/**
 * English content.
 * Edit text here; the Arabic version lives in `data/ar.ts` and shares the same shape.
 * Links and image paths are repeated in both files so each one stands on its own.
 */
const en: SiteContent = {
  meta: {
    title: "Tasneem Esleem | Front-end Developer",
    description:
      "Front-end developer in Gaza building clean, animated, user-focused interfaces with React, Next.js and Tailwind CSS.",
  },

  nav: {
    links: [
      { id: "about", label: "About" },
      { id: "projects", label: "Projects" },
      { id: "skills", label: "Skills" },
      { id: "contact", label: "Contact" },
    ],
    menu: "Open menu",
    close: "Close menu",
    skip: "Skip to content",
    home: "Tasneem Esleem, back to top",
    primary: "Main",
  },

  toggles: {
    language: "عربي",
    languageAria: "Switch to Arabic",
    themeToDark: "Switch to dark theme",
    themeToLight: "Switch to light theme",
  },

  hero: {
    firstName: "Tasneem",
    lastName: "Esleem",
    role: "Front-end developer with a multimedia eye",
    intro:
      "I build clean, animated, user-focused web interfaces with React, Next.js and Tailwind CSS.",
    location: "Based in Gaza, Palestine",
    primaryCta: "See my work",
    secondaryCta: "Get in touch",
    motifLabel:
      "A Palestinian Tatreez star motif stitching itself onto the page",
  },

  about: {
    title: "About",
    paragraphs: [
      "I'm a multimedia graduate turned front-end developer. I build clean, animated, user-focused web interfaces with React, Next.js and Tailwind CSS, and I've worked across the stack too, with MongoDB, REST APIs and deployment.",
      "My multimedia background shapes how I think about motion, storytelling and visual detail. Right now I'm deepening my skills in AI Engineering.",
      "Away from the screen, I love Palestinian Tatreez embroidery. Its patterns shape how I think about rhythm and repetition in design, and every motif on this site is stitched on the same grid that Tatreez uses.",
    ],
    facts: [
      { label: "Based in", value: "Gaza, Palestine" },
      { label: "Background", value: "Multimedia" },
      { label: "Building with", value: "React, Next.js, Tailwind CSS" },
      { label: "Learning now", value: "AI Engineering" },
    ],
  },

  projects: {
    title: "Projects",
    intro:
      "Things I've designed and built, from a full exam-prep platform to a short film still in production.",
    featuredLabel: "Featured project",
    creativeLabel: "Creative work",
    visit: "Visit site",
    code: "Source code",
    noLink: "Live link coming soon",
    items: [
      {
        id: "masar",
        title: "Masar Al-Tamayuz",
        kind: "Graduation project",
        description:
          "An educational platform for Tawjihi students, with subject videos, quizzes and everything they need to prepare in one place.",
        highlights: [
          "AI that writes new practice questions from past papers",
          "A past-exams archive that generates fresh exams",
          "A daily study plan for every student",
          "A topographic-map hero where raising your goal average lifts the summit",
        ],
        tech: ["Next.js", "NestJS", "Prisma", "PostgreSQL"],
        href: "https://frontend-sfal.vercel.app",
        image: "/images/masar.jpg",
        imageAlt: "Masar Al-Tamayuz home page with a topographic-map hero",
        featured: true,
      },
      {
        id: "learn-smart",
        title: "Learn Smart",
        kind: "Educational web app",
        description:
          "Lessons, assignments and quizzes in one learning app, connected to a backend and deployed on Render.",
        tech: ["React", "Tailwind CSS", "MongoDB", "Render"],
        href: "#", // TODO: add the live Learn Smart URL
        image: "/images/learn-smart.jpg",
        imageAlt: "Learn Smart lessons dashboard",
      },
      {
        id: "e-commerce",
        title: "E-commerce App",
        kind: "Storefront",
        description:
          "Product browsing with Swiper carousels, category filtering and live data from the DummyJSON API.",
        tech: ["React", "Tailwind CSS", "Swiper", "DummyJSON API"],
        href: "#", // TODO: add the live e-commerce URL
        image: "/images/e-commerce.jpg",
        imageAlt: "E-commerce product grid with a carousel",
      },
      {
        id: "rave",
        title: "Rave",
        kind: "Team project",
        description:
          "A platform that gives graduates paid, supervised real projects for business owners. I contributed to the team repo and redesigned the landing page.",
        tech: ["Landing page redesign", "UI design", "Team Git workflow"],
        href: "#", // TODO: add the Rave URL
        image: "/images/rave.jpg",
        imageAlt: "Rave landing page redesign",
      },
      {
        id: "enchanted-forest",
        title: "The Egg in the Enchanted Forest",
        kind: "3D animated short film",
        description:
          "A 3D animated short film. I wrote the storyboard and I'm now bringing it to life with AI video tools.",
        tech: ["Storyboarding", "3D animation", "AI video tools"],
        href: "#", // TODO: add a trailer or storyboard link
        image: "/images/enchanted-forest.jpg",
        imageAlt: "Storyboard frame of an egg glowing in an enchanted forest",
        creative: true,
      },
    ],
  },

  skills: {
    title: "Skills",
    intro: "The tools I reach for, grouped the way I use them.",
    groups: [
      {
        id: "frontend",
        title: "Frontend",
        blurb: "Interfaces that load fast and work on every screen.",
        items: [
          "React.js",
          "Next.js",
          "TypeScript",
          "JavaScript",
          "Tailwind CSS",
          "HTML",
          "CSS",
          "Responsive design",
        ],
      },
      {
        id: "backend",
        title: "Backend & Tools",
        blurb: "Enough of the stack to ship a product end to end.",
        items: [
          "REST APIs (Axios)",
          "MongoDB",
          "Git & GitHub",
          "Vercel deployment",
          "Render deployment",
        ],
      },
      {
        id: "design",
        title: "Design & Motion",
        blurb: "Where my multimedia background shows.",
        items: [
          "UI design",
          "Framer Motion",
          "GSAP",
          "Motion design",
          "Multimedia design",
        ],
      },
      {
        id: "ai",
        title: "AI",
        blurb: "The area I'm growing into now.",
        items: [
          "AI tools",
          "Prompt engineering",
          "AI video generation",
          "AI Engineering (learning)",
        ],
      },
    ],
  },

  contact: {
    title: "Let's build something together.",
    body: "I'm open to front-end roles, freelance projects and collaborations. Email is the fastest way to reach me.",
    email: "tasneemesleem48@gmail.com",
    copy: "Copy email",
    copied: "Email copied",
    copyFailed: "Couldn't copy. Select the address above instead.",
    sendEmail: "Write an email",
    socials: [
      {
        label: "LinkedIn",
        handle: "tasneem-esleem",
        href: "https://www.linkedin.com/in/tasneem-esleem-21aa22304/",
      },
      {
        label: "GitHub",
        handle: "tasneem-esleem",
        href: "https://github.com/tasneem-esleem",
      },
    ],
  },

  footer: {
    line: "Stitched together in Gaza.",
    credit: "Designed and built by Tasneem Esleem with Next.js and Framer Motion.",
    backToTop: "Back to top",
  },

  preloader: "Loading the portfolio",
};

export default en;

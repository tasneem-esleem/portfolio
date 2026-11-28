import {
  siAxios,
  siCss,
  siFigma,
  siFramer,
  siGit,
  siGithub,
  siGsap,
  siHtml5,
  siJavascript,
  siMongodb,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPrisma,
  siReact,
  siRender,
  siSwiper,
  siTailwindcss,
  siTypescript,
  siVercel,
  type SimpleIcon,
} from "simple-icons";
import type { ToolKey } from "@/data/types";

/** Official brand marks (Simple Icons, CC0) for the tools on the site. */
const ICONS: Record<ToolKey, SimpleIcon> = {
  react: siReact,
  next: siNextdotjs,
  typescript: siTypescript,
  javascript: siJavascript,
  tailwind: siTailwindcss,
  html: siHtml5,
  css: siCss,
  framer: siFramer,
  gsap: siGsap,
  mongodb: siMongodb,
  git: siGit,
  github: siGithub,
  figma: siFigma,
  vercel: siVercel,
  node: siNodedotjs,
  axios: siAxios,
  render: siRender,
  nestjs: siNestjs,
  prisma: siPrisma,
  postgresql: siPostgresql,
  swiper: siSwiper,
};

/** The brand colour, or null for black marks (Next.js, Vercel, GitHub) that need a theme colour. */
export const brandColor = (key: ToolKey) => {
  const hex = ICONS[key].hex;
  return hex === "000000" || hex === "181717" ? null : `#${hex}`;
};

export const toolTitle = (key: ToolKey) => ICONS[key].title;

export default function ToolIcon({
  name,
  className = "size-5",
  color,
}: {
  name: ToolKey;
  className?: string;
  /** Defaults to the brand colour (or currentColor for black marks). */
  color?: string;
}) {
  const icon = ICONS[name];
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill={color ?? brandColor(name) ?? "currentColor"}>
      <path d={icon.path} />
    </svg>
  );
}

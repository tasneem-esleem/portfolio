import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectDetail from "@/components/work/ProjectDetail";
import en from "@/data/en";

export function generateStaticParams() {
  return en.projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = en.projects.find((x) => x.id === id);
  if (!p) return {};
  return {
    title: `${p.title} | Tasneem Esleem`,
    description: p.description,
    openGraph: { images: [{ url: p.image }] },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!en.projects.some((p) => p.id === id)) notFound();
  return <ProjectDetail id={id} />;
}

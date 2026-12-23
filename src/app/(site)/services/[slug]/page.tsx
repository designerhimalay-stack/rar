import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readContent } from "@/lib/cms/store";
import { serviceSlug } from "@/lib/cms/schema";
import { Navbar } from "@/components/sections/Navbar";
import { ServiceDetail } from "@/components/sections/ServiceDetail";
import { SiteFooter } from "@/components/sections/SiteFooter";

/** Rendered at request time so a change in the admin is live on the next load. */
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

async function findService(slug: string) {
  const content = await readContent();
  return content.services.items.find((s) => serviceSlug(s) === slug);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const service = await findService(slug);
  if (!service) return { title: "Services — R A R Properties" };
  return {
    title: `${service.title} — R A R Properties`,
    description: service.description,
    openGraph: { images: service.image ? [{ url: service.image }] : undefined },
  };
}

export default async function ServicePage({ params }: Params) {
  const { slug } = await params;
  const service = await findService(slug);
  if (!service) notFound();
  return (
    <main id="top" className="flex w-full flex-col items-center overflow-clip bg-black">
      <Navbar />
      <ServiceDetail service={service} />
      <SiteFooter />
    </main>
  );
}

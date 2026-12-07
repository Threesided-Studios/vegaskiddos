import Link from "next/link";
import type { GuideMeta } from "@/lib/guides";
import type { Lang } from "@/lib/i18n";
import { JsonLd } from "./JsonLd";
import { SITE, breadcrumbLd } from "@/lib/seo";

export function GuideView({
  meta,
  lang = "en",
  backLabel = "← All events",
  children,
}: {
  meta: GuideMeta;
  lang?: Lang;
  backLabel?: string;
  children: React.ReactNode;
}) {
  const base = lang === "es" ? `${SITE}/es` : SITE;
  const path = `/guides/${meta.slug}`;
  const crumbs = breadcrumbLd([
    { name: "Vegas Kiddos", url: base },
    { name: meta.title, url: `${base}${path}` },
  ]);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: meta.title,
    description: meta.description,
    url: `${base}${path}`,
    author: { "@type": "Organization", name: "Vegas Kiddos" },
    publisher: { "@type": "Organization", name: "Vegas Kiddos", url: SITE },
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-10 pt-4 sm:px-6 sm:pb-12 sm:pt-5">
      <JsonLd data={[articleLd, crumbs]} />
      <Link href="/" className="inline-flex min-h-11 items-center text-sm font-700 text-teal-btn hover:underline">
        {backLabel}
      </Link>

      {meta.draftForReview && (
        <aside
          className="mt-4 rounded-blob border-2 border-dashed border-sunny bg-sunny/20 px-5 py-4"
          role="note"
          aria-label="Draft notice"
        >
          <p className="font-display text-sm font-800 uppercase tracking-wide text-ink/70">
            Draft for parent review
          </p>
          <p className="mt-1 text-base text-ink/80">
            Michelle&apos;s pass is open. This is not final publish yet. We are still
            polishing a few details, but the guide body is ready for your read-through.
          </p>
        </aside>
      )}

      <header className="mt-3 sm:mt-4">
        <h1 className="font-display text-3xl font-700 leading-tight sm:text-4xl">{meta.title}</h1>
        <p className="mt-2 max-w-3xl text-lg leading-snug text-ink/70 sm:mt-3">{meta.description}</p>
      </header>

      <article className="guide-prose mt-5 sm:mt-6">{children}</article>
    </div>
  );
}

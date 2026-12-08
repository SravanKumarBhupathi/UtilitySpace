import { notFound } from "next/navigation";
import { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ArrowRight, ArrowLeft, BookOpen } from "lucide-react";
import { guides } from "@/data/guides";
import { guideContent } from "@/data/guide-content";
import { AdSenseAd } from "@/components/adsense-ad";

export function generateStaticParams() {
  return guides.map((guide) => {
    // extract just the slug part
    const slug = guide.href.split('/').pop();
    return { slug };
  });
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const slug = params.slug;
  const guide = guides.find((g) => g.href.endsWith(`/${slug}`));

  if (!guide) {
    return { title: 'Guide Not Found' };
  }

  return {
    title: guide.title,
    description: guide.description,
    alternates: {
      canonical: `https://utilityspace.online/guides/${slug}`,
    },
  };
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const slug = params.slug;
  const guide = guides.find((g) => g.href.endsWith(`/${slug}`));
  const content = guideContent[slug];

  if (!guide || !content) {
    notFound();
  }

  const relatedGuides = guides
    .filter((g) => g.id !== guide.id && g.category === guide.category)
    .concat(guides.filter((g) => g.id !== guide.id && g.category !== guide.category))
    .slice(0, 3);

  const guideSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    author: {
      "@type": "Organization",
      name: "UtilitySpace",
      url: "https://utilityspace.online",
    },
    publisher: {
      "@type": "Organization",
      name: "UtilitySpace",
      url: "https://utilityspace.online",
      logo: {
        "@type": "ImageObject",
        url: "https://utilityspace.online/globe.svg",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://utilityspace.online/guides/${guide.id}`,
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://utilityspace.online",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Guides",
        item: "https://utilityspace.online/guides",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: guide.title,
        item: `https://utilityspace.online/guides/${guide.id}`,
      },
    ],
  };

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 md:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(guideSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <nav className="flex items-center space-x-1 text-sm text-secondary-text mb-8">
        <Link href="/guides" className="hover:text-primary transition-colors">
          Guides
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-foreground font-medium truncate">{guide.title}</span>
      </nav>

      <header className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs font-semibold text-primary uppercase tracking-wider bg-primary/10 px-2 py-1 rounded">
            {guide.category}
          </span>
        </div>
        <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4 leading-tight">
          {guide.title}
        </h1>
        <p className="text-lg md:text-xl text-secondary-text leading-relaxed">
          {guide.description}
        </p>
      </header>

      <article className="prose prose-slate dark:prose-invert prose-headings:font-heading prose-headings:font-bold prose-a:text-primary max-w-none text-foreground/90">
        <div dangerouslySetInnerHTML={{ __html: content.html }} />
      </article>

      <AdSenseAd slot="guide-article-footer" className="my-8" />

      {content.relatedTool && (
        <div className="mt-10 p-6 bg-card border border-border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
              Recommended Interactive Tool
            </p>
            <h3 className="font-heading text-lg font-bold text-foreground">
              Put this guide into practice
            </h3>
          </div>
          <Link
            href={content.relatedTool.href}
            className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors shrink-0"
          >
            {content.relatedTool.label} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Back & Related Guides */}
      <div className="mt-10 pt-6 border-t border-border">
        <Link
          href="/guides"
          className="inline-flex items-center text-sm font-medium text-secondary-text hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to all guides
        </Link>
      </div>

      {relatedGuides.length > 0 && (
        <section className="mt-12">
          <h3 className="font-heading text-2xl font-bold tracking-tight text-foreground mb-6">
            More Helpful Guides
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedGuides.map((rel) => (
              <Link key={rel.id} href={rel.href} className="group block">
                <div className="bg-card border border-border rounded-xl p-5 h-full flex flex-col justify-between hover:border-primary/50 hover:shadow-md transition-all">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary mb-2 block">
                      {rel.category}
                    </span>
                    <h4 className="font-heading font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {rel.title}
                    </h4>
                    <p className="text-xs text-secondary-text line-clamp-2">
                      {rel.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-border flex items-center text-xs font-semibold text-primary">
                    <BookOpen className="w-3.5 h-3.5 mr-1.5" /> Read Guide
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

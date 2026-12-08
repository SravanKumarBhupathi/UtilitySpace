import { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Sparkles, Flame } from "lucide-react";
import { blogPosts } from "@/data/blog";
import { blogContent } from "@/data/blog-content";
import { BlogListClient } from "./client-list";

export const metadata: Metadata = {
  title: "Blog — Trending Insights, AI, Finance & Practical Playbooks",
  description: "Explore trending, in-depth articles on AI agents, personal finance, technology, productivity, and everyday digital workflows on UtilitySpace.",
  alternates: {
    canonical: "https://utilityspace.online/blog"
  }
};

export default function BlogPage() {
  const enrichedPosts = blogPosts.map((post) => {
    const content = blogContent[post.id];
    const heroImage = typeof content === "object" && content?.heroImage ? content.heroImage : undefined;
    const imageAlt = typeof content === "object" && content?.imageAlt ? content.imageAlt : undefined;
    return {
      ...post,
      heroImage,
      imageAlt,
    };
  });

  const featuredPost = enrichedPosts[0];
  const trendingPosts = enrichedPosts.slice(1, 3);
  const remainingPosts = enrichedPosts.slice(1);

  return (
    <div className="flex flex-col min-h-screen bg-background">

      {/* Page Hero */}
      <section className="pt-20 pb-16 px-4 border-b border-border bg-card text-center">
        <div className="container mx-auto max-w-4xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Updated December 2026
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
            Explore Our Blog
          </h1>
          <p className="text-lg md:text-xl text-secondary-text leading-relaxed max-w-3xl mx-auto">
            Deep-dive guides, trending technology insights, personal finance playbooks, and practical strategies for modern life and work.
          </p>
        </div>
      </section>

      {/* Featured & Trending Section */}
      {featuredPost && (
        <section className="py-16 px-4 border-b border-border bg-background">
          <div className="container mx-auto max-w-6xl space-y-10">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-primary" />
              <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
                Featured &amp; Trending Now
              </h2>
            </div>

            <Link href={featuredPost.href} className="group block">
              <div className="flex flex-col md:flex-row bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-lg transition-all">
                {featuredPost.heroImage ? (
                  <div className="w-full md:w-1/2 aspect-video md:aspect-auto bg-muted overflow-hidden border-b md:border-b-0 md:border-r border-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={featuredPost.heroImage}
                      alt={featuredPost.imageAlt || featuredPost.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ) : (
                  <div className="w-full md:w-1/2 bg-muted p-12 flex flex-col justify-center items-center border-b md:border-b-0 md:border-r border-border text-center">
                    <div className="w-20 h-20 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6">
                      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                    </div>
                    <span className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                      {featuredPost.category}
                    </span>
                  </div>
                )}

                <div className="w-full md:w-1/2 p-8 md:p-10 flex flex-col justify-center">
                  <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-secondary-text font-medium">
                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs uppercase tracking-wider font-semibold">{featuredPost.category}</span>
                    <span>{featuredPost.date}</span>
                    <span className="flex items-center"><Clock className="w-4 h-4 mr-1.5" /> {featuredPost.readingTime}</span>
                  </div>
                  <h3 className="font-heading font-bold text-2xl md:text-3xl text-foreground mb-4 group-hover:text-primary transition-colors line-clamp-3">
                    {featuredPost.title}
                  </h3>
                  <p className="text-base md:text-lg text-secondary-text leading-relaxed mb-8 line-clamp-3">
                    {featuredPost.description}
                  </p>
                  <div className="mt-auto">
                    <span className="inline-flex items-center font-bold text-primary group-hover:underline">
                      Read Featured Article <ArrowRight className="ml-2 w-5 h-5" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>

            {trendingPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {trendingPosts.map((post) => (
                  <Link key={post.id} href={post.href} className="group block">
                    <div className="flex flex-col sm:flex-row bg-card border border-border rounded-xl overflow-hidden hover:border-primary/50 hover:shadow-md transition-all h-full">
                      {post.heroImage && (
                        <div className="sm:w-2/5 aspect-video sm:aspect-auto bg-muted overflow-hidden border-b sm:border-b-0 sm:border-r border-border shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={post.heroImage}
                            alt={post.imageAlt || post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <div className="p-5 flex flex-col justify-between flex-1">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-secondary-text font-medium mb-2">
                            <span className="text-primary bg-primary/10 px-2 py-0.5 rounded uppercase tracking-wider font-semibold">
                              {post.category}
                            </span>
                            <span>{post.date}</span>
                          </div>
                          <h3 className="font-heading font-bold text-lg text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
                            {post.title}
                          </h3>
                          <p className="text-xs text-secondary-text line-clamp-2">{post.description}</p>
                        </div>
                        <div className="mt-4 flex items-center justify-between text-xs font-medium text-secondary-text">
                          <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1" /> {post.readingTime}</span>
                          <span className="text-primary font-bold group-hover:underline flex items-center">
                            Read <ArrowRight className="w-3.5 h-3.5 ml-1" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Latest Articles + Client Side Search */}
      <section className="py-16 px-4 bg-card">
         <div className="container mx-auto max-w-7xl">
           <BlogListClient initialPosts={remainingPosts} />
         </div>
      </section>

    </div>
  );
}

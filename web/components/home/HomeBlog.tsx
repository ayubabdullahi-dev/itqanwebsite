import { PostCard } from "@/components/blog/BlogParts";
import RevealOnScroll from "@/components/services/RevealOnScroll";
import { SectionButton, SectionIntro } from "@/components/home/SectionIntro";
import { sortedPosts } from "@/lib/blog";

/** Homepage "From Our Blog": the three newest posts (from lib/blog.ts). */
export default function HomeBlog() {
  const posts = sortedPosts().slice(0, 3);
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="home-blog-heading" className="bg-background py-20 sm:py-28">
      <RevealOnScroll>
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionIntro
            id="home-blog-heading"
            eyebrow="From Our Blog"
            title="Insights to help you"
            highlight="grow with technology"
            text="Practical guides and ideas from our team on software, cloud, security and running a modern organization."
          />
          <div className="mt-12 grid gap-x-6 gap-y-12 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
          <SectionButton href="/blog">Read All Articles</SectionButton>
        </div>
      </RevealOnScroll>
    </section>
  );
}

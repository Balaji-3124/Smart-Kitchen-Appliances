import Image from "next/image";
import Link from "next/link";

type BlogPost = {
  id: number;
  title: string;
  slug: string;
  category_name: string;
  excerpt: string;
  featured_image: string | null;
  published_at: string | null;
  read_time: number;
};

type LatestBlogsProps = {
  blogs: BlogPost[];
};

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

const cardClass =
  "group w-full min-w-0 overflow-hidden rounded-[24px] bg-surface text-foreground shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl motion-reduce:transform-none motion-reduce:transition-none";

const imageClass =
  "object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none";

function formatDate(date: string | null) {
  if (!date) return null;

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(parsed);
}

function BlogMeta({ post }: { post: BlogPost }) {
  const date = formatDate(post.published_at);

  if (!date && post.read_time <= 0) return null;

  return (
    <p className="flex shrink-0 items-center gap-2 whitespace-nowrap text-xs text-foreground/60 sm:text-sm">
      {date && post.published_at && (
        <time dateTime={post.published_at} className="shrink-0">
          {date}
        </time>
      )}

      {date && post.read_time > 0 && (
        <span aria-hidden="true" className="shrink-0">
          |
        </span>
      )}

      {post.read_time > 0 && (
        <span className="shrink-0">{post.read_time} min read</span>
      )}
    </p>
  );
}

export default function LatestBlogs({ blogs }: LatestBlogsProps) {
  const [featured, ...others] = blogs.slice(0, 3);

  if (!featured) return null;

  return (
    <section
      aria-labelledby="latest-blogs-heading"
      className="bg-background py-10 text-foreground"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="mb-6 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="latest-blogs-heading"
              className="text-2xl font-extrabold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl"
            >
              <span className="text-[var(--brand)]">Latest</span>{" "}
              Blogs
            </h2>

            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Tips, tricks and expert advice for a smarter kitchen.
            </p>
          </div>

          <Link
            href="/blog"
            className={`shrink-0 rounded-sm text-sm font-semibold text-[var(--brand)] hover:underline ${focusClass}`}
          >
            View all <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Blog grid */}
        <div className="grid items-stretch gap-7 lg:grid-cols-[1.05fr_1fr]">
          {/* Featured blog */}
          <article
            className={`mx-auto flex max-w-[680px] flex-col min-[768px]:max-[1023px]:max-w-[560px] lg:max-w-none ${cardClass}`}
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-surface-secondary min-[640px]:aspect-[16/9] min-[1024px]:aspect-[16/7]">
              {featured.featured_image && (
                <Image
                  src={featured.featured_image}
                  alt=""
                  fill
                  sizes="(min-width: 1440px) 705px, (min-width: 1024px) 50vw, (min-width: 768px) 560px, 100vw"
                  className={imageClass}
                />
              )}

              {featured.category_name && (
                <span className="absolute left-5 top-5 rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-white">
                  {featured.category_name}
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col items-start p-6 min-[640px]:gap-0 min-[640px]:p-5 lg:p-6">
              <BlogMeta post={featured} />

              <h3 className="mt-4 text-2xl font-bold leading-tight transition-colors group-hover:text-brand min-[640px]:mt-2 sm:text-3xl">
                {featured.title}
              </h3>

              {featured.excerpt && (
                <p className="mt-4 text-base leading-7 text-foreground/70 min-[640px]:mt-2 min-[640px]:line-clamp-2 min-[640px]:text-sm min-[640px]:leading-6">
                  {featured.excerpt}
                </p>
              )}

              <Link
                href={`/blog/${encodeURIComponent(featured.slug)}`}
                aria-label={`Read article: ${featured.title}`}
                className={`mt-6 inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-colors hover:bg-brand hover:text-white min-[640px]:mt-4 min-[640px]:px-5 min-[640px]:py-2.5 ${focusClass}`}
              >
                Read Article
                <span
                  aria-hidden="true"
                  className="shrink-0 transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>
          </article>

          {/* Compact blogs */}
          {others.length > 0 && (
            <div className="grid min-w-0 gap-7 min-[640px]:gap-4 lg:gap-5">
              {others.map((post) => (
                <article
                  key={post.id}
                  className={`mx-auto grid max-w-[680px] sm:grid-cols-[40%_1fr] lg:max-w-none ${cardClass}`}
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-surface-secondary sm:aspect-auto sm:min-h-[190px]">
                    {post.featured_image && (
                      <Image
                        src={post.featured_image}
                        alt=""
                        fill
                        sizes="(min-width: 1440px) 275px, (min-width: 1024px) 20vw, (min-width: 640px) 40vw, 100vw"
                        className={imageClass}
                      />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-col items-start p-5 min-[640px]:p-4 lg:p-5">
                    {post.category_name && (
                      <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                        {post.category_name}
                      </span>
                    )}

                    <h3 className="mt-4 text-xl font-bold leading-tight transition-colors group-hover:text-brand min-[640px]:mt-2 min-[640px]:text-lg">
                      {post.title}
                    </h3>

                    {post.excerpt && (
                      <p className="mt-3 text-sm leading-6 text-foreground/70 min-[640px]:mt-2 min-[640px]:line-clamp-2 min-[640px]:text-xs min-[640px]:leading-5">
                        {post.excerpt}
                      </p>
                    )}

                    {/* Date, read time and arrow */}
                    <div className="mt-auto flex w-full min-w-0 flex-nowrap items-center justify-between gap-2 pt-6 min-[640px]:pt-3">
                      <div className="min-w-0">
                        <BlogMeta post={post} />
                      </div>

                      <Link
                        href={`/blog/${encodeURIComponent(post.slug)}`}
                        aria-label={`Read ${post.title}`}
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brand/30 text-xl text-brand transition-all duration-300 hover:border-brand hover:bg-brand hover:text-white group-hover:border-brand min-[640px]:h-9 min-[640px]:w-9 ${focusClass}`}
                      >
                        <span
                          aria-hidden="true"
                          className="shrink-0 whitespace-nowrap transition-transform group-hover:translate-x-0.5"
                        >
                          →
                        </span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
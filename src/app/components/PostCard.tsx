import { Link } from "react-router";
import { ArrowRight, Calendar, Clock } from "lucide-react";

type PostCardPost = {
  id?: string;
  slug?: string;
  title: string;
  excerpt: string;
  content?: string;
  date: string | null;
  readTime: string;
  imageUrl: string;
  tags: string[];
};

interface PostCardProps {
  post: PostCardPost;
  featured?: boolean;
}

export function PostCard({ post, featured = false }: PostCardProps) {
  const slug = post.slug ?? post.id ?? "";
  const dateLabel = post.date ?? "";

  if (featured) {
    return (
      <article className="group relative isolate flex flex-col gap-8 lg:flex-row lg:items-center rounded-2xl bg-card p-4 sm:p-6 lg:p-8 shadow-sm hover:shadow-md transition-shadow ring-1 ring-border/50">
        <div className="relative aspect-[16/9] sm:aspect-[2/1] lg:aspect-square lg:w-96 shrink-0 overflow-hidden rounded-xl bg-slate-100">
          <img
            src={post.imageUrl}
            alt={post.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <div>
          <div className="flex items-center gap-x-4 text-xs">
            <time dateTime={dateLabel} className="text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {dateLabel}
            </time>
            <div className="flex items-center gap-2">
              {post.tags.map(tag => (
                <span key={tag} className="relative z-10 rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="group relative max-w-xl">
            <h3 className="mt-4 text-2xl font-bold leading-9 tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
              <Link
                to={`/blog/${slug}`}
                onMouseEnter={() => void import("../pages/Post")}
                onFocus={() => void import("../pages/Post")}
              >
                <span className="absolute inset-0" />
                {post.title}
              </Link>
            </h3>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {post.excerpt}
            </p>
          </div>
          <div className="mt-6 flex border-t border-border pt-6">
             <Link
               to={`/blog/${slug}`}
               onMouseEnter={() => void import("../pages/Post")}
               onFocus={() => void import("../pages/Post")}
               className="flex items-center gap-2 text-sm font-semibold leading-6 text-blue-600 hover:text-blue-500 transition-colors"
             >
               阅读全文 <ArrowRight className="w-4 h-4" />
             </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="flex max-w-xl flex-col items-start justify-between bg-card rounded-2xl p-6 shadow-sm ring-1 ring-border hover:shadow-md transition-all group overflow-hidden">
      <div className="-mx-6 -mt-6 mb-6 aspect-video w-[calc(100%+3rem)] overflow-hidden bg-slate-100 relative">
         <img
          src={post.imageUrl}
          alt={post.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="flex items-center gap-x-4 text-xs mt-2">
        <time dateTime={dateLabel} className="text-slate-500 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          {dateLabel}
        </time>
        <span className="text-slate-500 flex items-center gap-1.5">
           <Clock className="w-3.5 h-3.5" />
           {post.readTime}
        </span>
      </div>
      <div className="group relative mt-4">
        <h3 className="text-lg font-bold leading-tight text-foreground group-hover:text-blue-600 transition-colors line-clamp-2">
          <Link
            to={`/blog/${slug}`}
            onMouseEnter={() => void import("../pages/Post")}
            onFocus={() => void import("../pages/Post")}
          >
            <span className="absolute inset-0" />
            {post.title}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {post.excerpt}
        </p>
      </div>
      <div className="mt-6 flex items-center gap-x-4 pt-4 border-t border-border w-full">
         <div className="flex gap-2 flex-wrap">
           {post.tags.slice(0, 2).map(tag => (
             <span key={tag} className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
               {tag}
             </span>
           ))}
         </div>
      </div>
    </article>
  );
}

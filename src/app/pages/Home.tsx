import { Link } from "react-router";
import { ArrowRight, Code, PenTool, Coffee } from "lucide-react";
import { PostCard } from "../components/PostCard";
import { useEffect, useState } from "react";
import { fetchPosts, type ApiPost } from "../api/blog";

export function Home() {
  const [featuredPost, setFeaturedPost] = useState<ApiPost | null>(null);
  const [recentPosts, setRecentPosts] = useState<ApiPost[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetchPosts({ page: 1, pageSize: 3 })
      .then((res) => {
        if (cancelled) return;
        setFeaturedPost(res.items[0] ?? null);
        setRecentPosts(res.items.slice(1, 3));
      })
      .catch(() => {
        if (cancelled) return;
        setFeaturedPost(null);
        setRecentPosts([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* Hero Section */}
      <section className="relative isolate pt-14 lg:pt-20 pb-8">
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#3b82f6] to-[#93c5fd] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)' }}></div>
        </div>
        <div className="mx-auto max-w-2xl text-center">
          <div className="hidden sm:mb-8 sm:flex sm:justify-center">
            <div className="relative rounded-full px-3 py-1 text-sm leading-6 text-muted-foreground ring-1 ring-border hover:ring-border/80 bg-background/50 backdrop-blur-sm">
              欢迎来到我的个人博客。 <Link to="/about" className="font-semibold text-blue-600"><span className="absolute inset-0" aria-hidden="true"></span>了解更多 <span aria-hidden="true">&rarr;</span></Link>
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
            构建体验与<span className="text-blue-600">灵感</span>的数字家园
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            嗨，我是 Alex，一名前端开发者。在这里，我分享技术实战、设计思考以及生活感悟。希望你能在这些文字中找到一些共鸣或启发。
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link to="/blog" className="rounded-md bg-blue-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors">
              阅读最新文章
            </Link>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-sm font-semibold leading-6 text-slate-900 hover:text-blue-600 transition-colors flex items-center gap-2">
               前往 Github <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Topics / Features */}
      <section className="mx-auto max-w-5xl px-6 lg:px-8 bg-card py-12 sm:py-16 rounded-3xl shadow-sm ring-1 ring-border">
        <div className="mx-auto max-w-2xl lg:max-w-none">
          <div className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-3">
            <div className="flex flex-col">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                <Code className="h-6 w-6 text-white" aria-hidden="true" />
              </div>
              <dt className="mt-4 font-semibold text-foreground">
                前端开发
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted-foreground flex-auto">
                专注于 React 生态、性能优化和现代化架构，分享第一手实战经验。
              </dd>
            </div>
            <div className="flex flex-col">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                <PenTool className="h-6 w-6 text-white" aria-hidden="true" />
              </div>
              <dt className="mt-4 font-semibold text-foreground">
                设计系统
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted-foreground flex-auto">
                探索 Tailwind CSS 最佳实践，追求像素级完美与组件级复用。
              </dd>
            </div>
            <div className="flex flex-col">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                <Coffee className="h-6 w-6 text-white" aria-hidden="true" />
              </div>
              <dt className="mt-4 font-semibold text-foreground">
                效率与生活
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted-foreground flex-auto">
                探讨开发者生产力工具、个人知识管理以及工作生活平衡之道。
              </dd>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Post */}
      <section className="mx-auto max-w-5xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">编辑推荐</h2>
          <p className="mt-2 text-lg leading-8 text-muted-foreground">深度长文，不容错过</p>
        </div>
        {featuredPost ? (
          <PostCard post={featuredPost} featured />
        ) : (
          <div className="bg-card rounded-2xl ring-1 ring-border p-8 text-center text-muted-foreground">
            暂无推荐文章
          </div>
        )}
      </section>

      {/* Recent Posts */}
      <section className="mx-auto max-w-5xl px-6 lg:px-8">
         <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">最新发布</h2>
          <Link to="/blog" className="text-sm font-semibold leading-6 text-blue-600 hover:text-blue-500 flex items-center gap-1 transition-colors">
            查看全部 <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-12 lg:max-w-none lg:grid-cols-2">
          {recentPosts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </div>
  );
}

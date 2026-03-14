import { useParams, Link } from "react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Calendar, Clock, User, MessageCircle } from "lucide-react";
import { fetchComments, fetchPost, submitComment, type ApiComment, type ApiPost } from "../api/blog";

export function Post() {
  const { id } = useParams();
  const slug = useMemo(() => id ?? "", [id]);
  const [post, setPost] = useState<ApiPost | null>(null);
  const [postComments, setPostComments] = useState<ApiComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingComments, setLoadingComments] = useState(true);
  
  const [newComment, setNewComment] = useState("");
  const [authorName, setAuthorName] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!slug) {
      setPost(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchPost(slug)
      .then((p) => {
        if (cancelled) return;
        setPost(p);
      })
      .catch(() => {
        if (cancelled) return;
        setPost(null);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    let cancelled = false;
    if (!slug) {
      setPostComments([]);
      setLoadingComments(false);
      return;
    }

    setLoadingComments(true);
    fetchComments(slug)
      .then((items) => {
        if (cancelled) return;
        setPostComments(items);
      })
      .catch(() => {
        if (cancelled) return;
        setPostComments([]);
      })
      .finally(() => {
        if (cancelled) return;
        setLoadingComments(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-muted-foreground">加载中…</div>
    );
  }

  if (!post) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <h1 className="text-4xl font-bold text-foreground">404</h1>
        <p className="mt-4 text-lg text-muted-foreground">未找到相关文章。</p>
        <Link to="/blog" className="mt-8 text-blue-600 hover:underline flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> 返回博客列表
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl py-8 md:py-16">
      <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-blue-600 transition-colors mb-8">
        <ArrowLeft className="w-4 h-4" /> 返回列表
      </Link>
      
      <header className="mb-10">
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <time dateTime={post.date ?? ""} className="flex items-center gap-1.5">
             <Calendar className="w-4 h-4" /> {post.date ?? ""}
          </time>
          <span className="flex items-center gap-1.5">
             <Clock className="w-4 h-4" /> {post.readTime}
          </span>
        </div>
        
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl mb-6 leading-tight">
          {post.title}
        </h1>
        
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
              {tag}
            </span>
          ))}
        </div>
      </header>

      <div className="aspect-[21/9] w-full overflow-hidden rounded-2xl mb-12 bg-muted">
        <img
          src={post.imageUrl}
          alt={post.title}
          className="h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </div>

      <div className="prose prose-slate prose-blue max-w-none dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-a:font-semibold prose-a:text-blue-600 hover:prose-a:text-blue-500 prose-img:rounded-xl leading-8 mb-16">
        {(post.content ?? "").split('\\n').map((paragraph, idx) => (
          <p key={idx} className="mb-6 text-muted-foreground text-lg">
            {paragraph}
          </p>
        ))}
      </div>
      
      <div className="border-t border-border pt-8 flex items-center justify-between mb-16">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
            A
          </div>
          <div>
            <p className="font-semibold text-foreground">Alex</p>
            <p className="text-sm text-muted-foreground">前端工程师 / 创作者</p>
          </div>
        </div>
        <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-medium hover:bg-blue-100 transition-colors">
          赞赏作者
        </button>
      </div>

      {/* Comments Section */}
      <section id="comments" className="scroll-mt-24">
        <h3 className="text-2xl font-bold text-foreground mb-8 flex items-center gap-2">
          <MessageCircle className="w-6 h-6 text-blue-600" /> 评论区 ({postComments.length})
        </h3>

        <div className="space-y-8 mb-12">
          {postComments.map((comment) => (
            <div key={comment.id} className="flex gap-4">
              <div className="w-10 h-10 shrink-0 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <User className="w-5 h-5" />
              </div>
              <div className="flex-1 bg-muted rounded-2xl p-4 md:p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-foreground">{comment.author}</span>
                  <span className="text-xs text-muted-foreground">{comment.date}</span>
                </div>
                <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                  {comment.content}
                </p>
              </div>
            </div>
          ))}
          {!loadingComments && postComments.length === 0 && (
            <p className="text-muted-foreground text-center py-8">暂无评论，快来抢沙发吧！</p>
          )}
        </div>

        {/* Leave a comment form */}
        <div className="bg-card rounded-2xl p-6 ring-1 ring-border shadow-sm">
          <h4 className="text-lg font-semibold text-foreground mb-4">发表评论</h4>
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await submitComment(slug, { authorName, content: newComment });
                toast.success("评论提交成功，等待审核");
                setNewComment("");
                setAuthorName("");
              } catch {
                toast.error("评论提交失败，请稍后重试");
              }
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="authorName" className="block text-sm font-medium text-foreground mb-1">昵称</label>
                <input
                  type="text"
                  id="authorName"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                  placeholder="怎么称呼你？"
                  required
                />
              </div>
            </div>
            <div>
              <label htmlFor="comment" className="block text-sm font-medium text-foreground mb-1">评论内容</label>
              <textarea
                id="comment"
                rows={4}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors resize-none"
                placeholder="分享你的想法..."
                required
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                提交评论
              </button>
            </div>
          </form>
        </div>
      </section>
    </article>
  );
}

import { useEffect, useState } from "react";
import { FileText, MessageSquare, Eye, Inbox, CheckCircle, Clock } from "lucide-react";
import { fetchAdminPosts, fetchAdminStats, type AdminPost, type AdminStats } from "../../api/admin";

export function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentPosts, setRecentPosts] = useState<AdminPost[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetchAdminStats()
      .then((s) => {
        if (cancelled) return;
        setStats(s);
      })
      .catch(() => {
        if (cancelled) return;
        setStats(null);
      });

    fetchAdminPosts({ page: 1, pageSize: 3, status: "PUBLISHED" })
      .then((res) => {
        if (cancelled) return;
        setRecentPosts(res.items);
      })
      .catch(() => {
        if (cancelled) return;
        setRecentPosts([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const statCards = [
    { label: "已发布文章", value: stats?.totalPosts ?? 0, icon: FileText, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "总访问量", value: stats ? String(stats.totalViews) : "0", icon: Eye, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "待审评论", value: stats?.pendingComments ?? 0, icon: MessageSquare, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "未读私信", value: stats?.unreadMessages ?? 0, icon: Inbox, color: "text-emerald-600", bg: "bg-emerald-50" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">仪表盘</h1>
        <p className="text-slate-500 mt-1">欢迎回来，这是您博客的今日概况。</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
              <stat.icon className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900">最近发布</h2>
              <button className="text-sm text-blue-600 font-medium hover:underline">查看全部</button>
            </div>
            <div className="space-y-4">
              {recentPosts.map((post) => (
                <div key={post.id} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                  <div className="w-16 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                    {post.coverUrl ? (
                      <img
                        src={post.coverUrl}
                        alt={post.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate">{post.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{post.publishedAt ? post.publishedAt.slice(0, 10) : ""}</p>
                  </div>
                  <div className="flex items-center gap-2">
                     <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md font-medium">
                       <CheckCircle className="w-3.5 h-3.5" /> 已发布
                     </span>
                  </div>
                </div>
              ))}
              {recentPosts.length === 0 ? (
                <div className="text-sm text-slate-500 text-center py-6">暂无最近发布</div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
             <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-slate-400" /> 待办事项
              </h2>
            </div>
            <div className="space-y-5">
              <div className="flex gap-4">
                <div className="w-2 h-2 mt-2 rounded-full bg-amber-500 shrink-0"></div>
                <div>
                  <p className="text-sm font-medium text-slate-900">审核新评论</p>
                  <p className="text-xs text-slate-500 mt-1">{stats?.pendingComments ?? 0} 条新评论等待您的审核</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-2 h-2 mt-2 rounded-full bg-blue-500 shrink-0"></div>
                <div>
                  <p className="text-sm font-medium text-slate-900">回复私信</p>
                  <p className="text-xs text-slate-500 mt-1">您有 {stats?.unreadMessages ?? 0} 条未读留言</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-2 h-2 mt-2 rounded-full bg-slate-300 shrink-0"></div>
                <div>
                  <p className="text-sm font-medium text-slate-900">完成草稿</p>
                  <p className="text-xs text-slate-500 mt-1">"React 性能优化指南" 还在草稿箱中</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

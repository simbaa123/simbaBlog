import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Edit3, Trash2, Save, Image as ImageIcon, X } from "lucide-react";
import { toast } from "sonner";
import {
  createAdminPost,
  deleteAdminPost,
  fetchAdminCategories,
  fetchAdminPosts,
  fetchAdminTags,
  publishAdminPost,
  unpublishAdminPost,
  updateAdminPost,
  type AdminCategory,
  type AdminPost,
  type AdminTag,
} from "../../api/admin";

export function AdminPosts() {
  const [isEditing, setIsEditing] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "DRAFT" | "PUBLISHED">("ALL");
  const [items, setItems] = useState<AdminPost[]>([]);

  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [tags, setTags] = useState<AdminTag[]>([]);

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [coverUrl, setCoverUrl] = useState("");
  const [contentMd, setContentMd] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const [saving, setSaving] = useState(false);

  const statusParam = useMemo<"DRAFT" | "PUBLISHED" | undefined>(() => {
    if (statusFilter === "ALL") return undefined;
    return statusFilter;
  }, [statusFilter]);

  const refresh = async () => {
    setLoading(true);
    try {
      const [cats, ts, res] = await Promise.all([
        fetchAdminCategories(),
        fetchAdminTags(),
        fetchAdminPosts({ page: 1, pageSize: 50, q: query || undefined, status: statusParam }),
      ]);
      setCategories(cats);
      setTags(ts);
      setItems(res.items);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void refresh();
    }, 200);
    return () => window.clearTimeout(id);
  }, [query, statusParam]);

  const resetEditor = () => {
    setEditingPostId(null);
    setTitle("");
    setExcerpt("");
    setCategoryId("");
    setCoverUrl("");
    setContentMd("");
    setSelectedTags([]);
  };

  const openNew = () => {
    resetEditor();
    setIsEditing(true);
  };

  const openEdit = (post: AdminPost) => {
    setEditingPostId(post.id);
    setTitle(post.title);
    setExcerpt(post.excerpt);
    setCategoryId(post.categoryId ?? "");
    setCoverUrl(post.coverUrl ?? "");
    setContentMd(post.contentMd);
    setSelectedTags(post.tags.map((t) => t.name));
    setIsEditing(true);
  };

  const savePost = async (nextStatus: "DRAFT" | "PUBLISHED") => {
    if (!title.trim() || !excerpt.trim() || !contentMd.trim()) {
      toast.error("请完善标题、摘要与正文");
      return;
    }

    setSaving(true);
    try {
      if (editingPostId) {
        await updateAdminPost(editingPostId, {
          title,
          excerpt,
          contentMd,
          coverUrl: coverUrl.trim() ? coverUrl.trim() : null,
          categoryId: categoryId || null,
          tags: selectedTags,
          status: nextStatus,
          publishedAt: nextStatus === "DRAFT" ? null : undefined,
        });

        if (nextStatus === "PUBLISHED") {
          await publishAdminPost(editingPostId);
        } else {
          await unpublishAdminPost(editingPostId);
        }
      } else {
        await createAdminPost({
          title,
          excerpt,
          contentMd,
          coverUrl: coverUrl.trim() ? coverUrl.trim() : undefined,
          categoryId: categoryId || undefined,
          tags: selectedTags,
          status: nextStatus,
        });
      }

      toast.success(nextStatus === "PUBLISHED" ? "已发布" : "已保存草稿");
      setIsEditing(false);
      resetEditor();
      await refresh();
    } catch {
      toast.error("保存失败");
    } finally {
      setSaving(false);
    }
  };

  if (isEditing) {
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
          <h2 className="text-2xl font-bold text-slate-900">{editingPostId ? "编辑文章" : "撰写新文章"}</h2>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setIsEditing(false);
                resetEditor();
              }}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
            >
              取消
            </button>
            <button
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-60"
              onClick={() => void savePost("DRAFT")}
            >
              <Save className="w-4 h-4" /> 存草稿
            </button>
            <button
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-60"
              onClick={() => void savePost("PUBLISHED")}
            >
              发布文章
            </button>
          </div>
        </div>

        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">文章标题</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-lg font-medium"
              placeholder="输入引人注目的标题..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">分类</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="">选择分类</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">封面图片URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  placeholder="https://..."
                />
                <button type="button" className="px-3 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50">
                  <ImageIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">标签</label>
             <div className="flex flex-wrap gap-2 mb-2">
               {selectedTags.map((t) => (
                 <span key={t} className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-blue-50 text-blue-700 text-sm font-medium">
                   {t}
                   <button type="button" onClick={() => setSelectedTags((prev) => prev.filter((x) => x !== t))}>
                     <X className="w-3 h-3" />
                   </button>
                 </span>
               ))}
             </div>
             <select
               value=""
               onChange={(e) => {
                 const id = e.target.value;
                 if (!id) return;
                 const tag = tags.find((t) => t.id === id);
                 if (!tag) return;
                 setSelectedTags((prev) => (prev.includes(tag.name) ? prev : [...prev, tag.name]));
               }}
               className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
             >
                <option value="">添加标签...</option>
                {tags.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">文章内容 (Markdown 支持)</label>
            <textarea
              rows={12}
              value={contentMd}
              onChange={(e) => setContentMd(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-y font-mono text-sm leading-relaxed"
              placeholder="在这里开始书写..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">摘要</label>
            <textarea
              rows={3}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-y text-sm leading-relaxed"
              placeholder="用于列表页展示的简短摘要..."
            />
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">文章管理</h1>
          <p className="text-slate-500 mt-1">共 {items.length} 篇文章</p>
        </div>
        <button 
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" /> 发布新文章
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative w-full max-w-md">
             <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
             <input
               type="text"
               value={query}
               onChange={(e) => setQuery(e.target.value)}
               placeholder="搜索文章标题..."
               className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
             />
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "ALL" | "DRAFT" | "PUBLISHED")}
              className="bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none"
            >
              <option value="ALL">全部状态</option>
              <option value="PUBLISHED">已发布</option>
              <option value="DRAFT">草稿</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-white text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-medium w-2/5">标题</th>
                <th className="px-6 py-4 font-medium">状态</th>
                <th className="px-6 py-4 font-medium">发布时间</th>
                <th className="px-6 py-4 font-medium">标签</th>
                <th className="px-6 py-4 font-medium text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td className="px-6 py-6 text-slate-500" colSpan={5}>
                    加载中…
                  </td>
                </tr>
              ) : null}
              {items.map((post) => (
                <tr key={post.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-900 truncate">{post.title}</div>
                    <div className="text-slate-500 text-xs truncate mt-1 w-64">{post.excerpt}</div>
                  </td>
                  <td className="px-6 py-4">
                    {post.status === "PUBLISHED" ? (
                      <span className="inline-flex px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 font-medium text-xs">已发布</span>
                    ) : (
                      <span className="inline-flex px-2 py-1 rounded-md bg-slate-100 text-slate-700 font-medium text-xs">草稿</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-slate-500">{post.publishedAt ? post.publishedAt.slice(0, 10) : "-"}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1 flex-wrap w-48">
                      {post.tags.map((tag) => (
                        <span key={tag.id} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">{tag.name}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        className="p-1.5 text-slate-400 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors"
                        title="编辑"
                        onClick={() => openEdit(post)}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
                        title="删除"
                        onClick={async () => {
                          try {
                            await deleteAdminPost(post.id);
                            setItems((prev) => prev.filter((p) => p.id !== post.id));
                            toast.success("已删除");
                          } catch {
                            toast.error("删除失败");
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-sm text-slate-500">
          <span>显示 1 到 {items.length} 条，共 {items.length} 条</span>
        </div>
      </div>
    </div>
  );
}

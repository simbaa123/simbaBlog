import { Plus, Edit2, Trash2, Tag, Folder } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { createAdminCategory, createAdminTag, deleteAdminCategory, deleteAdminTag, fetchAdminCategories, fetchAdminTags, type AdminCategory, type AdminTag } from "../../api/admin";

export function AdminSettings() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [tags, setTags] = useState<AdminTag[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newTagName, setNewTagName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([fetchAdminCategories(), fetchAdminTags()])
      .then(([cats, ts]) => {
        if (cancelled) return;
        setCategories(cats);
        setTags(ts);
      })
      .catch(() => {
        if (cancelled) return;
        setCategories([]);
        setTags([]);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">分类与标签</h1>
        <p className="text-slate-500 mt-1">管理博客的组织结构。</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Categories */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Folder className="w-5 h-5 text-blue-600" /> 文章分类
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {loading ? <div className="p-4 text-slate-500">加载中…</div> : null}
            {categories.map((cat) => (
              <div key={cat.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div>
                  <span className="font-medium text-slate-900">{cat.name}</span>
                  <p className="text-xs text-slate-500 mt-0.5">{cat.slug}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-1.5 text-slate-400 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
                    onClick={async () => {
                      try {
                        await deleteAdminCategory(cat.id);
                        setCategories((prev) => prev.filter((c) => c.id !== cat.id));
                        toast.success("已删除分类");
                      } catch {
                        toast.error("删除失败");
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {!loading && categories.length === 0 ? (
              <div className="p-4 text-slate-500">暂无分类</div>
            ) : null}
          </div>
          <div className="p-5 border-t border-slate-100 bg-slate-50/50">
            <label className="block text-sm font-medium text-slate-700 mb-2">快速添加新分类</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                placeholder="输入分类名..."
              />
              <button
                className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1"
                onClick={async () => {
                  const name = newCategoryName.trim();
                  if (!name) return;
                  try {
                    const created = await createAdminCategory({ name });
                    setCategories((prev) => [created, ...prev]);
                    setNewCategoryName("");
                    toast.success("已添加分类");
                  } catch {
                    toast.error("添加失败");
                  }
                }}
              >
                <Plus className="w-4 h-4" /> 添加
              </button>
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Tag className="w-5 h-5 text-indigo-600" /> 标签管理
            </h2>
          </div>
          <div className="p-6">
            <div className="flex flex-wrap gap-3">
              {tags.map((tag) => (
                <div key={tag.id} className="group inline-flex items-center gap-2 pl-3 pr-1 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 hover:border-indigo-300 transition-colors">
                  <span className="font-medium">{tag.name}</span>
                  <span className="text-xs text-slate-400 bg-white px-1.5 py-0.5 rounded-md border border-slate-100">{tag.slug}</span>
                  <button
                    className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity ml-1"
                    onClick={async () => {
                      try {
                        await deleteAdminTag(tag.id);
                        setTags((prev) => prev.filter((t) => t.id !== tag.id));
                        toast.success("已删除标签");
                      } catch {
                        toast.error("删除失败");
                      }
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            {!loading && tags.length === 0 ? (
              <div className="text-slate-500 text-sm">暂无标签</div>
            ) : null}
            
            <div className="mt-8 pt-6 border-t border-slate-100">
               <label className="block text-sm font-medium text-slate-700 mb-2">快速添加新标签</label>
               <div className="flex gap-2">
                 <input
                   type="text"
                   value={newTagName}
                   onChange={(e) => setNewTagName(e.target.value)}
                   className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                   placeholder="输入标签名..."
                 />
                 <button
                   className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
                   onClick={async () => {
                     const name = newTagName.trim();
                     if (!name) return;
                     try {
                       const created = await createAdminTag({ name });
                       setTags((prev) => [created, ...prev]);
                       setNewTagName("");
                       toast.success("已添加标签");
                     } catch {
                       toast.error("添加失败");
                     }
                   }}
                 >
                   添加
                 </button>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

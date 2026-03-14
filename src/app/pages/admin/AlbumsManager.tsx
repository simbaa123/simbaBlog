import { useEffect, useState } from "react";
import { Plus, Image as ImageIcon, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import { createAdminAlbum, deleteAdminAlbum, fetchAdminAlbums, updateAdminAlbum, type AdminAlbum } from "../../api/admin";

export function AdminAlbums() {
  const [items, setItems] = useState<AdminAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [date, setDate] = useState("");
  const [saving, setSaving] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminAlbums();
      setItems(res);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const resetEditor = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setCoverUrl("");
    setDate("");
  };

  const openNew = () => {
    resetEditor();
    setIsEditing(true);
  };

  const openEdit = (album: AdminAlbum) => {
    setEditingId(album.id);
    setTitle(album.title);
    setDescription(album.description);
    setCoverUrl(album.coverUrl ?? "");
    setDate(album.date ?? "");
    setIsEditing(true);
  };

  const save = async () => {
    if (!title.trim() || !description.trim()) {
      toast.error("请完善标题与描述");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateAdminAlbum(editingId, {
          title,
          description,
          coverUrl: coverUrl.trim() ? coverUrl.trim() : null,
          date: date.trim() ? date.trim() : null,
        });
        toast.success("已更新");
      } else {
        await createAdminAlbum({
          title,
          description,
          coverUrl: coverUrl.trim() ? coverUrl.trim() : undefined,
          date: date.trim() ? date.trim() : undefined,
        });
        toast.success("已创建");
      }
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
          <h2 className="text-2xl font-bold text-slate-900">{editingId ? "编辑相册" : "新建相册"}</h2>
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
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-60"
              onClick={() => void save()}
            >
              保存
            </button>
          </div>
        </div>

        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">相册标题</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-lg font-medium"
              placeholder="输入相册标题..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">描述</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-y text-sm leading-relaxed"
              placeholder="描述一下这组照片..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">封面图片URL</label>
              <input
                type="text"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">日期</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">相册管理</h1>
          <p className="text-slate-500 mt-1">管理你的图集和照片。</p>
        </div>
        <button 
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" /> 新建相册
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-slate-500 py-10 text-center">加载中…</div>
        ) : null}
        {items.map((album) => (
          <div key={album.id} className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
            <div className="aspect-video relative overflow-hidden bg-slate-100">
              {album.coverUrl ? (
                <img
                  src={album.coverUrl}
                  alt={album.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : null}
              <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                 <button
                   className="p-2 bg-white/20 hover:bg-white text-white hover:text-blue-600 rounded-full backdrop-blur-sm transition-colors"
                   onClick={() => openEdit(album)}
                 >
                   <Edit className="w-5 h-5" />
                 </button>
                 <button
                   className="p-2 bg-white/20 hover:bg-white text-white hover:text-red-600 rounded-full backdrop-blur-sm transition-colors"
                   onClick={async () => {
                     try {
                       await deleteAdminAlbum(album.id);
                       setItems((prev) => prev.filter((a) => a.id !== album.id));
                       toast.success("已删除");
                     } catch {
                       toast.error("删除失败");
                     }
                   }}
                 >
                   <Trash2 className="w-5 h-5" />
                 </button>
              </div>
            </div>
            <div className="p-5">
              <h3 className="font-bold text-slate-900 text-lg">{album.title}</h3>
              <p className="text-slate-500 text-sm mt-1 mb-4 line-clamp-2">{album.description}</p>
              
              <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-sm text-slate-500">
                <span className="flex items-center gap-1.5"><ImageIcon className="w-4 h-4" /> {album.photoCount} 张</span>
                <span>{album.date ?? "-"}</span>
              </div>
            </div>
          </div>
        ))}

        {/* Empty State / Add New */}
        <div className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center aspect-video sm:aspect-auto text-slate-400 hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50 cursor-pointer transition-all" onClick={openNew}>
          <Plus className="w-10 h-10 mb-2" />
          <span className="font-medium">创建新图集</span>
        </div>
      </div>
    </div>
  );
}

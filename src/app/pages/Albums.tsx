import { Image, Calendar } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchAlbums, type ApiAlbum } from "../api/blog";

export function Albums() {
  const [albums, setAlbums] = useState<ApiAlbum[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchAlbums()
      .then((res) => {
        if (cancelled) return;
        setAlbums(res);
      })
      .catch(() => {
        if (cancelled) return;
        setAlbums([]);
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
    <div className="space-y-12 pb-12">
      <div className="border-b border-blue-100 pb-8 pt-8 md:pt-12">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">相册图集</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl">
          光影记忆，定格美好。这里收集了我在日常生活中记录的照片和视觉灵感。
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {albums.map((album) => (
          <div key={album.id} className="group relative bg-card rounded-2xl overflow-hidden shadow-sm ring-1 ring-border hover:shadow-md transition-all cursor-pointer">
            <div className="aspect-[4/3] w-full overflow-hidden relative bg-muted">
              <img
                src={album.cover}
                alt={album.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-60"></div>
              
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <h3 className="text-lg font-bold">{album.title}</h3>
                <div className="flex items-center gap-4 mt-2 text-xs text-white/80">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {album.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Image className="w-3.5 h-3.5" /> {album.photoCount} 张照片
                  </span>
                </div>
              </div>
            </div>
            <div className="p-4 text-sm text-muted-foreground leading-relaxed">
              {album.description}
            </div>
          </div>
        ))}
        {!loading && albums.length === 0 ? (
          <div className="col-span-full text-center text-muted-foreground py-16">暂无相册</div>
        ) : null}
      </div>
    </div>
  );
}

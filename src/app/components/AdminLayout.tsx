import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { LayoutDashboard, FileText, Image as ImageIcon, MessageSquare, Settings, LogOut, Search, Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { CommandPalette } from "./CommandPalette";
import { adminLogout, adminMe, type AdminMe } from "../api/admin";
import { toast } from "sonner";

export function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [me, setMe] = useState<AdminMe | null>(null);
  const [checking, setChecking] = useState(true);

  const navigation = [
    { name: '仪表盘', href: '/admin', icon: LayoutDashboard },
    { name: '文章管理', href: '/admin/posts', icon: FileText },
    { name: '相册管理', href: '/admin/albums', icon: ImageIcon },
    { name: '互动管理', href: '/admin/interactions', icon: MessageSquare },
    { name: '分类与标签', href: '/admin/settings', icon: Settings },
  ];

  const prefetchByPath = (path: string) => {
    if (path === "/admin") void import("../pages/admin/Dashboard");
    if (path === "/admin/posts") void import("../pages/admin/PostsManager");
    if (path === "/admin/albums") void import("../pages/admin/AlbumsManager");
    if (path === "/admin/interactions") void import("../pages/admin/Interactions");
    if (path === "/admin/settings") void import("../pages/admin/Settings");
  };

  useEffect(() => {
    let cancelled = false;
    setChecking(true);
    adminMe()
      .then((user) => {
        if (cancelled) return;
        setMe(user);
      })
      .catch(() => {
        if (cancelled) return;
        setMe(null);
        navigate("/admin/login", { replace: true });
      })
      .finally(() => {
        if (cancelled) return;
        setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  if (checking) {
    return (
      <div className="min-h-svh bg-background text-foreground flex items-center justify-center">
        加载中…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 flex-shrink-0 flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <Link to="/" className="text-xl font-bold text-white flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-sm">A</div>
            Admin<span className="text-blue-500">.</span>Pro
          </Link>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 flex flex-col gap-1 px-4">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">主菜单</div>
          {navigation.map((item) => {
            const isActive = location.pathname === item.href || (item.href !== '/admin' && location.pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                to={item.href}
                onMouseEnter={() => prefetchByPath(item.href)}
                onFocus={() => prefetchByPath(item.href)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-blue-600 text-white' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {item.name}
              </Link>
            )
          })}
        </div>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
            <LogOut className="w-5 h-5" /> 返回前台
          </Link>
          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            onClick={async () => {
              try {
                await adminLogout();
                toast.success("已退出登录");
                navigate("/admin/login", { replace: true });
              } catch {
                toast.error("退出失败");
              }
            }}
          >
            <LogOut className="w-5 h-5" /> 退出登录
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative w-64 hidden sm:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="搜索..." 
                className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            </button>
            <div className="h-8 px-3 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center text-sm border border-blue-200">
              {me?.email ?? "Admin"}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <Outlet />
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}

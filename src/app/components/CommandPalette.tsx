import { useEffect, useMemo, useState, type ComponentType } from "react";
import { useLocation, useNavigate } from "react-router";
import { Home, BookOpen, Images, User, LayoutDashboard, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { fetchPosts, type ApiPost } from "../api/blog";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "./ui/command";

type CommandLink = {
  title: string;
  path: string;
  icon?: ComponentType<{ className?: string }>;
  keywords?: string[];
};

export function CommandPalette() {
  const navigate = useNavigate();
  const location = useLocation();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [posts, setPosts] = useState<ApiPost[]>([]);

  const isDark = resolvedTheme === "dark";

  const pages = useMemo<CommandLink[]>(
    () => [
      { title: "主页", path: "/", icon: Home, keywords: ["home", "index"] },
      { title: "博客", path: "/blog", icon: BookOpen, keywords: ["posts", "articles"] },
      { title: "相册", path: "/albums", icon: Images, keywords: ["photos", "gallery", "albums"] },
      { title: "关于我", path: "/about", icon: User, keywords: ["profile", "about"] },
      { title: "管理后台", path: "/admin", icon: LayoutDashboard, keywords: ["admin", "dashboard"] },
    ],
    [],
  );

  useEffect(() => {
    let cancelled = false;
    fetchPosts({ page: 1, pageSize: 50 })
      .then((res) => {
        if (cancelled) return;
        setPosts(res.items);
      })
      .catch(() => {
        if (cancelled) return;
        setPosts([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const postCommands = useMemo(() => {
    return posts.map((post) => ({
      id: post.id,
      slug: post.slug,
      title: post.title,
      path: `/blog/${post.slug}`,
      keywords: [post.slug, ...post.tags],
    }));
  }, [posts]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const prefetch = () => {
      void import("../pages/Blog");
      void import("../pages/Post");
      void import("../pages/Albums");
      void import("../pages/About");
      void import("../pages/admin/Dashboard");
    };

    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout?: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (w.requestIdleCallback && w.cancelIdleCallback) {
      const id = w.requestIdleCallback(prefetch, { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }

    const id = window.setTimeout(prefetch, 800);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const runNavigate = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  const toggleTheme = () => {
    setOpen(false);
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="搜索" description="搜索页面、文章或执行操作">
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="输入关键词搜索（页面 / 文章 / 操作）…"
      />
      <CommandList>
        <CommandEmpty>没有找到匹配结果</CommandEmpty>

        <CommandGroup heading="页面">
          {pages.map((item) => (
            <CommandItem
              key={item.path}
              value={[item.title, item.path, ...(item.keywords ?? [])].join(" ")}
              onSelect={() => runNavigate(item.path)}
            >
              {item.icon ? <item.icon className="h-4 w-4" /> : null}
              <span>{item.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="文章">
          {postCommands.map((post) => (
            <CommandItem
              key={post.id}
              value={[post.title, ...post.keywords].join(" ")}
              onSelect={() => runNavigate(post.path)}
            >
              <span className="truncate">{post.title}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="操作">
          <CommandItem
            value={`theme ${isDark ? "dark" : "light"} toggle`}
            onSelect={toggleTheme}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>切换主题</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

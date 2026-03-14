import { Link, useLocation } from "react-router";
import { Menu, X, Github, Twitter, Linkedin, LayoutDashboard, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { useTheme } from "next-themes";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const prefetchByPath = (path: string) => {
    if (path === "/") void import("../pages/Home");
    if (path === "/blog") void import("../pages/Blog");
    if (path === "/albums") void import("../pages/Albums");
    if (path === "/about") void import("../pages/About");
    if (path === "/admin") void import("../pages/admin/Dashboard");
  };

  const navLinks = [
    { name: "主页", path: "/" },
    { name: "博客", path: "/blog" },
    { name: "相册", path: "/albums" },
    { name: "关于我", path: "/about" },
  ];

  const isActive = (path: string) => {
    if (path === "/" && location.pathname !== "/") return false;
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold">
            A
          </div>
          <Link to="/" className="text-xl font-bold tracking-tight text-foreground">
            Alex<span className="text-blue-600">.</span>Dev
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onMouseEnter={() => prefetchByPath(link.path)}
              onFocus={() => prefetchByPath(link.path)}
              className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                isActive(link.path) ? "text-blue-600" : "text-muted-foreground"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-4 text-muted-foreground">
            <button
              type="button"
              aria-label="切换主题"
              className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-secondary hover:bg-accent text-foreground transition-colors"
              onClick={() => setTheme(isDark ? "light" : "dark")}
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <Link
              to="/admin"
              onMouseEnter={() => prefetchByPath("/admin")}
              onFocus={() => prefetchByPath("/admin")}
              className="flex items-center gap-1.5 text-sm font-medium bg-secondary hover:bg-accent text-foreground px-3 py-1.5 rounded-full transition-colors"
            >
              <LayoutDashboard className="h-4 w-4" /> 后台
            </Link>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">
              <Github className="h-5 w-5" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">
              <Twitter className="h-5 w-5" />
            </a>
          </div>
          
          <button
            className="md:hidden text-muted-foreground hover:text-blue-600"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 w-full bg-background border-b border-border p-4 shadow-lg">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMenuOpen(false)}
                onMouseEnter={() => prefetchByPath(link.path)}
                onFocus={() => prefetchByPath(link.path)}
                className={`text-base font-medium p-2 rounded-md ${
                  isActive(link.path)
                    ? "bg-blue-50 text-blue-600"
                    : "text-foreground/80 hover:bg-accent hover:text-foreground"
                }`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/admin"
              onClick={() => setIsMenuOpen(false)}
              onMouseEnter={() => prefetchByPath("/admin")}
              onFocus={() => prefetchByPath("/admin")}
              className="text-base font-medium p-2 rounded-md text-foreground hover:bg-accent flex items-center gap-2"
            >
              <LayoutDashboard className="h-5 w-5" /> 后台管理
            </Link>
            <button
              type="button"
              aria-label="切换主题"
              className="text-base font-medium p-2 rounded-md text-foreground hover:bg-accent flex items-center gap-2"
              onClick={() => {
                setTheme(isDark ? "light" : "dark");
                setIsMenuOpen(false);
              }}
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />} 切换主题
            </button>
            <div className="flex items-center gap-4 p-2 mt-2 border-t border-slate-100 text-slate-400">
              <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">
                <Github className="h-5 w-5" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

import { Link } from "react-router";
import { Github, Twitter, Linkedin, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full border-t border-border bg-background py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="text-xl font-bold tracking-tight text-foreground">
              Alex<span className="text-blue-600">.</span>Dev
            </Link>
            <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
              这里是我的数字花园。我会在这里分享关于前端开发、设计系统、以及生活中的一些思考和感悟。感谢你的来访。
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold text-foreground mb-4">导航</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link to="/" className="hover:text-blue-600 transition-colors">主页</Link></li>
              <li><Link to="/blog" className="hover:text-blue-600 transition-colors">文章</Link></li>
              <li><Link to="/about" className="hover:text-blue-600 transition-colors">关于我</Link></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">项目集</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-foreground mb-4">联系我</h3>
            <div className="flex gap-4 text-muted-foreground">
              <a href="#" className="hover:text-blue-600 transition-colors"><Github className="h-5 w-5" /></a>
              <a href="#" className="hover:text-blue-600 transition-colors"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="hover:text-blue-600 transition-colors"><Linkedin className="h-5 w-5" /></a>
              <a href="mailto:hello@example.com" className="hover:text-blue-600 transition-colors"><Mail className="h-5 w-5" /></a>
            </div>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Alex.Dev. All rights reserved.</p>
          <p>
            Designed with <span className="text-blue-500">♥</span> using React & Tailwind.
          </p>
        </div>
      </div>
    </footer>
  );
}

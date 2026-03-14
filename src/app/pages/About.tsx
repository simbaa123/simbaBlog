import { Mail, MapPin, Briefcase, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { submitMessage } from "../api/blog";

export function About() {
  const [senderName, setSenderName] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="mx-auto max-w-3xl py-12 md:py-20">
      <div className="flex flex-col md:flex-row gap-12 items-start">
        <div className="shrink-0 w-48 h-48 md:w-64 md:h-64 rounded-3xl overflow-hidden bg-muted shadow-xl ring-1 ring-border">
          <img 
            src="https://images.unsplash.com/photo-1665093313889-f936ed2f7cef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBtaW5pbWFsaXN0JTIwd29ya3NwYWNlJTIwYmx1ZSUyMHRvbmV8ZW58MXx8fHwxNzczNDc0NzA1fDA&ixlib=rb-4.1.0&q=80&w=1080" 
            alt="Profile" 
            className="w-full h-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </div>
        
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl mb-4">
            关于我
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-6">
            你好！我是 Alex，一名前端工程师和开源技术爱好者。目前生活在数字世界中，致力于构建美观、快速且易于使用的 Web 应用。
          </p>
          
          <div className="space-y-4 mb-8">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Briefcase className="w-5 h-5 text-blue-500" />
              <span>资深前端开发工程师 @ 某科技公司</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <MapPin className="w-5 h-5 text-blue-500" />
              <span>远程工作者 / 数字游民</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Mail className="w-5 h-5 text-blue-500" />
              <a href="mailto:hello@example.com" className="hover:text-blue-600 transition-colors">hello@alex.dev</a>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-16 space-y-16">
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
            <span className="w-8 h-1 bg-blue-600 rounded-full inline-block"></span> 技能清单
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Next.js', 'Figma', 'UI/UX Design', 'Performance Optimization', 'Git/CI/CD'].map((skill) => (
              <div key={skill} className="px-4 py-3 bg-card border border-border rounded-xl shadow-sm text-center font-medium text-foreground hover:border-blue-200 hover:shadow-md transition-all">
                {skill}
              </div>
            ))}
          </div>
        </section>
        
        <section className="prose prose-slate prose-blue max-w-none dark:prose-invert">
          <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
             <span className="w-8 h-1 bg-blue-600 rounded-full inline-block"></span> 我的旅程
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed mb-4">
            我的编程之旅始于对网页设计的好奇心。大学期间，我自学了 HTML、CSS 和 JavaScript，从此深深迷恋上了在浏览器中创造东西的感觉。
          </p>
          <p className="text-lg text-muted-foreground leading-relaxed mb-4">
            工作几年后，我逐渐将重点转移到了现代前端框架（特别是 React 生态）和大型应用的性能优化上。我相信技术不仅是为了实现功能，更是为了给用户带来卓越的体验。
          </p>
          <p className="text-lg text-muted-foreground leading-relaxed">
            除了写代码，我喜欢摄影、喝手冲咖啡以及阅读设计相关的书籍。如果你对我的文章或项目感兴趣，或者只是想聊聊天，欢迎随时通过邮件联系我！
          </p>
        </section>

        {/* Private Message Section */}
        <section className="bg-blue-50 dark:bg-blue-950/40 rounded-3xl p-8 md:p-12">
          <div className="max-w-2xl mx-auto text-center mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-4">发个私信给我</h2>
            <p className="text-muted-foreground">
              无论是技术交流、项目合作还是单纯想打个招呼，我都非常期待收到你的来信。
            </p>
          </div>
          <form
            className="max-w-xl mx-auto space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              setSubmitting(true);
              try {
                await submitMessage({
                  senderName,
                  email: email || undefined,
                  content,
                });
                toast.success("私信已发送，我会尽快回复");
                setSenderName("");
                setEmail("");
                setContent("");
              } catch {
                toast.error("发送失败，请稍后重试");
              } finally {
                setSubmitting(false);
              }
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1">称呼</label>
                <input
                  type="text"
                  id="name"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border-none ring-1 ring-border shadow-sm bg-background text-foreground focus:ring-2 focus:ring-blue-600 transition-shadow"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">邮箱</label>
                <input
                  type="email"
                  id="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border-none ring-1 ring-border shadow-sm bg-background text-foreground focus:ring-2 focus:ring-blue-600 transition-shadow"
                />
              </div>
            </div>
            <div>
              <label htmlFor="message" className="block text-sm font-medium text-foreground mb-1">内容</label>
              <textarea
                id="message"
                rows={5}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-none ring-1 ring-border shadow-sm bg-background text-foreground focus:ring-2 focus:ring-blue-600 transition-shadow resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 mx-auto mt-4 shadow-md shadow-blue-600/20 disabled:opacity-60"
            >
              <Send className="w-4 h-4" /> 发送留言
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

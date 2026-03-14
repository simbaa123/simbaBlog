import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { adminLogin } from "../../api/admin";

export function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("admin123456");
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-svh bg-background text-foreground flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-card ring-1 ring-border rounded-2xl p-6 md:p-8 shadow-sm">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">后台登录</h1>
          <p className="text-sm text-muted-foreground mt-2">登录后可管理文章、相册与互动内容。</p>
        </div>

        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            try {
              await adminLogin(email, password);
              toast.success("登录成功");
              navigate("/admin", { replace: true });
            } catch {
              toast.error("登录失败，请检查账号或密码");
            } finally {
              setLoading(false);
            }
          }}
        >
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="email">
              邮箱
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="password">
              密码
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-60"
          >
            {loading ? "登录中…" : "登录"}
          </button>
        </form>
      </div>
    </div>
  );
}


import { useEffect, useMemo, useState } from "react";
import { Check, X, Trash2, Mail, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { fetchAdminComments, fetchAdminMessages, markAdminMessageRead, updateAdminCommentStatus, type AdminComment, type AdminMessage } from "../../api/admin";

export function AdminInteractions() {
  const [activeTab, setActiveTab] = useState<'comments' | 'messages'>('comments');
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(true);

  const unreadCount = useMemo(() => messages.filter((m) => !m.isRead).length, [messages]);

  useEffect(() => {
    let cancelled = false;
    setLoadingComments(true);
    fetchAdminComments()
      .then((items) => {
        if (cancelled) return;
        setComments(items);
      })
      .catch(() => {
        if (cancelled) return;
        setComments([]);
      })
      .finally(() => {
        if (cancelled) return;
        setLoadingComments(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadingMessages(true);
    fetchAdminMessages()
      .then((items) => {
        if (cancelled) return;
        setMessages(items);
      })
      .catch(() => {
        if (cancelled) return;
        setMessages([]);
      })
      .finally(() => {
        if (cancelled) return;
        setLoadingMessages(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">互动管理</h1>
          <p className="text-slate-500 mt-1">处理访客的评论与私信留言。</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors relative ${activeTab === 'comments' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'}`}
          onClick={() => setActiveTab('comments')}
        >
          <MessageSquare className="w-4 h-4" /> 文章评论
          {activeTab === 'comments' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>}
        </button>
        <button
          className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors relative ${activeTab === 'messages' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'}`}
          onClick={() => setActiveTab('messages')}
        >
          <Mail className="w-4 h-4" /> 私信留言
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center ml-1">
              {unreadCount}
            </span>
          )}
          {activeTab === 'messages' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>}
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {activeTab === 'comments' && (
          <div className="divide-y divide-slate-100">
            {loadingComments ? (
              <div className="p-6 text-slate-500">加载中…</div>
            ) : null}
            {comments.map((comment) => (
              <div key={comment.id} className="p-6 flex gap-4 hover:bg-slate-50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 shrink-0">
                  {comment.authorName.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="font-semibold text-slate-900">{comment.authorName}</span>
                      <span className="text-slate-500 text-sm mx-2">回复了</span>
                      <span className="text-blue-600 text-sm font-medium cursor-pointer hover:underline">{comment.postTitle}</span>
                    </div>
                    <span className="text-xs text-slate-400">{comment.createdAt.slice(0, 16).replace("T", " ")}</span>
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed mb-4">{comment.content}</p>
                  
                  <div className="flex items-center gap-2">
                    {comment.status === "PENDING" ? (
                      <>
                        <button
                          className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-600 text-xs font-medium rounded-md hover:bg-emerald-100"
                          onClick={async () => {
                            try {
                              await updateAdminCommentStatus(comment.id, "APPROVED");
                              setComments((prev) => prev.map((c) => (c.id === comment.id ? { ...c, status: "APPROVED" } : c)));
                              toast.success("已通过评论");
                            } catch {
                              toast.error("操作失败");
                            }
                          }}
                        >
                          <Check className="w-3.5 h-3.5" /> 通过
                        </button>
                        <button
                          className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 text-slate-600 text-xs font-medium rounded-md hover:bg-slate-200"
                          onClick={async () => {
                            try {
                              await updateAdminCommentStatus(comment.id, "REJECTED");
                              setComments((prev) => prev.map((c) => (c.id === comment.id ? { ...c, status: "REJECTED" } : c)));
                              toast.success("已拒绝评论");
                            } catch {
                              toast.error("操作失败");
                            }
                          }}
                        >
                          <X className="w-3.5 h-3.5" /> 拒绝
                        </button>
                      </>
                    ) : (
                      <span className="px-2 py-1 bg-slate-100 text-slate-500 text-xs rounded-md">
                        {comment.status === "APPROVED" ? "已通过" : "已拒绝"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {!loadingComments && comments.length === 0 ? (
              <div className="p-6 text-slate-500">暂无评论</div>
            ) : null}
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="divide-y divide-slate-100">
            {loadingMessages ? (
              <div className="p-6 text-slate-500">加载中…</div>
            ) : null}
            {messages.map((message) => (
              <div key={message.id} className={`p-6 flex gap-4 transition-colors ${message.isRead ? 'bg-white hover:bg-slate-50' : 'bg-blue-50/30 hover:bg-blue-50/50'}`}>
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold shrink-0">
                  {message.senderName.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{message.senderName}</span>
                      <span className="text-sm text-slate-500">&lt;{message.email ?? "-"}&gt;</span>
                      {!message.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full"></span>}
                    </div>
                    <span className="text-xs text-slate-400">{message.createdAt.slice(0, 16).replace("T", " ")}</span>
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed mb-4 mt-2">{message.content}</p>
                  
                  <div className="flex items-center gap-3">
                    {!message.isRead && (
                      <button
                        className="text-sm text-slate-500 hover:text-slate-700 font-medium"
                        onClick={async () => {
                          try {
                            await markAdminMessageRead(message.id);
                            setMessages((prev) => prev.map((m) => (m.id === message.id ? { ...m, isRead: true } : m)));
                            toast.success("已标为已读");
                          } catch {
                            toast.error("操作失败");
                          }
                        }}
                      >
                        标为已读
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {!loadingMessages && messages.length === 0 ? (
              <div className="p-6 text-slate-500">暂无留言</div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

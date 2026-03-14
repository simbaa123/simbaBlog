import { posts } from "./posts";

// 类别和标签
export const categories = [
  { id: "c1", name: "前端开发", count: 12 },
  { id: "c2", name: "设计系统", count: 5 },
  { id: "c3", name: "生活杂谈", count: 8 },
];

export const tags = [
  { id: "t1", name: "React", count: 10 },
  { id: "t2", name: "Tailwind", count: 6 },
  { id: "t3", name: "Design", count: 4 },
  { id: "t4", name: "Productivity", count: 7 },
  { id: "t5", name: "JavaScript", count: 15 },
];

// 相册数据
export const albums = [
  {
    id: "a1",
    title: "自然探索",
    cover: "https://images.unsplash.com/photo-1664171516795-2c7a8b3c178c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuYXR1cmUlMjBsYW5kc2NhcGUlMjBibHVlJTIwbGFrZXxlbnwxfHx8fDE3NzM0NzYyMzh8MA&ixlib=rb-4.1.0&q=80&w=1080",
    photoCount: 12,
    date: "2024-05-01",
    description: "周末在城市边缘的湖泊与山林间的漫步记录。"
  },
  {
    id: "a2",
    title: "城市建筑",
    cover: "https://images.unsplash.com/photo-1536982679170-1b2277759c92?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwYXJjaGl0ZWN0dXJlJTIwbW9kZXJuJTIwYmx1ZXxlbnwxfHx8fDE3NzM0NzYyMzh8MA&ixlib=rb-4.1.0&q=80&w=1080",
    photoCount: 24,
    date: "2024-04-15",
    description: "现代建筑中的几何美学与蓝色玻璃幕墙的光影。"
  },
  {
    id: "a3",
    title: "海浪与风",
    cover: "https://images.unsplash.com/photo-1558888434-e1f808621906?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvY2VhbiUyMHdhdmVzJTIwYWVyaWFsJTIwYmx1ZXxlbnwxfHx8fDE3NzM0MTc2MzV8MA&ixlib=rb-4.1.0&q=80&w=1080",
    photoCount: 8,
    date: "2024-03-20",
    description: "航拍视角下的深蓝海洋与白色浪花。"
  }
];

// 评论数据 (模拟文章下的评论)
export const comments = [
  {
    id: "c1",
    postId: "getting-started-with-react",
    author: "前端小李",
    content: "非常感谢分享，对 Hooks 的讲解很透彻，特别是 useCallback 那一部分解决了我很久的困惑！",
    date: "2024-05-13 10:24",
    status: "approved"
  },
  {
    id: "c2",
    postId: "design-systems-in-2024",
    author: "设计狮",
    content: "Tailwind 确实提升了原型开发效率，但后期维护如果不用原子化组件还是会有点乱，你们团队怎么解决的？",
    date: "2024-04-29 14:12",
    status: "approved"
  },
  {
    id: "c3",
    postId: "coffee-and-code",
    author: "路人甲",
    content: "博主推荐的耶加雪菲是水洗的还是日晒的？",
    date: "2024-03-16 09:30",
    status: "pending"
  }
];

// 私信/留言数据
export const messages = [
  {
    id: "m1",
    sender: "张老板",
    email: "zhang@example.com",
    content: "你好，看了你的博客感觉你的前端能力很强，我们团队正好缺一个资深前端，有兴趣聊聊吗？",
    date: "2024-05-14 11:20",
    isRead: false
  },
  {
    id: "m2",
    sender: "新手小王",
    email: "wang@example.com",
    content: "博主大大，请问你的博客是用什么框架搭建的？动画效果很棒！",
    date: "2024-05-12 16:45",
    isRead: true
  }
];

export const statistics = {
  totalPosts: posts.length,
  totalViews: 12450,
  pendingComments: comments.filter(c => c.status === 'pending').length,
  unreadMessages: messages.filter(m => !m.isRead).length
};
export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  readTime: string;
  imageUrl: string;
  tags: string[];
}

export const posts: BlogPost[] = [
  {
    id: "getting-started-with-react",
    title: "React 实战指南：从入门到精通",
    excerpt: "在这篇文章中，我们将探索 React 的核心概念，包括组件生命周期、Hooks 的使用技巧以及如何构建可复用的 UI 架构。",
    content: "在这里输入你的长篇博客内容... React 是一个用于构建用户界面的 JavaScript 库。它的核心思想是将复杂的 UI 拆分为独立、可复用的组件。\\n\\n在现代的 React 开发中，Hooks 是不可或缺的工具。useState 和 useEffect 是最基础的，但深入理解 useMemo、useCallback 以及 useRef 才能写出高性能的应用。\\n\\n我通常会推荐初学者先不要引入太复杂的全局状态管理库，而是先用好 Context API 和局部的 state。",
    date: "2024-05-12",
    readTime: "5 min read",
    imageUrl: "https://images.unsplash.com/photo-1759661881353-5b9cc55e1cf4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2RpbmclMjBzY3JlZW4lMjBkYXJrJTIwYmx1ZSUyMHRvbmV8ZW58MXx8fHwxNzczNDc0NzA1fDA&ixlib=rb-4.1.0&q=80&w=1080",
    tags: ["React", "Frontend", "JavaScript"]
  },
  {
    id: "design-systems-in-2024",
    title: "2024年设计系统构建心得",
    excerpt: "设计系统不仅仅是组件库，它是一套共享的设计语言。本文分享我如何利用 Tailwind CSS 构建一个灵活且一致的蓝白主题设计系统。",
    content: "设计系统是一个产品或团队为了保证体验一致性而制定的一系列标准和可复用资产。\\n\\n在我最近的项目中，我大量使用了 Tailwind CSS。相比于传统的语义化 CSS，Tailwind 让我能更快速地迭代原型。\\n\\n对于这个蓝白主题的博客，我定义了主要色调：blue-600 作为主品牌色，slate-50 作为背景色，以及 slate-900 作为主要文本颜色。这种搭配既专业又清新。",
    date: "2024-04-28",
    readTime: "8 min read",
    imageUrl: "https://images.unsplash.com/photo-1770522297755-1ba868f341c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGJsdWUlMjBtb2Rlcm4lMjBiYWNrZ3JvdW5kfGVufDF8fHx8MTc3MzQ3NDcwNnww&ixlib=rb-4.1.0&q=80&w=1080",
    tags: ["Design", "CSS", "Tailwind"]
  },
  {
    id: "coffee-and-code",
    title: "保持高效的秘密：咖啡与专注力",
    excerpt: "作为一名开发者，如何在高强度的开发任务中保持专注？分享我日常的作息习惯、使用的番茄工作法以及最爱的咖啡豆推荐。",
    content: "编码是一项需要高度集中注意力的工作。很多时候，被打断一次就需要花 15 分钟才能重新进入心流状态。\\n\\n我个人非常依赖番茄工作法（Pomodoro Technique）。工作 25 分钟，休息 5 分钟。在这 25 分钟里，我会关闭所有通知，全身心投入。\\n\\n另外，好咖啡也是我的动力源泉。最近我迷上了浅烘焙的耶加雪菲，那种清新的酸味和花香，能让人瞬间清醒。每天早晨冲煮一杯咖啡，也是开启一天工作的仪式感。",
    date: "2024-03-15",
    readTime: "4 min read",
    imageUrl: "https://images.unsplash.com/photo-1588710941818-fa657efa0cb0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2ZmZWUlMjBtdWclMjBibHVlJTIwbm90ZWJvb2slMjB0YWJsZXxlbnwxfHx8fDE3NzM0NzQ3MDV8MA&ixlib=rb-4.1.0&q=80&w=1080",
    tags: ["Life", "Productivity"]
  }
];
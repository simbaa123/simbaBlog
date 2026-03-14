import { format, subDays } from 'date-fns';

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  date: string;
  readTime: string;
  tags: string[];
}

export const authorProfile = {
  name: "张三",
  role: "前端开发者 & 创作者",
  bio: "热爱代码与生活，专注于构建具有出色用户体验的现代Web应用。在这里记录我的学习、思考与成长。",
  avatar: "https://images.unsplash.com/photo-1626499370263-b2a0501f2773?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhc2lhbiUyMG1hbGUlMjBzbWlsaW5nJTIwcG9ydHJhaXQlMjBjbGVhbiUyMGJhY2tncm91bmR8ZW58MXx8fHwxNzczNDc0NDQxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  socials: [
    { name: "GitHub", url: "#" },
    { name: "Twitter", url: "#" },
    { name: "掘金", url: "#" }
  ]
};

export const blogPosts: BlogPost[] = [
  {
    id: "react-19-features",
    title: "探索 React 19 的新特性",
    excerpt: "React 19 带来了许多令人激动的改进，包括并发渲染的进一步优化、新的 Hook 以及更完善的 SSR 支持。本文将带你一探究竟。",
    content: "在这里输入文章的详细内容。\\n\\nReact 19 引入了多个重要的更新。首先是编译器优化，现在默认情况下的性能表现更加出色，不再需要频繁使用 memo 和 useMemo。\\n\\n其次，服务器组件 (Server Components) 的生态变得更加成熟，与客户端组件的融合更加平滑。我们在开发复杂应用时，可以更从容地决定代码的执行环境。\\n\\n最后是针对表单的诸多增强，新的 API 让我们在处理表单状态时变得轻而易举。总而言之，React 19 是一个非常值得期待的版本。",
    coverImage: "https://images.unsplash.com/photo-1614853316657-84cba51df68c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2RpbmclMjBhYnN0cmFjdCUyMG1pbmltYWwlMjBibHVlfGVufDF8fHx8MTc3MzQ3NDQ0OXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: format(subDays(new Date(), 2), 'yyyy-MM-dd'),
    readTime: "5 分钟阅读",
    tags: ["React", "前端技术", "Web开发"]
  },
  {
    id: "tailwind-css-v4",
    title: "Tailwind CSS v4 深度体验报告",
    excerpt: "作为最受欢迎的原子化 CSS 框架，Tailwind CSS v4 放弃了以前的架构，转而拥抱现代 CSS 特性。这给开发者带来了怎样的体验变化？",
    content: "在这里输入文章的详细内容。\\n\\n如果说 Tailwind CSS 前几个版本是在定义原子化 CSS 的标准，那么 v4 版本则是在拥抱浏览器的未来。新的版本不再依赖于繁重的 JavaScript 解析，而是直接利用现代 CSS 的原生特性。\\n\\n配置文件的简化是一大亮点，我们可以直接在 CSS 文件中通过指令引入主题。构建速度也有了质的飞跃，这在大型项目中尤为明显。\\n\\n我将在这篇文章中详细分享我将几个旧项目迁移到 v4 的真实体验。有些坑，但也绝对值得跨越。",
    coverImage: "https://images.unsplash.com/photo-1512686096451-a15c19314d59?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB3b3Jrc3BhY2UlMjBibHVlJTIwd2hpdGV8ZW58MXx8fHwxNzczNDc0NDUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: format(subDays(new Date(), 10), 'yyyy-MM-dd'),
    readTime: "8 分钟阅读",
    tags: ["TailwindCSS", "CSS", "UI设计"]
  },
  {
    id: "personal-growth",
    title: "如何在快节奏的工作中保持自我成长",
    excerpt: "技术迭代越来越快，业务压力有增无减。在这样的环境下，如何找到平衡，持续提升自己的核心竞争力？",
    content: "在这里输入文章的详细内容。\\n\\n这不仅是一篇技术文章，更像是我个人的年终总结。在过去的一年里，我深刻感受到“内卷”带来的疲惫感。但我也在这个过程中找到了属于自己的节奏。\\n\\n建立个人知识库是第一步。不要把所有的知识都存放在大脑里，用好笔记软件，构建自己的“第二大脑”。\\n\\n其次，学会做减法。不要盲目追求所有的新技术，而是要深耕基础，理解背后的原理。万变不离其宗。\\n\\n最后，保持运动和充足的睡眠。好的身体是革命的本钱，这句话再俗，也是真理。",
    coverImage: "https://images.unsplash.com/photo-1640888760062-731cf8fa1412?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxibHVlJTIwc2t5JTIwY2xvdWRzJTIwYWJzdHJhY3R8ZW58MXx8fHwxNzczNDc0NDUwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    date: format(subDays(new Date(), 25), 'yyyy-MM-dd'),
    readTime: "4 分钟阅读",
    tags: ["思考", "效率", "生活方式"]
  }
];
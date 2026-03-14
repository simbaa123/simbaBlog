import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";

// Admin imports
import { AdminLayout } from "./components/AdminLayout";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, lazy: async () => ({ Component: (await import("./pages/Home")).Home }) },
      { path: "blog", lazy: async () => ({ Component: (await import("./pages/Blog")).Blog }) },
      { path: "blog/:id", lazy: async () => ({ Component: (await import("./pages/Post")).Post }) },
      { path: "albums", lazy: async () => ({ Component: (await import("./pages/Albums")).Albums }) },
      { path: "about", lazy: async () => ({ Component: (await import("./pages/About")).About }) },
    ],
  },
  {
    path: "/admin/login",
    lazy: async () => ({ Component: (await import("./pages/admin/Login")).AdminLogin }),
  },
  {
    path: "/admin",
    Component: AdminLayout,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import("./pages/admin/Dashboard")).AdminDashboard }),
      },
      { path: "posts", lazy: async () => ({ Component: (await import("./pages/admin/PostsManager")).AdminPosts }) },
      { path: "albums", lazy: async () => ({ Component: (await import("./pages/admin/AlbumsManager")).AdminAlbums }) },
      {
        path: "interactions",
        lazy: async () => ({ Component: (await import("./pages/admin/Interactions")).AdminInteractions }),
      },
      { path: "settings", lazy: async () => ({ Component: (await import("./pages/admin/Settings")).AdminSettings }) },
    ]
  }
]);

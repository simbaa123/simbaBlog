import { Outlet } from "react-router";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CommandPalette } from "./CommandPalette";

export function Layout() {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans text-foreground selection:bg-blue-100 selection:text-blue-900">
      <Header />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <Outlet />
      </main>
      <Footer />
      <CommandPalette />
    </div>
  );
}

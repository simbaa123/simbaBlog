import { RouterProvider } from 'react-router';
import { router } from './routes';
import { Toaster } from './components/ui/sonner';

export default function App() {
  return (
    <>
      <RouterProvider
        router={router}
        fallbackElement={
          <div className="min-h-svh bg-background text-foreground flex items-center justify-center">
            加载中…
          </div>
        }
      />
      <Toaster richColors />
    </>
  );
}

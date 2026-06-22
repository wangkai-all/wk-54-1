import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export function Layout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-100 to-navy-50">
      <Sidebar />
      <main className="ml-64 min-h-screen">
        <div className="p-8 max-w-6xl mx-auto animate-slide-up">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

import { useState } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { STORAGE_KEYS } from '@/config/constants';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const [isCollapsed, setIsCollapsed] = useState(
    () => localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED) === 'true'
  );

  const toggleSidebar = () => {
    localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, String(!isCollapsed));
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div className="flex min-h-svh">
      <a
        href="#content"
        className="bg-primary text-primary-foreground sr-only z-50 rounded-lg px-3 py-2 text-sm focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to the content
      </a>
      <Sidebar isCollapsed={isCollapsed} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar isCollapsed={isCollapsed} onToggleSidebar={toggleSidebar} />
        <main id="content" tabIndex={-1} className="flex-1 px-4 py-6 outline-none sm:px-6 lg:py-8">
          <div className="mx-auto max-w-7xl space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
      <ScrollRestoration />
    </div>
  );
}

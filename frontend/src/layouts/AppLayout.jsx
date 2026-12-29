import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { Sidebar } from '../components/layout/Sidebar';
import { Topbar } from '../components/layout/Topbar';

/**
 * Main application layout: fixed Forest Green sidebar + independently scrollable main viewport.
 */
export function AppLayout() {
  const isMobile = useMediaQuery('(max-width: 960px)');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const mainClasses = [
    'ls-main-viewport',
    collapsed && !isMobile ? 'ls-main-viewport--collapsed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="ls-app-shell">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        isMobile={isMobile}
      />

      <div className={mainClasses}>
        <Topbar onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="ls-page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

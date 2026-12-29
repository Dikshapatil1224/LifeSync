import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  GitBranch,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  Upload,
  User,
} from 'lucide-react';
import { Button, Dropdown } from '../common';
import { useAuth } from '../../hooks/useAuth';
import { getUserInitials } from '../../utils/userUtils';
import { GlobalSearchModal } from './GlobalSearchModal';
import { findNavItemByPath } from './navigationConfig';

/**
 * Sticky top navigation bar displaying current page breadcrumbs, global search,
 * quick actions, notifications popover, and profile menu.
 */
export function Topbar({ onOpenMobileMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);

  const displayName = user?.fullName || 'LifeSync User';
  const displayEmail = user?.email || '';
  const initials = getUserInitials(displayName);

  const activeItem = findNavItemByPath(location.pathname);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const quickActionItems = [
    {
      label: 'Create New Task',
      icon: <Plus size={15} />,
      onClick: () => navigate('/tasks'),
    },
    {
      label: 'Upload Document',
      icon: <Upload size={15} />,
      onClick: () => navigate('/documents'),
    },
    {
      label: 'Start a Workflow',
      icon: <GitBranch size={15} />,
      onClick: () => navigate('/workflows'),
    },
  ];

  const notificationItems = [
    {
      label: 'View Notification Center',
      icon: <Bell size={15} />,
      onClick: () => navigate('/notifications'),
    },
    { divider: true },
    {
      label: 'Check Upcoming Deadlines',
      icon: <ChevronRight size={15} />,
      onClick: () => navigate('/calendar'),
    },
  ];

  const profileItems = [
    {
      label: 'My Profile',
      icon: <User size={15} />,
      onClick: () => navigate('/profile'),
    },
    {
      label: 'Settings',
      icon: <Settings size={15} />,
      onClick: () => navigate('/settings'),
    },
    { divider: true },
    {
      label: 'Sign Out',
      icon: <LogOut size={15} />,
      danger: true,
      onClick: () => {
        logout();
        navigate('/login', { replace: true });
      },
    },
  ];

  return (
    <>
      <header className="ls-topbar">
        <div className="ls-topbar-left">
          <button
            type="button"
            className="ls-icon-action ls-mobile-menu-btn"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
          >
            <Menu size={19} />
          </button>

          <div className="ls-topbar-title-wrap">
            <div className="ls-breadcrumbs" aria-label="Breadcrumb">
              <span>{activeItem.groupTitle}</span>
              <ChevronRight size={12} aria-hidden="true" />
              <span>{activeItem.label}</span>
            </div>
            <div className="ls-topbar-heading">{activeItem.label}</div>
          </div>
        </div>

        <div className="ls-topbar-right">
          <button
            type="button"
            className="ls-search-trigger"
            onClick={() => setSearchOpen(true)}
            aria-label="Open global search"
          >
            <Search size={15} />
            <span>Search workspace...</span>
            <kbd className="ls-kbd">Ctrl K</kbd>
          </button>

          <Dropdown
            align="right"
            items={quickActionItems}
            trigger={
              <Button variant="primary" size="sm" leftIcon={<Plus size={15} />}>
                <span className="ls-quick-label">Quick Action</span>
              </Button>
            }
          />

          <Dropdown
            align="right"
            header={
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
                ALERTS & REMINDERS
              </div>
            }
            items={notificationItems}
            trigger={
              <button
                type="button"
                className="ls-icon-action"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="ls-unread-dot" aria-hidden="true" />
              </button>
            }
          />

          <Dropdown
            align="right"
            header={
              <div>
                <div style={{ fontSize: '0.84375rem', fontWeight: 700 }}>{displayName}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                  {displayEmail}
                </div>
              </div>
            }
            items={profileItems}
            trigger={
              <button type="button" className="ls-profile-trigger" aria-label="User menu">
                <div className="ls-avatar">{initials}</div>
                <span className="ls-profile-name">{displayName}</span>
              </button>
            }
          />
        </div>
      </header>

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

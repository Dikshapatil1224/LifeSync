import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Command,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { Tooltip } from '../common';
import { useAuth } from '../../hooks/useAuth';
import { getUserInitials } from '../../utils/userUtils';
import { NAVIGATION_GROUPS } from './navigationConfig';

/**
 * Fixed desktop sidebar with collapsible navigation groups, icon-rail tooltips,
 * independent scroll container, and responsive mobile slide-over drawer.
 */
export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  isMobile,
}) {
  const location = useLocation();
  const { user } = useAuth();
  const displayName = user?.fullName || 'LifeSync User';
  const displayEmail = user?.email || 'Personal Workspace';
  const initials = getUserInitials(displayName);

  const [openGroups, setOpenGroups] = useState(() =>
    NAVIGATION_GROUPS.reduce((acc, group) => {
      acc[group.id] = true;
      return acc;
    }, {})
  );

  const activeGroupId = NAVIGATION_GROUPS.find((group) =>
    group.items.some((item) => item.path === location.pathname)
  )?.id;

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen, onCloseMobile]);

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const isRail = collapsed && !isMobile;

  const sidebarClasses = [
    'ls-sidebar',
    isRail ? 'ls-sidebar--collapsed' : '',
    mobileOpen ? 'ls-sidebar--mobile-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      {mobileOpen ? (
        <div
          className="ls-sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      ) : null}

      <aside className={sidebarClasses} aria-label="Main Navigation">
        <div className="ls-sidebar-top">
          <NavLink
            to="/dashboard"
            className="ls-brand-link"
            onClick={() => isMobile && onCloseMobile()}
          >
            <div className="ls-brand-mark">
              <Command size={20} strokeWidth={2.4} />
            </div>
            {!isRail ? (
              <div className="ls-brand-text">
                <strong>
                  LifeSync<span>.</span>
                </strong>
                <small>LIFE ADMINISTRATION</small>
              </div>
            ) : null}
          </NavLink>

          <button
            type="button"
            className="ls-sidebar-icon-btn ls-sidebar-desktop-toggle"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>

          <button
            type="button"
            className="ls-sidebar-icon-btn ls-sidebar-mobile-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={17} />
          </button>
        </div>

        <nav className="ls-sidebar-scroll">
          {NAVIGATION_GROUPS.map((group) => {
            const isOpen = isRail || openGroups[group.id] || group.id === activeGroupId;

            return (
              <div className="ls-nav-group" key={group.id}>
                {!isRail ? (
                  <button
                    type="button"
                    className="ls-nav-group-btn"
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={isOpen}
                  >
                    <span>{group.title}</span>
                    {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                  </button>
                ) : null}

                {isOpen ? (
                  <div className="ls-nav-group-items">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Tooltip
                          key={item.path}
                          content={item.label}
                          disabled={!isRail}
                          placement="right"
                        >
                          <NavLink
                            to={item.path}
                            onClick={() => isMobile && onCloseMobile()}
                            className={({ isActive }) =>
                              `ls-nav-item ${isActive ? 'ls-nav-item--active' : ''}`.trim()
                            }
                          >
                            <Icon size={18} strokeWidth={1.9} />
                            {!isRail ? (
                              <>
                                <span className="ls-nav-label">{item.label}</span>
                                {item.mode === 'prototype' ? (
                                  <span className="ls-nav-tag">Demo</span>
                                ) : null}
                              </>
                            ) : null}
                          </NavLink>
                        </Tooltip>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>

        <div className="ls-sidebar-footer">
          <Tooltip content={`${displayName} (${displayEmail})`} disabled={!isRail} placement="right">
            <NavLink
              to="/profile"
              onClick={() => isMobile && onCloseMobile()}
              className="ls-sidebar-user"
            >
              <div className="ls-avatar">{initials}</div>
              {!isRail ? (
                <div className="ls-sidebar-user-meta">
                  <strong>{displayName}</strong>
                  <span>{displayEmail}</span>
                </div>
              ) : null}
            </NavLink>
          </Tooltip>
        </div>
      </aside>
    </>
  );
}

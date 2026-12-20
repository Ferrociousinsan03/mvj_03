import { ReactNode, useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { cn, getInitials, getRoleBadgeClass } from '../lib/utils';
import {
  LayoutDashboard,
  HelpCircle,
  FileText,
  ClipboardCheck,
  Package,
  ShieldCheck,
  Search,
  ClipboardList,
  Activity,
  Settings,
  LogOut,
  User,
  ChevronLeft,
  ChevronRight,
  Bell,
  Menu,
  X,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Question Bank', href: '/questions', icon: HelpCircle },
  { name: 'Exams', href: '/exams', icon: FileText },
  { name: 'Papers', href: '/papers', icon: ClipboardCheck },
  { name: 'Approvals', href: '/approvals', icon: Package },
  { name: 'Distributions', href: '/distributions', icon: ShieldCheck },
  { name: 'Verification', href: '/verification', icon: Search },
  { name: 'Investigations', href: '/investigations', icon: ClipboardList },
  { name: 'Audit Logs', href: '/audit-logs', icon: Activity },
];

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 bg-white border-r border-surface-200 transition-all duration-300 ease-in-out',
          sidebarOpen ? 'w-72' : 'w-20',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
        aria-label="Main navigation"
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-surface-200">
          <div className={cn('flex items-center gap-2', sidebarOpen ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden')}>
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <span className="font-bold text-surface-900 text-lg">EXAMGUARD</span>
          </div>
          <button
            className="lg:hidden p-2 rounded-lg text-surface-500 hover:text-surface-700 hover:bg-surface-100"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto" role="navigation" aria-label="Main">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive: active }) =>
                  cn(
                    'sidebar-link relative',
                    active ? 'sidebar-link-active' : '',
                    !sidebarOpen && 'justify-center px-0'
                  )
                }
                aria-current={isActive ? 'page' : undefined}
              >
                <item.icon className={cn('w-5 h-5 flex-shrink-0', sidebarOpen ? '' : 'mx-auto')} aria-hidden="true" />
                <span className={cn('truncate', !sidebarOpen && 'sr-only')}>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-surface-200">
          <div className={cn('flex items-center gap-3', sidebarOpen ? '' : 'justify-center px-0')}>
            <div className={cn('avatar avatar-md flex-shrink-0', !sidebarOpen && 'mx-auto')}>
              {user.full_name ? getInitials(user.full_name) : user.email[0].toUpperCase()}
            </div>
            <div className={cn('flex-1 min-w-0', !sidebarOpen && 'hidden')}>
              <p className="text-sm font-medium text-surface-900 truncate">{user.full_name || user.email}</p>
              <span className={cn('badge badge-xs', getRoleBadgeClass(user.role))}>
                {user.role.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile menu toggle */}
      <button
        className="lg:hidden fixed bottom-4 right-4 z-50 p-3 rounded-full bg-primary-600 text-white shadow-elevated"
        onClick={() => setMobileMenuOpen(true)}
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Main content */}
      <main
        className={cn(
          'lg:pl-72 transition-all duration-300',
          sidebarOpen ? 'pl-72' : 'pl-20'
        )}
      >
        {/* Top header */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-sm border-b border-surface-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <button
                className="lg:hidden p-2 rounded-lg text-surface-500 hover:text-surface-700 hover:bg-surface-100"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                className="p-2 rounded-lg text-surface-500 hover:text-surface-700 hover:bg-surface-100 lg:hidden"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              >
                {sidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </button>
            </div>

            <div className="flex items-center gap-3">
              {/* Notifications */}
              <div className="relative">
                <button
                  className="relative p-2 rounded-lg text-surface-500 hover:text-surface-700 hover:bg-surface-100"
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  aria-label="Notifications"
                  aria-expanded={notificationsOpen}
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                </button>
                {notificationsOpen && (
                  <div className="dropdown w-80">
                    <div className="px-4 py-3 border-b border-surface-200 flex items-center justify-between">
                      <h3 className="font-semibold text-surface-900">Notifications</h3>
                      <button className="text-sm text-primary-600 hover:text-primary-700">Mark all read</button>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      <div className="empty-state">
                        <Activity className="empty-state-icon" />
                        <p className="empty-state-title">No notifications</p>
                        <p className="empty-state-desc">You're all caught up!</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* User menu */}
              <div className="relative">
                <button
                  className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-100"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  aria-label="User menu"
                  aria-expanded={userMenuOpen}
                >
                  <div className="avatar avatar-sm">{getInitials(user.full_name || user.email)}</div>
                  <span className="hidden sm:block text-sm font-medium text-surface-700">
                    {user.full_name || user.email}
                  </span>
                  <ChevronRight className="w-4 h-4 text-surface-400" />
                </button>
                {userMenuOpen && (
                  <div className="dropdown w-48">
                    <div className="px-4 py-3 border-b border-surface-200">
                      <p className="font-medium text-surface-900">{user.full_name || user.email}</p>
                      <p className="text-xs text-surface-500">{user.email}</p>
                      <span className={cn('badge badge-xs mt-1', getRoleBadgeClass(user.role))}>
                        {user.role.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                      </span>
                    </div>
                    <NavLink
                      to="/profile"
                      className="dropdown-item"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <User className="w-4 h-4" />
                      Profile
                    </NavLink>
                    <NavLink
                      to="/settings"
                      className="dropdown-item"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </NavLink>
                    <div className="dropdown-divider" />
                    <button
                      className="dropdown-item text-red-600"
                      onClick={handleLogout}
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
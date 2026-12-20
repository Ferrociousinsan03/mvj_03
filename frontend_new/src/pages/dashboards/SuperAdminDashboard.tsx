import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { cn, formatRelativeTime, getRoleBadgeClass, formatNumber } from '../../lib/utils';
import { DashboardStats } from '../../types';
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
  Users,
  TrendingUp,
  AlertTriangle,
  Clock,
} from 'lucide-react';

const statCards = [
  { key: 'total_questions', label: 'Total Questions', icon: HelpCircle, color: 'text-blue-600', bg: 'bg-blue-100' },
  { key: 'total_exams', label: 'Total Exams', icon: FileText, color: 'text-green-600', bg: 'bg-green-100' },
  { key: 'total_papers', label: 'Total Papers', icon: ClipboardCheck, color: 'text-purple-600', bg: 'bg-purple-100' },
  { key: 'pending_approvals', label: 'Pending Approvals', icon: Package, color: 'text-amber-600', bg: 'bg-amber-100' },
  { key: 'active_distributions', label: 'Active Distributions', icon: ShieldCheck, color: 'text-indigo-600', bg: 'bg-indigo-100' },
  { key: 'open_investigations', label: 'Open Investigations', icon: Search, color: 'text-red-600', bg: 'bg-red-100' },
];

export function SuperAdminDashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const response = await api.get('/dashboard/stats');
      return response.data as DashboardStats;
    },
  });

  const { data: recentActivity } = useQuery({
    queryKey: ['recentActivity'],
    queryFn: async () => {
      const response = await api.get('/dashboard/recent-activity');
      return response.data;
    },
  });

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Super Admin Dashboard</h1>
          <p className="page-subtitle">System-wide overview and management</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={cn('badge', getRoleBadgeClass(user?.role || ''))}>
            {user?.role.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat) => (
          <div key={stat.key} className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">{stat.label}</p>
                <p className="stat-value">
                  {isLoading ? (
                    <div className="h-8 w-24 animate-pulse bg-surface-200 rounded" />
                  ) : (
                    formatNumber(stats?.[stat.key as keyof DashboardStats] || 0)
                  )}
                </p>
              </div>
              <div className={cn('p-3 rounded-xl', stat.bg)}>
                <stat.icon className={cn('w-6 h-6', stat.color)} />
              </div>
            </div>
          </div>
        ))}

        {/* Quick Actions */}
        <div className="col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-6 card p-6">
          <h3 className="text-lg font-semibold text-surface-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <button className="btn-outline h-24 flex flex-col items-center justify-center gap-2">
              <LayoutDashboard className="w-6 h-6" />
              <span className="text-sm font-medium">Create Exam</span>
            </button>
            <button className="btn-outline h-24 flex flex-col items-center justify-center gap-2">
              <HelpCircle className="w-6 h-6" />
              <span className="text-sm font-medium">Add Questions</span>
            </button>
            <button className="btn-outline h-24 flex flex-col items-center justify-center gap-2">
              <ClipboardCheck className="w-6 h-6" />
              <span className="text-sm font-medium">Generate Paper</span>
            </button>
            <button className="btn-outline h-24 flex flex-col items-center justify-center gap-2">
              <Package className="w-6 h-6" />
              <span className="text-sm font-medium">Review Approvals</span>
            </button>
            <button className="btn-outline h-24 flex flex-col items-center justify-center gap-2">
              <ShieldCheck className="w-6 h-6" />
              <span className="text-sm font-medium">Distribute</span>
            </button>
            <button className="btn-outline h-24 flex flex-col items-center justify-center gap-2">
              <Activity className="w-6 h-6" />
              <span className="text-sm font-medium">Audit Logs</span>
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity & System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="card">
          <div className="p-6 border-b border-surface-200">
            <h3 className="text-lg font-semibold text-surface-900">Recent Activity</h3>
          </div>
          <div className="divide-y divide-surface-200">
            {isLoading || !recentActivity?.length ? (
              <div className="p-6 text-center">
                <Activity className="w-10 h-10 text-surface-300 mx-auto mb-2" />
                <p className="text-surface-500">Loading recent activity...</p>
              </div>
            ) : recentActivity.slice(0, 5).map((activity: unknown, index: number) => (
              <div key={index} className="p-4 flex items-center gap-4 hover:bg-surface-50 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                  <Activity className="w-5 h-5 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-900 truncate">System activity</p>
                  <p className="text-xs text-surface-500">Just now</p>
                </div>
                <span className={cn('badge badge-xs', 'badge-info')}>System</span>
              </div>
            ))}
          </div>
        </div>

        {/* System Health */}
        <div className="card">
          <div className="p-6 border-b border-surface-200">
            <h3 className="text-lg font-semibold text-surface-900">System Health</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-surface-900">API Status</p>
                <p className="text-xs text-surface-500">Backend connectivity</p>
              </div>
              <span className={cn('badge badge-success')}>Healthy</span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-surface-900">Database</p>
                <p className="text-xs text-surface-500">Supabase connection</p>
              </div>
              <span className={cn('badge badge-success')}>Connected</span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-surface-900">Storage</p>
                <p className="text-xs text-surface-500">PDF storage usage</p>
              </div>
              <span className={cn('badge badge-warning')}>67% used</span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-surface-900">Active Users</p>
                <p className="text-xs text-surface-500">Currently logged in</p>
              </div>
              <span className={cn('badge badge-info')}>12 online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Pending Items Requiring Attention */}
      <div className="card">
        <div className="p-6 border-b border-surface-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-surface-900">Requires Attention</h3>
          <span className={cn('badge badge-warning')}>3 items</span>
        </div>
        <div className="divide-y divide-surface-200">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="font-medium text-surface-900">Paper pending approval</p>
                <p className="text-sm text-surface-500">Mathematics Final Exam - 2 trustees pending</p>
              </div>
            </div>
            <span className={cn('badge badge-warning')}>Pending</span>
          </div>
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="font-medium text-surface-900">Distribution expiring soon</p>
                <p className="text-sm text-surface-500">Physics Paper - Centre CTR-001 expires in 2h</p>
              </div>
            </div>
            <span className={cn('badge badge-danger')}>Urgent</span>
          </div>
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-surface-900">New investigation match</p>
                <p className="text-sm text-surface-500">Potential leak detected - Chemistry Paper</p>
              </div>
            </div>
            <span className={cn('badge badge-info')}>New</span>
          </div>
        </div>
      </div>
    </div>
  );
}
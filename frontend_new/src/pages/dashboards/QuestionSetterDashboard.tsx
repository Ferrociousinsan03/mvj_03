import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { cn, formatNumber, getRoleBadgeClass } from '../../lib/utils';
import { DashboardStats } from '../../types';
import {
  HelpCircle,
  FileText,
  ClipboardCheck,
  Package,
  ShieldCheck,
  Search,
  Users,
  TrendingUp,
  AlertTriangle,
  Clock,
  Plus,
  Edit,
  Eye,
  MoreHorizontal,
} from 'lucide-react';

const statCards = [
  { key: 'total_questions', label: 'My Questions', icon: HelpCircle, color: 'text-blue-600', bg: 'bg-blue-100' },
  { key: 'total_exams', label: 'Assigned Exams', icon: FileText, color: 'text-green-600', bg: 'bg-green-100' },
  { key: 'total_papers', label: 'Papers Set', icon: ClipboardCheck, color: 'text-purple-600', bg: 'bg-purple-100' },
  { key: 'pending_approvals', label: 'Under Review', icon: Package, color: 'text-amber-600', bg: 'bg-amber-100' },
];

export function QuestionSetterDashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const response = await api.get('/dashboard/stats');
      return response.data as DashboardStats;
    },
  });

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Question Setter Dashboard</h1>
          <p className="page-subtitle">Manage your question contributions and assignments</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={cn('badge', getRoleBadgeClass(user?.role || ''))}>
            {user?.role.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div key={stat.key} className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label">{stat.label}</p>
                <p className="stat-value">
                  {isLoading ? (
                    <div className="h-8 w-24 animate-pulse bg-surface-200 rounded" />
                  ) : (
                    formatNumber(stats?.[stat.key as keyof typeof stats] || 0)
                  )}
                </p>
              </div>
              <div className={cn('p-3 rounded-xl', stat.bg)}>
                <stat.icon className={cn('w-6 h-6', stat.color)} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="p-6 border-b border-surface-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-surface-900">My Questions</h3>
            <button className="btn-primary btn-sm">
              <Plus className="w-4 h-4" />
              Add Question
            </button>
          </div>
          <div className="p-6">
            <div className="empty-state">
              <HelpCircle className="empty-state-icon" />
              <p className="empty-state-title">No questions yet</p>
              <p className="empty-state-desc">Start contributing questions to the bank</p>
              <button className="btn-primary">
                <Plus className="w-4 h-4" />
                Create Question
              </button>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="p-6 border-b border-surface-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-surface-900">Assigned Exams</h3>
            <button className="btn-outline btn-sm">
              <Eye className="w-4 h-4" />
              View All
            </button>
          </div>
          <div className="p-6">
            <div className="empty-state">
              <FileText className="empty-state-icon" />
              <p className="empty-state-title">No assigned exams</p>
              <p className="empty-state-desc">You'll see exams assigned to you here</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
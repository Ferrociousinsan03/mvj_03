import { useAuth } from '../../context/AuthContext';
import { cn, getRoleBadgeClass } from '../../lib/utils';
import {
  Search,
  ClipboardList,
  AlertTriangle,
  Clock,
  Eye,
  FileText,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  Download,
} from 'lucide-react';

export function InvestigatorDashboard() {
  const { user } = useAuth();

  const investigations = [
    { id: '1', title: 'Chemistry Paper Leak', paper: 'Chemistry Final Exam', status: 'in_progress', priority: 'high', matches: 3, createdAt: '2024-01-15' },
    { id: '2', title: 'Physics Midterm Analysis', paper: 'Physics Midterm', status: 'open', priority: 'medium', matches: 1, createdAt: '2024-01-14' },
    { id: '3', title: 'Mathematics Final Investigation', paper: 'Mathematics Final Exam', status: 'resolved', priority: 'high', matches: 0, createdAt: '2024-01-13' },
  ];

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Investigator Dashboard</h1>
          <p className="page-subtitle">Investigate suspected paper leaks and analyze matches</p>
        </div>
        <span className={cn('badge', getRoleBadgeClass('investigator'))}>Investigator</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-label">Active Cases</p>
              <p className="stat-value">2</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-100">
              <Search className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-value">4</p>
              <p className="stat-label">Total Matches</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-100">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-value">1</p>
              <p className="stat-label">Confirmed Leaks</p>
            </div>
            <div className="p-3 rounded-xl bg-red-100">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-value">2</p>
              <p className="stat-label">Resolved</p>
            </div>
            <div className="p-3 rounded-xl bg-green-100">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="p-6 border-b border-surface-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-surface-900">My Investigations</h3>
            <button className="btn-primary btn-sm">
              <Search className="w-4 h-4" />
              New Investigation
            </button>
          </div>
          <div className="divide-y divide-surface-200">
            {investigations.map((inv) => (
              <div key={inv.id} className="p-4 hover:bg-surface-50">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-surface-900">{inv.title}</h4>
                      <span className={cn('badge badge-xs',
                        inv.status === 'open' ? 'badge-info' :
                        inv.status === 'in_progress' ? 'badge-warning' :
                        inv.status === 'resolved' ? 'badge-success' : 'badge-neutral'
                      )}>
                        {inv.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-sm text-surface-500 mb-1">{inv.paper}</p>
                    <div className="flex items-center gap-4 text-xs text-surface-500">
                      <span className={cn('badge badge-xs',
                        inv.priority === 'high' ? 'badge-danger' :
                        inv.priority === 'medium' ? 'badge-warning' : 'badge-info'
                      )}>{inv.priority}</span>
                      <span>{inv.matches} matches found</span>
                      <span>{inv.createdAt}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="btn-outline btn-sm">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="btn-outline btn-sm">
                      <FileText className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="p-6 border-b border-surface-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-surface-900">Recent Matches</h3>
          </div>
          <div className="divide-y divide-surface-200">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-surface-900">High similarity match</p>
                  <p className="text-sm text-surface-500">Chemistry Final Exam - Question 12</p>
                </div>
              </div>
              <span className={cn('badge badge-danger')}>95% similarity</span>
            </div>
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="font-medium text-surface-900">Partial content match</p>
                  <p className="text-sm text-surface-500">Physics Midterm - Question 5</p>
                </div>
              </div>
              <span className={cn('badge badge-warning')}>78% similarity</span>
            </div>
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-surface-900">False positive resolved</p>
                  <p className="text-sm text-surface-500">Mathematics Final - Question 3</p>
                </div>
              </div>
              <span className={cn('badge badge-success')}>Resolved</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-surface-900 mb-4">OCR Analysis</h3>
          <p className="text-surface-500 mb-4">
            Upload suspected leaked documents for automated OCR analysis and similarity matching.
          </p>
          <div className="border-2 border-dashed border-surface-300 rounded-xl p-8 text-center">
            <FileText className="w-12 h-12 text-surface-300 mx-auto mb-4" />
            <p className="text-surface-500 mb-4">Drag & drop or click to upload document</p>
            <p className="text-xs text-surface-400 mb-4">Supports: PDF, PNG, JPG (max 10MB)</p>
            <button className="btn-primary">
              <Search className="w-4 h-4" />
              Upload for Analysis
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useAuth } from '../../context/AuthContext';
import { cn, getRoleBadgeClass } from '../../lib/utils';
import {
  ClipboardCheck,
  Package,
  ShieldCheck,
  Search,
  Users,
  AlertTriangle,
  Clock,
  Eye,
  CheckCircle,
  XCircle,
  MessageSquare,
} from 'lucide-react';

export function TrusteeDashboard() {
  const { user } = useAuth();

  const pendingApprovals = [
    { id: '1', exam: 'Mathematics Final Exam', subject: 'Mathematics', version: 1, generatedAt: '2024-01-15', status: 'pending', trusteesApproved: 2, totalTrustees: 5 },
    { id: '2', exam: 'Physics Midterm', subject: 'Physics', version: 2, generatedAt: '2024-01-14', status: 'pending', trusteesApproved: 1, totalTrustees: 5 },
    { id: '3', exam: 'Chemistry Final', subject: 'Chemistry', version: 1, generatedAt: '2024-01-13', status: 'approved', trusteesApproved: 3, totalTrustees: 5 },
  ];

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Trustee Dashboard</h1>
          <p className="page-subtitle">Review and approve examination papers</p>
        </div>
        <span className={cn('badge', getRoleBadgeClass(user?.role || ''))}>
          {user?.role.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-label">Pending Review</p>
              <p className="stat-value">2</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-100">
              <Package className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-label">Approved This Month</p>
              <p className="stat-value">8</p>
            </div>
            <div className="p-3 rounded-xl bg-green-100">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-label">Rejected</p>
              <p className="stat-value">1</p>
            </div>
            <div className="p-3 rounded-xl bg-red-100">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="p-6 border-b border-surface-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-surface-900">Papers Requiring Your Review</h3>
        </div>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Subject</th>
                <th>Version</th>
                <th>Generated</th>
                <th>Quorum</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pendingApprovals.map((paper) => (
                <tr key={paper.id}>
                  <td className="font-medium">{paper.exam}</td>
                  <td>{paper.subject}</td>
                  <td>v{paper.version}</td>
                  <td>{paper.generatedAt}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-surface-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-600 rounded-full transition-all"
                          style={{ width: `${(paper.trusteesApproved / paper.totalTrustees) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-surface-500">{paper.trusteesApproved}/{paper.totalTrustees}</span>
                    </div>
                  </td>
                  <td>
                    <span className={cn('badge', paper.status === 'pending' ? 'badge-warning' : paper.status === 'approved' ? 'badge-success' : 'badge-danger')}>
                      {paper.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button className="btn-outline btn-sm">
                        <Eye className="w-4 h-4" />
                        Review
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
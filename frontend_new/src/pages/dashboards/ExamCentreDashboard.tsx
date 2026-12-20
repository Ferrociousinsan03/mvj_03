import { useAuth } from '../../context/AuthContext';
import { cn, getRoleBadgeClass } from '../../lib/utils';
import {
  ShieldCheck,
  Package,
  Download,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  Eye,
  Lock,
  Unlock,
} from 'lucide-react';

export function ExamCentreDashboard() {
  const { user } = useAuth();

  const assignedPapers = [
    { id: '1', exam: 'Mathematics Final Exam', subject: 'Mathematics', version: 1, assignedAt: '2024-01-15', status: 'downloaded', expiresAt: '2024-01-20' },
    { id: '2', exam: 'Physics Midterm', subject: 'Physics', version: 1, assignedAt: '2024-01-14', status: 'assigned', expiresAt: '2024-01-18' },
    { id: '3', exam: 'Chemistry Final', subject: 'Chemistry', version: 1, assignedAt: '2024-01-13', status: 'verified', expiresAt: '2024-01-22' },
  ];

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Exam Centre Dashboard</h1>
          <p className="page-subtitle">Manage assigned examination papers</p>
        </div>
        <span className={cn('badge', getRoleBadgeClass('exam_centre'))}>Examination Centre</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-label">Assigned Papers</p>
              <p className="stat-value">3</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-100">
              <ShieldCheck className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-label">Downloaded</p>
              <p className="stat-value">2</p>
            </div>
            <div className="p-3 rounded-xl bg-green-100">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-label">Pending Download</p>
              <p className="stat-value">1</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-100">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="p-6 border-b border-surface-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-surface-900">Assigned Papers</h3>
        </div>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Subject</th>
                <th>Version</th>
                <th>Assigned</th>
                <th>Expires</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {assignedPapers.map((paper) => (
                <tr key={paper.id}>
                  <td className="font-medium">{paper.exam}</td>
                  <td>{paper.subject}</td>
                  <td>v{paper.version}</td>
                  <td>{paper.assignedAt}</td>
                  <td>
                    <span className={cn(
                      paper.expiresAt < '2024-01-18' ? 'text-red-600' : 'text-surface-500'
                    )}>
                      {paper.expiresAt}
                    </span>
                  </td>
                  <td>
                    <span className={cn('badge',
                      paper.status === 'assigned' ? 'badge-info' :
                      paper.status === 'downloaded' ? 'badge-primary' :
                      paper.status === 'verified' ? 'badge-success' : 'badge-danger'
                    )}>
                      {paper.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      {paper.status === 'assigned' && (
                        <button className="btn-primary btn-sm flex items-center gap-1">
                          <Download className="w-4 h-4" />
                          Download
                        </button>
                      )}
                      {paper.status === 'downloaded' && (
                        <button className="btn-primary btn-sm flex items-center gap-1">
                          <Lock className="w-4 h-4" />
                          Verify
                        </button>
                      )}
                      {paper.status === 'verified' && (
                        <span className="badge badge-success">
                          <CheckCircle className="w-3 h-3" />
                          Verified
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-surface-900 mb-4">Offline Verification</h3>
          <p className="text-surface-500 mb-4">
            Verify examination papers offline using the authorization token and public key.
            Download the verification package for offline use.
          </p>
          <div className="flex gap-3">
            <button className="btn-primary flex items-center gap-2">
              <Unlock className="w-4 h-4" />
              Download Verification Package
            </button>
            <button className="btn-outline flex items-center gap-2">
              <FileText className="w-4 h-4" />
              View Verification Guide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
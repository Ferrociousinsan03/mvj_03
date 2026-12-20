import { useAuth } from '../../context/AuthContext';
import { cn, getRoleBadgeClass } from '../../lib/utils';
import {
  Users,
  Building2,
  FileText,
  ClipboardCheck,
  ShieldCheck,
  Package,
  Search,
  Activity,
  Plus,
  Settings,
  Eye,
  Edit,
  MoreHorizontal,
} from 'lucide-react';

export function InstitutionAdminDashboard() {
  const { user } = useAuth();

  const stats = [
    { label: 'Total Questions', value: '1,234', icon: HelpCircle, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Active Exams', value: '12', icon: FileText, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Papers Generated', value: '8', icon: ClipboardCheck, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Pending Approvals', value: '3', icon: Package, color: 'text-amber-600', bg: 'bg-amber-100' },
  ];

  const recentExams = [
    { id: '1', title: 'Mathematics Final Exam', subject: 'Mathematics', date: '2024-01-20', status: 'scheduled', papers: 1 },
    { id: '2', title: 'Physics Midterm', subject: 'Physics', date: '2024-01-15', status: 'approved', papers: 1 },
    { id: '3', title: 'Chemistry Final', subject: 'Chemistry', date: '2024-01-25', status: 'draft', papers: 0 },
  ];

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Institution Admin Dashboard</h1>
          <p className="page-subtitle">Manage your institution's examinations and papers</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={cn('badge', getRoleBadgeClass('institution_admin'))}>Institution Admin</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-label">Total Questions</p>
              <p className="stat-value">1,234</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-100">
              <HelpCircle className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-label">Active Exams</p>
              <p className="stat-value">12</p>
            </div>
            <div className="p-3 rounded-xl bg-green-100">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-label">Papers Generated</p>
              <p className="stat-value">8</p>
            </div>
            <div className="p-3 rounded-xl bg-purple-100">
              <ClipboardCheck className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="stat-label">Pending Approvals</p>
              <p className="stat-value">3</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-100">
              <Package className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="p-6 border-b border-surface-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-surface-900">Recent Exams</h3>
            <button className="btn-primary btn-sm">
              <Plus className="w-4 h-4" />
              Create Exam
            </button>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Papers</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentExams.map((exam) => (
                  <tr key={exam.id}>
                    <td className="font-medium">{exam.title}</td>
                    <td>{exam.subject}</td>
                    <td>{exam.date}</td>
                    <td>
                      <span className={cn('badge',
                        exam.status === 'scheduled' ? 'badge-info' :
                        exam.status === 'approved' ? 'badge-success' :
                        exam.status === 'draft' ? 'badge-neutral' : 'badge-danger'
                      )}>
                        {exam.status}
                      </span>
                    </td>
                    <td>{exam.papers}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button className="btn-outline btn-sm" title="View"><Eye className="w-4 h-4" /></button>
                        <button className="btn-outline btn-sm" title="Edit"><Edit className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="p-6 border-b border-surface-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-surface-900">Quick Actions</h3>
          </div>
          <div className="p-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <button className="btn-outline h-24 flex flex-col items-center justify-center gap-2">
              <Plus className="w-6 h-6" />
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
              <Settings className="w-6 h-6" />
              <span className="text-sm font-medium">Settings</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Need to import HelpCircle, FileText, ClipboardCheck, Package
import { HelpCircle, FileText, ClipboardCheck, Package, Plus, Settings, Eye, Edit } from 'lucide-react';
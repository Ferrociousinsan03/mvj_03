import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { cn, formatDate, formatFileSize, getStatusBadgeClass } from '../../lib/utils';
import {
  ShieldCheck,
  Package,
  Download,
  Eye,
  Search,
  Filter,
  Clock,
  AlertTriangle,
  CheckCircle,
  FileText,
  Loader2,
  Lock,
  Unlock,
  Shield,
} from 'lucide-react';

const distributionsData = [
  { id: '1', paper: 'Mathematics Final Exam v1', centre: 'CTR-001 - Central Exam Centre', assignedAt: '2024-01-15', status: 'downloaded', expiresAt: '2024-01-20', downloads: 1 },
  { id: '2', paper: 'Physics Midterm v1', centre: 'CTR-002 - North Regional Centre', assignedAt: '2024-01-14', status: 'assigned', expiresAt: '2024-01-18', downloads: 0 },
  { id: '3', paper: 'Chemistry Final v1', centre: 'CTR-003 - South Exam Hall', assignedAt: '2024-01-13', status: 'verified', expiresAt: '2024-01-22', downloads: 1 },
  { id: '4', paper: 'Biology Final v1', centre: 'CTR-001 - Central Exam Centre', assignedAt: '2024-01-12', status: 'downloaded', expiresAt: '2024-01-19', downloads: 2 },
];

export function DistributionPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Paper Distribution</h1>
          <p className="page-subtitle">Manage encrypted paper distribution to examination centres</p>
        </div>
        <button className="btn-primary" onClick={() => setShowAssignModal(true)}>
          <ShieldCheck className="w-4 h-4" />
          Assign Paper
        </button>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input type="text" placeholder="Search distributions..." value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input">
            <option value="">All Status</option>
            <option value="assigned">Assigned</option>
            <option value="downloaded">Downloaded</option>
            <option value="verified">Verified</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Paper</th>
                <th>Centre</th>
                <th>Assigned</th>
                <th>Expires</th>
                <th>Status</th>
                <th>Downloads</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {distributionsData.map((dist) => (
                <tr key={dist.id}>
                  <td className="font-medium">{dist.paper}</td>
                  <td>{dist.centre}</td>
                  <td>{dist.assignedAt}</td>
                  <td>
                    <span className={cn(dist.expiresAt < '2024-01-18' && 'text-red-600')}>
                      {dist.expiresAt}
                    </span>
                  </td>
                  <td>
                    <span className={cn('badge',
                      dist.status === 'assigned' ? 'badge-info' :
                      dist.status === 'downloaded' ? 'badge-primary' :
                      dist.status === 'verified' ? 'badge-success' : 'badge-danger'
                    )}>
                      {dist.status}
                    </span>
                  </td>
                  <td className="font-medium">{dist.downloads}</td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button className="btn-ghost btn-sm" title="View"><Eye className="w-4 h-4" /></button>
                      {dist.status === 'assigned' && (
                        <button className="btn-ghost btn-sm text-primary-600 hover:text-primary-700" title="Resend">
                          <Shield className="w-4 h-4" />
                        </button>
                      )}
                      {dist.status === 'downloaded' && (
                        <button className="btn-ghost btn-sm text-green-600 hover:text-green-700" title="Verify">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Modal */}
      {showAssignModal && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal-content max-w-xl" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Assign Paper to Centre</h2>
              <button className="modal-close" onClick={() => setShowAssignModal(false)}><XCircle className="w-5 h-5" /></button>
            </div>
            <div className="modal-body">
              <form className="space-y-4">
                <div>
                  <label className="label">Paper</label>
                  <select className="input"><option value="">Select Paper</option><option>Mathematics Final Exam v1</option><option>Physics Midterm v1</option><option>Chemistry Final v1</option></select>
                </div>
                <div>
                  <label className="label">Exam Centre</label>
                  <select className="input"><option value="">Select Centre</option><option>CTR-001 - Central Exam Centre</option><option>CTR-002 - North Regional Centre</option><option>CTR-003 - South Exam Hall</option></select>
                </div>
                <div>
                  <label className="label">Expires At</label>
                  <input type="datetime-local" className="input" />
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowAssignModal(false)}>Cancel</button>
              <button className="btn-primary">
                <ShieldCheck className="w-4 h-4" />
                Assign Paper
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
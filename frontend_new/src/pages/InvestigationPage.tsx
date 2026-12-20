import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { cn, formatDate, getStatusBadgeClass } from '../../lib/utils';
import { Investigation, PaginatedResponse } from '../../types';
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
  Plus,
  Upload,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

const investigationsData = [
  { id: '1', title: 'Chemistry Paper Leak', paper: 'Chemistry Final Exam', status: 'in_progress', priority: 'high', matches: 3, createdAt: '2024-01-15', assignedTo: 'John Doe' },
  { id: '2', title: 'Physics Midterm Analysis', paper: 'Physics Midterm', status: 'open', priority: 'medium', matches: 1, createdAt: '2024-01-14', assignedTo: 'Jane Smith' },
  { id: '3', title: 'Mathematics Final Investigation', paper: 'Mathematics Final Exam', status: 'resolved', priority: 'high', matches: 0, createdAt: '2024-01-13', assignedTo: 'John Doe' },
];

export function InvestigationPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedInv, setSelectedInv] = useState(null);
  const queryClient = useQueryClient();

  const { data: investigationsData, isLoading } = useQuery({
    queryKey: ['investigations', page, search, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ page: page.toString(), limit: '20', search, status: statusFilter });
      const response = await api.get(`/investigations?${params}`);
      return response.data as PaginatedResponse<Investigation>;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Investigation>) => api.post('/investigations', data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['investigations'] }); setShowCreateModal(false); },
  });

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Investigations</h1>
          <p className="page-subtitle">Manage leak investigations and analyze matches</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4" />
          New Investigation
        </button>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input type="text" placeholder="Search investigations..." value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input">
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Investigation</th>
                <th>Paper</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Matches</th>
                <th>Assigned To</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} className="text-center py-8"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary-600" /></td></tr>
              ) : investigationsData?.data.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-8 text-surface-500">No investigations found</td></tr>
              ) : (
                investigationsData.data.map((inv) => (
                  <tr key={inv.id}>
                    <td className="font-medium">{inv.title}</td>
                    <td>{inv.paper}</td>
                    <td><span className={cn('badge', getStatusBadgeClass(inv.status))}>{inv.status.replace('_', ' ')}</span></td>
                    <td><span className={cn('badge badge-xs', inv.priority === 'high' ? 'badge-danger' : inv.priority === 'medium' ? 'badge-warning' : 'badge-info')}>{inv.priority}</span></td>
                    <td className="font-medium">{inv.matches}</td>
                    <td>{inv.assignedTo}</td>
                    <td>{formatDate(inv.createdAt)}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button className="btn-ghost btn-sm" title="View"><Eye className="w-4 h-4" /></button>
                        <button className="btn-ghost btn-sm" title="Upload Evidence"><Upload className="w-4 h-4" /></button>
                        <button className="btn-ghost btn-sm" title="Analyze"><ShieldCheck className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {investigationsData && investigationsData.total_pages > 1 && (
          <div className="p-4 border-t border-surface-200 flex items-center justify-between">
            <p className="text-sm text-surface-500">Showing {((page - 1) * 20) + 1} to {Math.min(page * 20, investigationsData.total)} of {investigationsData.total}</p>
            <div className="flex items-center gap-2">
              <button className="btn-outline btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</button>
              <button className="btn-outline btn-sm" onClick={() => setPage(p => Math.min(investigationsData.total_pages, p + 1))} disabled={page === investigationsData.total_pages}>Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><h2 className="modal-title">New Investigation</h2><button className="modal-close" onClick={() => setShowCreateModal(false)}><XCircle className="w-5 h-5" /></button></div>
            <div className="modal-body">
              <form className="space-y-4">
                <div><label className="label">Title</label><input type="text" className="input" placeholder="e.g., Chemistry Paper Leak" required /></div>
                <div><label className="label">Related Paper</label><select className="input"><option value="">Select Paper</option><option>Mathematics Final Exam</option><option>Physics Midterm</option><option>Chemistry Final</option></select></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="label">Priority</label><select className="input"><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></div>
                  <div><label className="label">Assign To</label><select className="input"><option value="">Select Investigator</option><option>John Doe</option><option>Jane Smith</option></select></div>
                </div>
                <div><label className="label">Description</label><textarea className="input min-h-[80px]" placeholder="Describe the suspected leak..." /></div>
              </form>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
              <button className="btn-primary" disabled={createMutation.isPending}>{createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Investigation'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
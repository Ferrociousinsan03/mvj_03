import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { cn, formatDate, getStatusBadgeClass } from '@/lib/utils';
import { Paper, PaginatedResponse } from '@/types';
import {
  ClipboardCheck,
  Plus,
  Search,
  Eye,
  Edit,
  Delete,
  FileText,
  Download,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Loader2,
  Package,
  ShieldCheck,
  Clock,
  AlertCircle,
} from 'lucide-react';

const PAPER_STATUS_LABELS = {
  draft: 'Draft',
  pending_approval: 'Pending Approval',
  approved: 'Approved',
  rejected: 'Rejected',
  released: 'Released',
};

export function PaperManagementPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const queryClient = useQueryClient();

  const { data: papersData, isLoading } = useQuery({
    queryKey: ['papers', page, search, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ page: page.toString(), limit: '20', search, status: statusFilter });
      const response = await api.get(`/papers?${params}`);
      return response.data as PaginatedResponse<Paper>;
    },
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => api.post(`/papers/${id}/approve`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['papers'] }),
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => api.post(`/papers/${id}/reject`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['papers'] }),
  });

  const releaseMutation = useMutation({
    mutationFn: (id: string) => api.post(`/papers/${id}/release`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['papers'] }),
  });

  const downloadMutation = useMutation({
    mutationFn: (id: string) => api.get(`/papers/${id}/pdf`, { responseType: 'blob' }),
    onSuccess: (response) => {
      const blob = response.data as Blob;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `paper.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    },
  });

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Paper Management</h1>
          <p className="page-subtitle">Manage generated examination papers</p>
        </div>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input type="text" placeholder="Search papers..." value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input">
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="pending_approval">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="released">Released</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Paper</th>
                <th>Exam</th>
                <th>Version</th>
                <th>Total Marks</th>
                <th>Generated</th>
                <th>Status</th>
                <th>Approvals</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} className="text-center py-8"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary-600" /></td></tr>
              ) : !papersData?.data?.length ? (
                <tr><td colSpan={8} className="text-center py-8 text-surface-500">No papers found</td></tr>
              ) : (
                papersData.data.map((paper) => (
                  <tr key={paper.id}>
                    <td className="font-medium">{paper.title}</td>
                    <td>{paper.exam?.title || 'N/A'}</td>
                    <td>v{paper.version}</td>
                    <td>{paper.total_marks}</td>
                    <td>{formatDate(paper.generated_at)}</td>
                    <td><span className={cn('badge', getStatusBadgeClass(paper.status))}>{PAPER_STATUS_LABELS[paper.status as keyof typeof PAPER_STATUS_LABELS] || paper.status}</span></td>
                    <td>
                      {paper.approvals && (
                        <div className="flex items-center gap-1">
                          {paper.approvals.map((a) => (
                            <span key={a.id} className={cn('badge badge-xs',
                              a.status === 'approved' ? 'badge-success' :
                              a.status === 'rejected' ? 'badge-danger' : 'badge-warning'
                            )}>{a.status}</span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button className="btn-ghost btn-sm" title="View"><Eye className="w-4 h-4" /></button>
                        {paper.status === 'pending_approval' && (
                          <>
                            <button className="btn-ghost btn-sm text-green-600 hover:text-green-700" title="Approve" onClick={() => approveMutation.mutate(paper.id)} disabled={approveMutation.isPending}>
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button className="btn-ghost btn-sm text-red-600 hover:text-red-700" title="Reject" onClick={() => rejectMutation.mutate(paper.id)} disabled={rejectMutation.isPending}>
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {paper.status === 'approved' && (
                          <button className="btn-ghost btn-sm text-blue-600 hover:text-blue-700" title="Release" onClick={() => releaseMutation.mutate(paper.id)} disabled={releaseMutation.isPending}>
                            <AlertTriangle className="w-4 h-4" />
                          </button>
                        )}
                        <button className="btn-ghost btn-sm" title="Download PDF" onClick={() => downloadMutation.mutate(paper.id)} disabled={downloadMutation.isPending}>
                          {downloadMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {papersData && papersData.total_pages > 1 && (
          <div className="p-4 border-t border-surface-200 flex items-center justify-between">
            <p className="text-sm text-surface-500">Showing {((page - 1) * 20) + 1} to {Math.min(page * 20, papersData.total)} of {papersData.total} papers</p>
            <div className="flex items-center gap-2">
              <button className="btn-outline btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</button>
              <button className="btn-outline btn-sm" onClick={() => setPage(p => Math.min(papersData.total_pages, p + 1))} disabled={page === papersData.total_pages}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { cn, formatDate, getStatusBadgeClass, formatNumber } from '../../lib/utils';
import { Exam, PaginatedResponse } from '../../types';
import {
  FileText,
  Plus,
  Search,
  Eye,
  Edit,
  Delete,
  MoreHorizontal,
  Calendar,
  Clock,
  AlertTriangle,
  Loader2,
  CheckCircle,
  XCircle,
} from 'lucide-react';

const EXAM_STATUS_LABELS: Record<Exam['status'], string> = {
  draft: 'Draft',
  scheduled: 'Scheduled',
  paper_generated: 'Paper Generated',
  approved: 'Approved',
  released: 'Released',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export function ExamManagementPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const queryClient = useQueryClient();

  const { data: examsData, isLoading } = useQuery({
    queryKey: ['exams', page, search, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ page: page.toString(), limit: '20', search, status: statusFilter });
      const response = await api.get(`/exams?${params}`);
      return response.data as PaginatedResponse<Exam>;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Exam>) => api.post('/exams', data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['exams'] }); setShowCreateModal(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/exams/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['exams'] }),
  });

  const generatePaperMutation = useMutation({
    mutationFn: (id: string) => api.post(`/exams/${id}/generate-paper`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['exams'] }),
  });

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Exam Management</h1>
          <p className="page-subtitle">Create and manage examinations</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4" />
          Create Exam
        </button>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input type="text" placeholder="Search exams..." value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input">
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="paper_generated">Paper Generated</option>
            <option value="approved">Approved</option>
            <option value="released">Released</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Subject</th>
                <th>Date</th>
                <th>Duration</th>
                <th>Total Marks</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} className="text-center py-8"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary-600" /></td></tr>
              ) : examsData?.data.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-surface-500">No exams found</td></tr>
              ) : (
                examsData.data.map((exam) => (
                  <tr key={exam.id}>
                    <td className="font-medium">{exam.title}</td>
                    <td>{exam.subject?.name || 'N/A'}</td>
                    <td><Calendar className="w-4 h-4 inline mr-1" /> {formatDate(exam.exam_date)}</td>
                    <td><Clock className="w-4 h-4 inline mr-1" /> {exam.duration_minutes} min</td>
                    <td>{exam.total_marks}</td>
                    <td><span className={cn('badge', getStatusBadgeClass(exam.status))}>{EXAM_STATUS_LABELS[exam.status]}</span></td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button className="btn-ghost btn-sm" title="View"><Eye className="w-4 h-4" /></button>
                        <button className="btn-ghost btn-sm" title="Edit" disabled={exam.status !== 'draft'}><Edit className="w-4 h-4" /></button>
                        <button className="btn-ghost btn-sm" title="Generate Paper" onClick={() => generatePaperMutation.mutate(exam.id)} disabled={exam.status !== 'scheduled' || generatePaperMutation.isPending}>
                          {generatePaperMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                        </button>
                        <button className="btn-ghost btn-sm text-red-600 hover:text-red-700" title="Delete" onClick={() => deleteMutation.mutate(exam.id)} disabled={exam.status !== 'draft' || deleteMutation.isPending}>
                          {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {examsData && examsData.total_pages > 1 && (
          <div className="p-4 border-t border-surface-200 flex items-center justify-between">
            <p className="text-sm text-surface-500">Showing {((page - 1) * 20) + 1} to {Math.min(page * 20, examsData.total)} of {examsData.total} exams</p>
            <div className="flex items-center gap-2">
              <button className="btn-outline btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</button>
              <button className="btn-outline btn-sm" onClick={() => setPage(p => Math.min(examsData.total_pages, p + 1))} disabled={page === examsData.total_pages}>Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><h2 className="modal-title">Create New Exam</h2><button className="modal-close" onClick={() => setShowCreateModal(false)}><XCircle className="w-5 h-5" /></button></div>
            <div className="modal-body">
              <form className="space-y-4">
                <div><label className="label">Exam Title</label><input type="text" className="input" placeholder="e.g., Mathematics Final Exam" required /></div>
                <div><label className="label">Subject</label><select className="input"><option value="">Select Subject</option><option>Mathematics</option><option>Physics</option><option>Chemistry</option></select></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="label">Exam Date</label><input type="date" className="input" required /></div>
                  <div><label className="label">Duration (minutes)</label><input type="number" className="input" min="30" max="480" defaultValue={180} required /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="label">Total Marks</label><input type="number" className="input" min="1" defaultValue={100} required /></div>
                  <div><label className="label">Passing Marks</label><input type="number" className="input" min="1" defaultValue={40} required /></div>
                </div>
                <div><label className="label">Description</label><textarea className="input min-h-[80px]" placeholder="Exam description..." /></div>
              </form>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
              <button className="btn-primary" disabled={createMutation.isPending}>{createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Exam'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
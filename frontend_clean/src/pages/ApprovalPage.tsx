import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { cn, formatDate, getStatusBadgeClass } from '@/lib/utils';
import {
  Package,
  Search,
  Eye,
  CheckCircle,
  XCircle,
  MessageSquare,
  Loader2,
  AlertTriangle,
  Clock,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

interface ApprovalItem {
  id: string;
  paper: string;
  subject: string;
  generatedAt: string;
  status: string;
  myStatus: string;
  comments: string;
  decision?: 'approve' | 'reject';
}

const approvalsData: ApprovalItem[] = [
  { id: '1', paper: 'Mathematics Final Exam v1', subject: 'Mathematics', generatedAt: '2024-01-15', status: 'pending', myStatus: 'pending', comments: '' },
  { id: '2', paper: 'Physics Midterm v2', subject: 'Physics', generatedAt: '2024-01-14', status: 'pending', myStatus: 'approved', comments: 'Questions look good' },
  { id: '3', paper: 'Chemistry Final v1', subject: 'Chemistry', generatedAt: '2024-01-13', status: 'approved', myStatus: 'approved', comments: '' },
];

export function ApprovalPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<ApprovalItem | null>(null);

  const handleReview = (approval: typeof approvalsData[0], decision: 'approve' | 'reject') => {
    setSelectedApproval({ ...approval, decision });
    setShowModal(true);
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Paper Approvals</h1>
          <p className="page-subtitle">Review and approve examination papers</p>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex gap-2">
          {['all', 'pending', 'approved', 'rejected'].map((status) => (
            <button
              key={status}
              className={cn('btn-sm', statusFilter === status ? 'btn-primary' : 'btn-outline')}
              onClick={() => setStatusFilter(status)}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Paper</th>
                <th>Subject</th>
                <th>Generated</th>
                <th>Overall Status</th>
                <th>My Decision</th>
                <th>Quorum</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {approvalsData.map((approval) => (
                <tr key={approval.id}>
                  <td className="font-medium">{approval.paper}</td>
                  <td>{approval.subject}</td>
                  <td>{approval.generatedAt}</td>
                  <td><span className={cn('badge', getStatusBadgeClass(approval.status))}>{approval.status}</span></td>
                  <td>
                    <span className={cn('badge badge-xs',
                      approval.myStatus === 'pending' ? 'badge-warning' :
                      approval.myStatus === 'approved' ? 'badge-success' :
                      approval.myStatus === 'rejected' ? 'badge-danger' : 'badge-neutral'
                    )}>
                      {approval.myStatus}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-surface-200 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-600 rounded-full" style={{ width: '60%' }} />
                      </div>
                      <span className="text-sm text-surface-500">3/5</span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      {approval.myStatus === 'pending' && (
                        <>
                          <button className="btn-ghost btn-sm text-green-600 hover:text-green-700" title="Approve" onClick={() => handleReview(approval, 'approve')}>
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button className="btn-ghost btn-sm text-red-600 hover:text-red-700" title="Reject" onClick={() => handleReview(approval, 'reject')}>
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {approval.myStatus !== 'pending' && (
                        <span className={cn('badge badge-xs',
                          approval.myStatus === 'approved' ? 'badge-success' : 'badge-danger'
                        )}>
                          {approval.myStatus}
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

        {/* Review Modal */}
        {showModal && selectedApproval && (
          <div className="modal-overlay" onClick={() => { setShowModal(false); setSelectedApproval(null); }}>
            <div className="modal-content max-w-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Review Paper</h2>
                <button className="modal-close" onClick={() => { setShowModal(false); setSelectedApproval(null); }}><XCircle className="w-5 h-5" /></button>
              </div>
              <div className="modal-body">
                <div className="space-y-4">
                  <div>
                    <label className="label">Paper</label>
                    <p className="text-surface-900">{selectedApproval.paper}</p>
                  </div>
                  <div>
                    <label className="label">Subject</label>
                    <p className="text-surface-500">{selectedApproval.subject}</p>
                  </div>
                  <div>
                    <label className="label">Your Decision</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="decision" value="approve" className="w-4 h-4 text-primary-600" defaultChecked={selectedApproval.decision === 'approve'} onChange={() => setSelectedApproval({...selectedApproval!, decision: 'approve'})} />
                        <span className="text-green-600 font-medium">Approve</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="decision" value="reject" className="w-4 h-4 text-red-600" defaultChecked={selectedApproval.decision === 'reject'} onChange={() => setSelectedApproval({...selectedApproval!, decision: 'reject'})} />
                        <span className="text-red-600 font-medium">Reject</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="label">Comments (Optional)</label>
                    <textarea className="input min-h-[80px]" placeholder="Add comments for your decision..." defaultValue={selectedApproval.comments} onChange={(e) => setSelectedApproval({...selectedApproval!, comments: e.target.value})} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-secondary" onClick={() => { setShowModal(false); setSelectedApproval(null); }}>Cancel</button>
                <button className={cn('btn', selectedApproval.decision === 'approve' ? 'btn-primary' : 'btn-danger')} onClick={() => { setShowModal(false); setSelectedApproval(null); }}>
                  {selectedApproval.decision === 'approve' ? 'Approve' : 'Reject'}
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { cn, formatDateTime, getStatusBadgeClass } from '../../lib/utils';
import { AuditLog, PaginatedResponse } from '../../types';
import {
  Activity,
  Search,
  Filter,
  Eye,
  Download,
  Loader2,
  AlertTriangle,
  CheckCircle,
  XCircle,
  AlertCircle,
  MoreHorizontal,
  Calendar,
  User,
  Globe,
} from 'lucide-react';

const auditLogsData = [
  { id: '1', user: 'admin@examguard.test', action: 'CREATE', entity: 'Exam', entityId: '1', details: 'Created Mathematics Final Exam', ip: '192.168.1.100', createdAt: '2024-01-16 10:30:45' },
  { id: '2', user: 'setter@examguard.test', action: 'CREATE', entity: 'Question', entityId: '123', details: 'Added Calculus question', ip: '192.168.1.101', createdAt: '2024-01-16 10:25:12' },
  { id: '3', user: 'trustee1@examguard.test', action: 'APPROVE', entity: 'Paper', entityId: '1', details: 'Approved Mathematics Final Exam v1', ip: '192.168.1.102', createdAt: '2024-01-16 10:20:33' },
  { id: '4', user: 'institution@examguard.test', action: 'UPDATE', entity: 'Exam', entityId: '2', details: 'Rescheduled Physics Midterm', ip: '192.168.1.103', createdAt: '2024-01-16 10:15:21' },
  { id: '5', user: 'centre@examguard.test', action: 'DOWNLOAD', entity: 'Distribution', entityId: '3', details: 'Downloaded Chemistry Final v1', ip: '192.168.1.104', createdAt: '2024-01-16 10:10:05' },
];

export function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');

  const { data: logsData, isLoading } = useQuery({
    queryKey: ['auditLogs', page, search, actionFilter, entityFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ page: page.toString(), limit: '50', search, action: actionFilter, entity: entityFilter });
      const response = await api.get(`/audit-logs?${params}`);
      return response.data as PaginatedResponse<AuditLog>;
    },
  });

  const getActionBadge = (action: string) => {
    const badges: Record<string, string> = {
      CREATE: 'badge-success',
      UPDATE: 'badge-primary',
      DELETE: 'badge-danger',
      APPROVE: 'badge-success',
      REJECT: 'badge-danger',
      DOWNLOAD: 'badge-info',
      UPLOAD: 'badge-warning',
      VERIFY: 'badge-success',
      LOGIN: 'badge-info',
      LOGOUT: 'badge-neutral',
    };
    return badges[action] || 'badge-neutral';
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Audit Logs</h1>
          <p className="page-subtitle">Track all system activities and changes</p>
        </div>
        <button className="btn-outline">
          <Download className="w-4 h-4" />
          Export Logs
        </button>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input type="text" placeholder="Search logs..." value={search} onChange={(e) => setSearch(e.target.value)} className="input pl-10" />
          </div>
          <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} className="input">
            <option value="">All Actions</option>
            <option value="CREATE">Create</option>
            <option value="UPDATE">Update</option>
            <option value="DELETE">Delete</option>
            <option value="APPROVE">Approve</option>
            <option value="REJECT">Reject</option>
            <option value="DOWNLOAD">Download</option>
            <option value="VERIFY">Verify</option>
          </select>
          <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)} className="input">
            <option value="">All Entities</option>
            <option value="Exam">Exam</option>
            <option value="Question">Question</option>
            <option value="Paper">Paper</option>
            <option value="Distribution">Distribution</option>
            <option value="User">User</option>
          </select>
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Time</th>
                <th>User</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Details</th>
                <th>IP Address</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} className="text-center py-8"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary-600" /></td></tr>
              ) : logsData?.data.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-surface-500">No audit logs found</td></tr>
              ) : (
                logsData.data.map((log) => (
                  <tr key={log.id}>
                    <td className="font-mono text-sm">
                      <Calendar className="w-4 h-4 inline mr-1 text-surface-400" />
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-surface-400" />
                        <span className="font-medium">{log.user}</span>
                      </div>
                    </td>
                    <td><span className={cn('badge', getActionBadge(log.action))}>{log.action}</span></td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-surface-400" />
                        <span className="font-medium text-surface-900">{log.entity}</span>
                        <span className="text-surface-400 font-mono text-sm">#{log.entityId}</span>
                      </div>
                    </td>
                    <td className="text-surface-600 max-w-xs truncate">{log.details}</td>
                    <td className="font-mono text-sm text-surface-500">{log.ip}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-surface-200 flex items-center justify-between">
          <p className="text-sm text-surface-500">Showing 1 to 50 of 1,234 logs</p>
          <div className="flex items-center gap-2">
            <button className="btn-outline btn-sm" disabled>Previous</button>
            <button className="btn-outline btn-sm">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
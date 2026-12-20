import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { cn, formatDate, getStatusBadgeClass, getRoleBadgeClass, formatNumber } from '../../lib/utils';
import { Question, PaginatedResponse } from '../../types';
import {
  HelpCircle,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Delete,
  MoreHorizontal,
  Download,
  Upload,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Loader2,
} from 'lucide-react';

const QUESTION_TYPE_LABELS: Record<Question['type'], string> = {
  mcq: 'Multiple Choice',
  descriptive: 'Descriptive',
  true_false: 'True/False',
  fill_blank: 'Fill in the Blank',
};

const DIFFICULTY_LABELS: Record<Question['difficulty'], string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

export function QuestionBankPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const queryClient = useQueryClient();

  const { data: questionsData, isLoading } = useQuery({
    queryKey: ['questions', page, search, subjectFilter, difficultyFilter, typeFilter],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        search,
        subject: subjectFilter,
        difficulty: difficultyFilter,
        type: typeFilter,
      });
      const response = await api.get(`/questions?${params}`);
      return response.data as PaginatedResponse<Question>;
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Question>) => api.post('/questions', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      setShowCreateModal(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/questions/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['questions'] }),
  });

  const columns = [
    { key: 'content', header: 'Question', render: (q: Question) => (
      <div>
        <p className="font-medium text-surface-900 line-clamp-2">{q.content}</p>
        <p className="text-xs text-surface-500 mt-1">{q.subject?.name} > {q.topic?.name}</p>
      </div>
    )},
    { key: 'type', header: 'Type', render: (q: Question) => (
      <span className={cn('badge badge-xs', getStatusBadgeClass(q.type))}>
        {QUESTION_TYPE_LABELS[q.type]}
      </span>
    )},
    { key: 'difficulty', header: 'Difficulty', render: (q: Question) => (
      <span className={cn('badge badge-xs', getStatusBadgeClass(q.difficulty))}>
        {DIFFICULTY_LABELS[q.difficulty]}
      </span>
    )},
    { key: 'marks', header: 'Marks', render: (q: Question) => <span className="font-medium">{q.marks}</span> },
    { key: 'status', header: 'Status', render: (q: Question) => (
      <span className={cn('badge badge-xs', getStatusBadgeClass(q.status))}>{q.status}</span>
    )},
    { key: 'version', header: 'Version', render: (q: Question) => <span className="text-surface-500">v{q.version}</span> },
    { key: 'actions', header: '', render: (q: Question) => (
      <div className="flex items-center gap-1">
        <button className="btn-ghost btn-sm" title="View"><Eye className="w-4 h-4" /></button>
        <button className="btn-ghost btn-sm" title="Edit"><Edit className="w-4 h-4" /></button>
        <button className="btn-ghost btn-sm text-red-600 hover:text-red-700" title="Delete" onClick={() => deleteMutation.mutate(q.id)}>
          <Delete className="w-4 h-4" />
        </button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Question Bank</h1>
          <p className="page-subtitle">Manage and organize examination questions</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4" />
          Add Question
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input
              type="text"
              placeholder="Search questions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="input">
            <option value="">All Subjects</option>
            <option value="math">Mathematics</option>
            <option value="physics">Physics</option>
            <option value="chemistry">Chemistry</option>
          </select>
          <select value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)} className="input">
            <option value="">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input">
            <option value="">All Types</option>
            <option value="mcq">MCQ</option>
            <option value="descriptive">Descriptive</option>
            <option value="true_false">True/False</option>
            <option value="fill_blank">Fill in Blank</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Question</th>
                <th>Type</th>
                <th>Difficulty</th>
                <th>Marks</th>
                <th>Status</th>
                <th>Version</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} className="text-center py-8"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary-600" /></td></tr>
              ) : questionsData?.data.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-surface-500">No questions found</td></tr>
              ) : (
                questionsData.data.map((question) => (
                  <tr key={question.id}>
                    <td>
                      <div className="max-w-xs">
                        <p className="font-medium text-surface-900 line-clamp-2">{question.content}</p>
                        <p className="text-xs text-surface-500 mt-1">{question.subject?.name} > {question.topic?.name}</p>
                      </div>
                    </td>
                    <td><span className={cn('badge badge-xs', getStatusBadgeClass(question.type))}>{QUESTION_TYPE_LABELS[question.type]}</span></td>
                    <td><span className={cn('badge badge-xs', getStatusBadgeClass(question.difficulty))}>{DIFFICULTY_LABELS[question.difficulty]}</span></td>
                    <td className="font-medium">{question.marks}</td>
                    <td><span className={cn('badge badge-xs', getStatusBadgeClass(question.status))}>{question.status}</span></td>
                    <td className="text-surface-500">v{question.version}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button className="btn-ghost btn-sm" title="View"><Eye className="w-4 h-4" /></button>
                        <button className="btn-ghost btn-sm" title="Edit"><Edit className="w-4 h-4" /></button>
                        <button className="btn-ghost btn-sm text-red-600 hover:text-red-700" title="Delete" onClick={() => deleteMutation.mutate(question.id)} disabled={deleteMutation.isPending}>
                          {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Delete className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {questionsData && questionsData.total_pages > 1 && (
          <div className="p-4 border-t border-surface-200 flex items-center justify-between">
            <p className="text-sm text-surface-500">
              Showing {((page - 1) * 20) + 1} to {Math.min(page * 20, questionsData.total)} of {questionsData.total} questions
            </p>
            <div className="flex items-center gap-2">
              <button className="btn-outline btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</button>
              <button className="btn-outline btn-sm" onClick={() => setPage(p => Math.min(questionsData.total_pages, p + 1))} disabled={page === questionsData.total_pages}>Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Create New Question</h2>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}><XCircle className="w-5 h-5" /></button>
            </div>
            <div className="modal-body">
              <form className="space-y-4">
                <div>
                  <label className="label">Subject</label>
                  <select className="input"><option value="">Select Subject</option><option>Mathematics</option><option>Physics</option><option>Chemistry</option></select>
                </div>
                <div>
                  <label className="label">Topic</label>
                  <select className="input"><option value="">Select Topic</option></select>
                </div>
                <div>
                  <label className="label">Question Type</label>
                  <select className="input">
                    <option value="mcq">Multiple Choice</option>
                    <option value="descriptive">Descriptive</option>
                    <option value="true_false">True/False</option>
                    <option value="fill_blank">Fill in Blank</option>
                  </select>
                </div>
                <div>
                  <label className="label">Difficulty</label>
                  <select className="input">
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="label">Marks</label>
                  <input type="number" className="input" min="1" max="10" defaultValue={1} />
                </div>
                <div>
                  <label className="label">Question Content</label>
                  <textarea className="input min-h-[120px]" placeholder="Enter question text..." required />
                </div>
                <div>
                  <label className="label">Correct Answer</label>
                  <textarea className="input min-h-[80px]" placeholder="Enter correct answer..." required />
                </div>
                <div>
                  <label className="label">Explanation (Optional)</label>
                  <textarea className="input min-h-[60px]" placeholder="Explanation for the answer..." />
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
              <button className="btn-primary" disabled={createMutation.isPending}>
                {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Question'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
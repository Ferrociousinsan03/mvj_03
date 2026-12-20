export type UserRole = 'super_admin' | 'institution_admin' | 'question_setter' | 'trustee' | 'exam_centre' | 'investigator';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  centre_code?: string;
  created_at: string;
  updated_at: string;
}

export interface Session {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: User;
}

export interface Institution {
  id: string;
  name: string;
  code: string;
  address?: string;
  contact_email?: string;
  contact_phone?: string;
  created_at: string;
  updated_at: string;
}

export interface ExamCentre {
  id: string;
  institution_id: string;
  code: string;
  name: string;
  address: string;
  contact_person?: string;
  contact_phone?: string;
  capacity: number;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Topic {
  id: string;
  subject_id: string;
  code: string;
  name: string;
  description?: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface Question {
  id: string;
  subject_id: string;
  topic_id: string;
  setter_id: string;
  type: 'mcq' | 'descriptive' | 'true_false' | 'fill_blank';
  difficulty: 'easy' | 'medium' | 'hard';
  marks: number;
  content: string;
  options?: string[];
  correct_answer: string;
  explanation?: string;
  tags?: string[];
  content_hash: string;
  version: number;
  status: 'draft' | 'review' | 'approved' | 'archived';
  created_at: string;
  updated_at: string;
  subject?: Subject;
  topic?: Topic;
  setter?: User;
}

export interface QuestionHistory {
  id: string;
  question_id: string;
  version: number;
  content: string;
  options?: string[];
  correct_answer: string;
  explanation?: string;
  changed_by: string;
  change_reason?: string;
  created_at: string;
}

export interface Exam {
  id: string;
  institution_id: string;
  subject_id: string;
  title: string;
  description?: string;
  exam_date: string;
  duration_minutes: number;
  total_marks: number;
  passing_marks: number;
  status: 'draft' | 'scheduled' | 'paper_generated' | 'approved' | 'released' | 'completed' | 'cancelled';
  created_by: string;
  created_at: string;
  updated_at: string;
  institution?: Institution;
  subject?: Subject;
}

export interface Paper {
  id: string;
  exam_id: string;
  version: number;
  title: string;
  questions: PaperQuestion[];
  total_marks: number;
  generated_by: string;
  generated_at: string;
  status: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'released';
  pdf_url?: string;
  pdf_hash?: string;
  created_at: string;
  updated_at: string;
  exam?: Exam;
  approvals?: PaperApproval[];
}

export interface PaperQuestion {
  question_id: string;
  order_index: number;
  marks: number;
  question?: Question;
}

export interface PaperApproval {
  id: string;
  paper_id: string;
  trustee_id: string;
  status: 'pending' | 'approved' | 'rejected';
  comments?: string;
  reviewed_at?: string;
  created_at: string;
  trustee?: User;
}

export interface PaperDistribution {
  id: string;
  paper_id: string;
  exam_centre_id: string;
  encrypted_pdf_url: string;
  encryption_key_encrypted: string;
  assigned_by: string;
  assigned_at: string;
  downloaded_at?: string;
  download_count: number;
  status: 'assigned' | 'downloaded' | 'verified' | 'expired';
  exam_centre?: ExamCentre;
}

export interface AuthorizationToken {
  id: string;
  paper_distribution_id: string;
  token: string;
  public_key_fingerprint: string;
  expires_at: string;
  created_at: string;
  used_at?: string;
}

export interface VerificationRecord {
  id: string;
  paper_distribution_id: string;
  verified_by: string;
  pdf_hash: string;
  is_valid: boolean;
  verification_method: 'online' | 'offline';
  verified_at: string;
  details?: Record<string, unknown>;
}

export interface Investigation {
  id: string;
  title: string;
  description?: string;
  paper_id?: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigned_to?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  closed_at?: string;
  paper?: Paper;
  matches?: InvestigationMatch[];
}

export interface InvestigationMatch {
  id: string;
  investigation_id: string;
  source_type: 'question' | 'paper' | 'text' | 'image';
  source_id?: string;
  matched_content: string;
  similarity_score: number;
  match_details?: Record<string, unknown>;
  status: 'potential' | 'confirmed' | 'false_positive';
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  details?: string;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
  user?: User;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'approval_required' | 'paper_released' | 'distribution_assigned' | 'investigation_match';
  title: string;
  message: string;
  entity_type?: string;
  entity_id?: string;
  is_read: boolean;
  read_at?: string;
  created_at: string;
}

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface DashboardStats {
  total_questions: number;
  total_exams: number;
  total_papers: number;
  pending_approvals: number;
  active_distributions: number;
  open_investigations: number;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Administrator',
  institution_admin: 'Institution Administrator',
  question_setter: 'Question Setter',
  trustee: 'Trustee',
  exam_centre: 'Examination Centre',
  investigator: 'Investigator',
};

export const ROLE_COLORS: Record<UserRole, string> = {
  super_admin: 'badge-danger',
  institution_admin: 'badge-primary',
  question_setter: 'badge-info',
  trustee: 'badge-warning',
  exam_centre: 'badge-success',
  investigator: 'badge-info',
};

export const PAPER_STATUS_LABELS: Record<Paper['status'], string> = {
  draft: 'Draft',
  pending_approval: 'Pending Approval',
  approved: 'Approved',
  rejected: 'Rejected',
  released: 'Released',
};

export const EXAM_STATUS_LABELS: Record<Exam['status'], string> = {
  draft: 'Draft',
  scheduled: 'Scheduled',
  paper_generated: 'Paper Generated',
  approved: 'Approved',
  released: 'Released',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const DIFFICULTY_LABELS: Record<Question['difficulty'], string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

export const QUESTION_TYPE_LABELS: Record<Question['type'], string> = {
  mcq: 'Multiple Choice',
  descriptive: 'Descriptive',
  true_false: 'True/False',
  fill_blank: 'Fill in the Blank',
};
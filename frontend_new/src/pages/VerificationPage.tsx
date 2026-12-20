import { useState } from 'react';
import { cn } from '../../lib/utils';
import {
  ShieldCheck,
  FileText,
  Search,
  Eye,
  Download,
  Upload,
  Lock,
  Unlock,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Hash,
  Key,
  Verify,
} from 'lucide-react';

export function VerificationPage() {
  const [activeTab, setActiveTab] = useState<'online' | 'offline' | 'records'>('online');
  const [showOfflineModal, setShowOfflineModal] = useState(false);

  const verificationRecords = [
    { id: '1', paper: 'Mathematics Final Exam v1', centre: 'CTR-001', verifiedAt: '2024-01-16 10:30', method: 'online', valid: true, hash: 'a1b2c3d4...' },
    { id: '2', paper: 'Physics Midterm v1', centre: 'CTR-002', verifiedAt: '2024-01-15 14:20', method: 'offline', valid: true, hash: 'e5f6g7h8...' },
    { id: '3', paper: 'Chemistry Final v1', centre: 'CTR-003', verifiedAt: '2024-01-14 09:15', method: 'online', valid: false, hash: 'i9j0k1l2...' },
  ];

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Paper Verification</h1>
          <p className="page-subtitle">Verify paper integrity online or offline</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'online'}
          onClick={() => setActiveTab('online')}
          className={cn('tab', activeTab === 'online' && 'tab-active')}
        >
          <ShieldCheck className="w-4 h-4" />
          Online Verification
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'offline'}
          onClick={() => setActiveTab('offline')}
          className={cn('tab', activeTab === 'offline' && 'tab-active')}
        >
          <Lock className="w-4 h-4" />
          Offline Verification
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'records'}
          onClick={() => setActiveTab('records')}
          className={cn('tab', activeTab === 'records' && 'tab-active')}
        >
          <FileText className="w-4 h-4" />
          Verification Records
        </button>
      </div>

      {/* Online Verification */}
      {activeTab === 'online' && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-surface-900 mb-4">Verify Paper Online</h3>
          <p className="text-surface-500 mb-6">
            Upload a paper PDF to verify its integrity against the stored hash.
          </p>
          <div className="border-2 border-dashed border-surface-300 rounded-xl p-8 text-center">
            <ShieldCheck className="w-12 h-12 text-surface-300 mx-auto mb-4" />
            <p className="text-surface-500 mb-4">Drag & drop or click to upload paper PDF</p>
            <p className="text-xs text-surface-400 mb-4">Max file size: 10MB</p>
            <button className="btn-primary">
              <Upload className="w-4 h-4" />
              Upload & Verify
            </button>
          </div>
          <div className="mt-6 p-4 bg-surface-50 rounded-lg">
            <h4 className="font-medium text-surface-900 mb-2">Verification Result</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-green-600 font-medium">Valid</span>
              </div>
              <div className="flex items-center gap-2">
                <Hash className="w-5 h-5 text-primary-600" />
                <span>SHA-256: a1b2c3d4e5f6...</span>
              </div>
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-blue-600" />
                <span>RSA Signature: Valid</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-surface-500" />
                <span>Verified: 2024-01-16 10:30</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Offline Verification */}
      {activeTab === 'offline' && (
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-surface-900 mb-4">Offline Verification Package</h3>
            <p className="text-surface-500 mb-4">
              Download a complete offline verification package containing the public key, verification script, and authorized paper hashes.
            </p>
            <div className="flex gap-3">
              <button className="btn-primary flex items-center gap-2">
                <Download className="w-4 h-4" />
                Download Offline Package
              </button>
              <button className="btn-outline flex items-center gap-2">
                <FileText className="w-4 h-4" />
                View Documentation
              </button>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-semibold text-surface-900 mb-4">Manual Offline Verification</h3>
            <p className="text-surface-500 mb-4">
              Verify a paper without internet using the downloaded package.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border border-surface-200 rounded-lg">
                <h4 className="font-medium text-surface-900 mb-2 flex items-center gap-2">
                  <Key className="w-5 h-5 text-primary-600" />
                  1. Verify RSA Signature
                </h4>
                <p className="text-sm text-surface-500 mb-2">Use the public key to verify the paper's digital signature.</p>
                <button className="btn-outline btn-sm flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Run Check
                </button>
              </div>
              <div className="p-4 border border-surface-200 rounded-lg">
                <h4 className="font-medium text-surface-900 mb-2 flex items-center gap-2">
                  <Hash className="w-5 h-5 text-blue-600" />
                  2. Verify SHA-256 Hash
                </h4>
                <p className="text-sm text-surface-500 mb-2">Compare computed hash with authorized hash.</p>
                <button className="btn-outline btn-sm flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Run Check
                </button>
              </div>
              <div className="p-4 border border-surface-200 rounded-lg">
                <h4 className="font-medium text-surface-900 mb-2 flex items-center gap-2">
                  <Verify className="w-5 h-5 text-green-600" />
                  3. Verify Authorization Token
                </h4>
                <p className="text-sm text-surface-500 mb-2">Check token validity and expiry.</p>
                <button className="btn-outline btn-sm flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Run Check
                </button>
              </div>
              <div className="p-4 border border-surface-200 rounded-lg">
                <h4 className="font-medium text-surface-900 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  4. Check Expiry
                </h4>
                <p className="text-sm text-surface-500 mb-2">Verify the authorization token hasn't expired.</p>
                <button className="btn-outline btn-sm flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Run Check
                </button>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-semibold text-surface-900 mb-4">Verification Result</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className={cn('p-4 rounded-lg', 'bg-green-50')}>
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-800">Signature Valid</span>
                </div>
                <p className="text-sm text-green-700">RSA-2048 verified</p>
              </div>
              <div className={cn('p-4 rounded-lg', 'bg-green-50')}>
                <div className="flex items-center gap-1 mb-1">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-800">Hash Match</span>
                </div>
                <p className="text-sm text-green-700">SHA-256 matches</p>
              </div>
              <div className={cn('p-4 rounded-lg', 'bg-green-50')}>
                <div className="flex items-center gap-1 mb-1">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-800">Token Valid</span>
                </div>
                <p className="text-sm text-green-700">Not expired</p>
              </div>
              <div className={cn('p-4 rounded-lg', 'bg-green-50')}>
                <div className="flex items-center gap-1 mb-1">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-800">Not Expired</span>
                </div>
                <p className="text-sm text-green-700">Expires 2024-01-20</p>
              </div>
            </div>
            <div className="mt-4 p-4 bg-green-50 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <span className="font-medium text-green-800">All checks passed — Paper is authentic</span>
            </div>
          </div>
        </div>
      )}

      {/* Verification Records */}
      {activeTab === 'records' && (
        <div className="card">
          <div className="p-6 border-b border-surface-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-surface-900">Verification History</h3>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Paper</th>
                  <th>Centre</th>
                  <th>Verified At</th>
                  <th>Method</th>
                  <th>Result</th>
                  <th>Hash</th>
                </tr>
              </thead>
              <tbody>
                {verificationRecords.map((record) => (
                  <tr key={record.id}>
                    <td className="font-medium">{record.paper}</td>
                    <td>{record.centre}</td>
                    <td>{record.verifiedAt}</td>
                    <td>
                      <span className={cn('badge badge-xs', record.method === 'online' ? 'badge-primary' : 'badge-secondary')}>
                        {record.method}
                      </span>
                    </td>
                    <td>
                      <span className={cn('badge badge-xs', record.valid ? 'badge-success' : 'badge-danger')}>
                        {record.valid ? 'Valid' : 'Invalid'}
                      </span>
                    </td>
                    <td className="font-mono text-xs text-surface-500">{record.hash}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
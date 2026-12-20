import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { cn, getRoleBadgeClass } from '@/lib/utils';
import {
  User,
  Mail,
  Shield,
  Loader2,
  Camera,
  Globe,
} from 'lucide-react';

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');
  const [loading, setLoading] = useState(false);

  const [profileData, setProfileData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: '',
    address: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notificationPrefs, setNotificationPrefs] = useState({
    email: true,
    push: true,
    approvals: true,
    distributions: true,
    investigations: true,
    system: true,
  });

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    updateUser(profileData);
    setLoading(false);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setLoading(false);
  };

  const tabs: { id: 'profile' | 'security' | 'notifications'; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Mail },
  ];

  return (
    <div className="space-y-6 animate-in">
      <div className="page-header">
        <h1 className="page-title">Profile Settings</h1>
        <p className="page-subtitle">Manage your account settings and preferences</p>
      </div>

      <div className="tabs mb-6" role="tablist">
        {tabs.map((tab: { id: 'profile' | 'security' | 'notifications'; label: string; icon: React.ComponentType<{ className?: string }> }) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn('tab flex items-center gap-2', activeTab === tab.id && 'tab-active')}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <div className="card">
          <form onSubmit={handleProfileSubmit} className="p-6 space-y-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="avatar avatar-lg bg-primary-100 text-primary-700">
                  {user?.full_name ? profileData.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase() : user?.email[0].toUpperCase()}
                </div>
                <label className="absolute bottom-0 right-0 p-1 bg-primary-600 text-white rounded-full hover:bg-primary-700 cursor-pointer">
                  <Camera className="w-4 h-4" />
                  <input type="file" className="sr-only" accept="image/*" />
                </label>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-surface-900">{user?.full_name || 'User'}</h3>
                <p className="text-surface-500">{user?.email}</p>
                <span className={cn('badge badge-xs mt-1', getRoleBadgeClass(user?.role || ''))}>
                  {user?.role?.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">Full Name</label>
                <input
                  type="text"
                  className="input"
                  value={profileData.full_name}
                  onChange={(e) => setProfileData({...profileData, full_name: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  className="input"
                  value={profileData.email}
                  onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="label">Phone Number</label>
                <input
                  type="tel"
                  className="input"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                  placeholder="+91 98765 43210"
                />
              </div>
              <div>
                <label className="label">Role</label>
                <input type="text" className="input" value={user?.role?.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())} readOnly />
              </div>
              <div className="md:col-span-2">
                <label className="label">Address</label>
                <textarea className="input min-h-[80px]" value={profileData.address} onChange={(e) => setProfileData({...profileData, address: e.target.value})} placeholder="Enter your address..." />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-surface-200">
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="card">
          <div className="p-6 space-y-8">
            <div>
              <h3 className="text-lg font-semibold text-surface-900 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary-600" />
                Change Password
              </h3>
              <p className="text-surface-500 mb-4">Update your account password</p>
              <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
                <div>
                  <label className="label">Current Password</label>
                  <input type="password" className="input" value={passwordData.currentPassword} onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})} required />
                </div>
                <div>
                  <label className="label">New Password</label>
                  <input type="password" className="input" value={passwordData.newPassword} onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})} minLength={8} required />
                </div>
                <div>
                  <label className="label">Confirm New Password</label>
                  <input type="password" className="input" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})} required />
                </div>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Password'}
                </button>
              </form>
            </div>

            <div className="pt-8 border-t border-surface-200">
              <h3 className="text-lg font-semibold text-surface-900 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary-600" />
                Two-Factor Authentication
              </h3>
              <p className="text-surface-500 mb-4">Add an extra layer of security to your account</p>
              <div className="flex items-center justify-between p-4 bg-surface-50 rounded-lg">
                <div>
                  <p className="font-medium text-surface-900">Authenticator App</p>
                  <p className="text-sm text-surface-500">Use Google Authenticator, Authy, or similar</p>
                </div>
                <button className="btn-outline">Enable 2FA</button>
              </div>
            </div>

            <div className="pt-8 border-t border-surface-200">
              <h3 className="text-lg font-semibold text-surface-900 mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary-600" />
                Active Sessions
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-surface-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                      <Globe className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-surface-900">Current Session</p>
                      <p className="text-sm text-surface-500">Chrome on Windows • Active now</p>
                    </div>
                  </div>
                  <span className="badge badge-success">Current</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-surface-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-surface-200 flex items-center justify-center">
                      <Globe className="w-5 h-5 text-surface-400" />
                    </div>
                    <div>
                      <p className="font-medium text-surface-900">Mobile Device</p>
                      <p className="text-sm text-surface-500">iPhone • 2 hours ago</p>
                    </div>
                  </div>
                  <button className="btn-ghost btn-sm text-red-600 hover:text-red-700">Revoke</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="card">
          <form className="p-6 space-y-8">
            <h3 className="text-lg font-semibold text-surface-900 mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary-600" />
              Notification Preferences
            </h3>
            <p className="text-surface-500">Choose how you want to be notified</p>

            <div className="space-y-4">
              {[
                { key: 'email', label: 'Email Notifications', desc: 'Receive notifications via email' },
                { key: 'push', label: 'Push Notifications', desc: 'Receive browser push notifications' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-4 bg-surface-50 rounded-lg">
                  <div>
                    <p className="font-medium text-surface-900">{item.label}</p>
                    <p className="text-sm text-surface-500">{item.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked={notificationPrefs[item.key as keyof typeof notificationPrefs]} className="sr-only peer" onChange={(e) => setNotificationPrefs({...notificationPrefs, [item.key]: e.target.checked})} />
                    <div className="w-11 h-6 bg-surface-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-surface-200">
              <h4 className="font-medium text-surface-900 mb-3">Event Notifications</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { key: 'approvals', label: 'Approval Requests', desc: 'When papers need your review' },
                  { key: 'distributions', label: 'Paper Distributions', desc: 'When papers are assigned to your centre' },
                  { key: 'investigations', label: 'Investigation Updates', desc: 'New matches or case updates' },
                  { key: 'system', label: 'System Alerts', desc: 'Important system announcements' },
                ].map((item) => (
                  <label key={item.key} className="flex items-center gap-3 p-3 bg-surface-50 rounded-lg cursor-pointer">
                    <input type="checkbox" defaultChecked={notificationPrefs[item.key as keyof typeof notificationPrefs]} className="w-4 h-4 text-primary-600 rounded border-surface-300 focus:ring-primary-500" onChange={(e) => setNotificationPrefs({...notificationPrefs, [item.key]: e.target.checked})} />
                    <div>
                      <p className="font-medium text-surface-900">{item.label}</p>
                      <p className="text-sm text-surface-500">{item.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-surface-200">
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Preferences'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
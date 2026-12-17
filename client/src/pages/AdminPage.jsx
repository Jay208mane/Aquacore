import { useCallback, useEffect, useState } from 'react';
import {
  CalendarCheck,
  Droplets,
  ExternalLink,
  Globe,
  LogOut,
  MessageSquareHeart,
  RefreshCw,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import AdminLogin from '../components/admin/AdminLogin';
import PurifiersManager from '../components/admin/PurifiersManager';
import AMSPlansManager from '../components/admin/AMSPlansManager';
import BookingsManager from '../components/admin/BookingsManager';
import TeamsManager from '../components/admin/TeamsManager';
import FeedbackManager from '../components/admin/FeedbackManager';
import SiteSettingsManager from '../components/admin/SiteSettingsManager';

const TOKEN_STORAGE_KEY = 'aquacore_admin_token';

const SIDEBAR_TABS = [
  { id: 'purifiers', label: 'Purifiers', icon: Droplets },
  { id: 'plans', label: 'AMS Plans', icon: ShieldCheck },
  { id: 'bookings', label: 'Service Bookings', icon: CalendarCheck },
  { id: 'teams', label: 'Teams', icon: Users },
  { id: 'feedback', label: 'Feedback', icon: MessageSquareHeart },
  { id: 'settings', label: 'Site Settings', icon: Settings },
];

export default function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [adminUser, setAdminUser] = useState('');
  const [checkingSession, setCheckingSession] = useState(Boolean(token));
  const [activeTab, setActiveTab] = useState('purifiers');
  const [previewKey, setPreviewKey] = useState(0);

  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setAdminUser('');
  }, []);

  // Verify existing token on load
  useEffect(() => {
    if (!token) {
      setCheckingSession(false);
      return;
    }

    fetch('/api/admin/verify', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((payload) => {
        setAdminUser(payload.user || 'admin');
      })
      .catch(() => {
        handleLogout();
      })
      .finally(() => setCheckingSession(false));
  }, [token, handleLogout]);

  const handleLoginSuccess = (newToken, user) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
    setAdminUser(user);
  };

  const authFetch = useCallback(
    async (url, options = {}) => {
      const headers = new Headers(options.headers || {});
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const response = await fetch(url, { ...options, headers });
      if (response.status === 401) {
        handleLogout();
      }
      return response;
    },
    [token, handleLogout]
  );

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ice text-sm font-semibold text-slate-600">
        Verifying admin session…
      </div>
    );
  }

  if (!token) {
    return <AdminLogin onSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      {/* Sticky Left Sidebar */}
      <aside className="flex w-full flex-col justify-between bg-[#0B192C] text-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:overflow-y-auto">
        <div className="p-5">
          <div className="mb-6 flex items-center justify-between lg:block">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ocean text-white">
                <Droplets className="h-5 w-5" />
              </span>
              <div>
                <span className="block font-display text-base font-extrabold text-white">
                  AquaCore
                </span>
                <span className="block text-[11px] text-sky-300">Admin Console</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('live-site')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors lg:hidden ${
                activeTab === 'live-site'
                  ? 'bg-ocean text-white shadow-sm'
                  : 'bg-white/10 text-slate-200 hover:bg-white/15'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              Live Site
            </button>
          </div>

          <nav className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-1" aria-label="Admin Navigation">
            {SIDEBAR_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left font-display text-xs font-semibold transition-colors sm:text-sm ${
                    isActive
                      ? 'bg-ocean text-white shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#1E3554] px-5 py-4 lg:flex-col lg:items-stretch">
          <div className="text-xs text-slate-400">
            Signed in as <strong className="text-white">{adminUser || 'admin'}</strong>
          </div>

          <div className="flex items-center gap-2 lg:flex-col lg:items-stretch">
            <button
              type="button"
              onClick={() => setActiveTab('live-site')}
              className={`hidden cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors lg:inline-flex ${
                activeTab === 'live-site'
                  ? 'border-ocean bg-ocean text-white shadow-sm'
                  : 'border-[#284569] text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              View Live Site
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-red-500/20 hover:text-red-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={activeTab === 'live-site' ? 'min-w-0 flex-1' : 'min-w-0 flex-1 p-5 sm:p-8'}>
        {activeTab === 'live-site' ? (
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-ocean" />
                <span className="font-display text-xs font-bold text-navy sm:text-sm">
                  Live Site Preview
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                  /
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewKey((k) => k + 1)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:border-ocean hover:bg-slate-50 hover:text-ocean"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </button>
                <a
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-ocean"
                >
                  Open in New Tab
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <iframe
              key={previewKey}
              src="/"
              title="AquaCore Live Site Preview"
              className="h-[calc(100vh-49px)] w-full border-0 bg-white"
            />
          </div>
        ) : (
          <div className="mx-auto max-w-5xl">
            {activeTab === 'purifiers' && <PurifiersManager authFetch={authFetch} />}
            {activeTab === 'plans' && <AMSPlansManager authFetch={authFetch} />}
            {activeTab === 'bookings' && <BookingsManager authFetch={authFetch} />}
            {activeTab === 'teams' && <TeamsManager authFetch={authFetch} />}
            {activeTab === 'feedback' && <FeedbackManager authFetch={authFetch} />}
            {activeTab === 'settings' && <SiteSettingsManager authFetch={authFetch} />}
          </div>
        )}
      </main>
    </div>
  );
}

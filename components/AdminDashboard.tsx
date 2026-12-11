import React, { useState, useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';
import { EnquiryStatus, PartnershipStatus } from '../types';
import {
  BRANDING,
  GRADE_OPTIONS,
  PARTNERSHIP_ORG_TYPES,
  TARGET_COUNTRIES,
  normalizeWhatsappNumber,
} from '../constants';
import {
  Users,
  Calendar,
  MessageSquare,
  Building2,
  Trash2,
  Edit2,
  Plus,
  Download,
  X,
  Check,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Lock,
  Phone,
  Mail,
  LogOut,
  ShieldAlert,
} from 'lucide-react';

type Tab = 'registrations' | 'bookings' | 'enquiries' | 'partnership_enquiries';

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'Trial Scheduled',
  'Converted',
  'Closed',
];

const PARTNERSHIP_STATUSES: PartnershipStatus[] = [
  'New',
  'Reviewing',
  'Contacted',
  'Active',
  'Closed',
];

const ENQUIRY_PROGRAMME_OPTIONS = [
  'Coding / Comp. Sci',
  'Math (Grades 1–9)',
  'Advanced Mathematics',
  'English (Grades 1–9)',
  'Physics',
  'Chemistry',
  'Biology',
  'Early Literacy (Ages 4–8)',
  'Yoruba Language',
  'Igbo Language',
] as const;

export default function AdminDashboard() {
  const [session, setSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [adminCheckMessage, setAdminCheckMessage] = useState<string | null>(null);

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<Tab>('registrations');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [partnershipStatusFilter, setPartnershipStatusFilter] = useState<'All' | PartnershipStatus>('All');
  const [enquiriesMissingTable, setEnquiriesMissingTable] = useState(false);
  const [partnershipsMissingTable, setPartnershipsMissingTable] = useState(false);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'error' | 'success';
    message: string;
  } | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [savingRecord, setSavingRecord] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    table: Tab;
    label: string;
  } | null>(null);
  const [deletingRecord, setDeletingRecord] = useState(false);

  const verifyAdminRole = async (activeSession: Session | null) => {
    if (!supabase || !activeSession) {
      setIsAuthorizedAdmin(false);
      setAdminCheckMessage(null);
      setAuthChecking(false);
      return;
    }

    setAuthChecking(true);
    setAdminCheckMessage(null);
    try {
      const { data: isAdmin, error: rpcError } = await supabase.rpc('is_admin');
      if (rpcError) {
        if (rpcError.code === 'PGRST202' || rpcError.message?.toLowerCase().includes('is_admin')) {
          setIsAuthorizedAdmin(false);
          setAdminCheckMessage(
            'Database admin verification is not yet enabled. Please run supabase/security_hardening.sql in Supabase and register this account in public.admin_users.'
          );
        } else {
          setIsAuthorizedAdmin(false);
          setAdminCheckMessage(rpcError.message || 'Unable to verify administrator permissions.');
        }
        return;
      }

      if (isAdmin === true) {
        setIsAuthorizedAdmin(true);
      } else {
        setIsAuthorizedAdmin(false);
        setAdminCheckMessage(
          `Access denied: ${activeSession.user.email || 'this account'} is not listed in public.admin_users.`
        );
      }
    } catch (err: any) {
      setIsAuthorizedAdmin(false);
      setAdminCheckMessage(err?.message || 'Unable to verify administrator permissions.');
    } finally {
      setAuthChecking(false);
    }
  };

  useEffect(() => {
    if (!supabase) {
      setAuthChecking(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      if (!mounted) return;
      setSession(currentSession);
      verifyAdminRole(currentSession);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      verifyAdminRole(nextSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session && isAuthorizedAdmin) {
      setActionFeedback(null);
      fetchData(activeTab);
    }
  }, [activeTab, session, isAuthorizedAdmin]);

  useEffect(() => {
    if (!isEditing && !deleteTarget) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deleteTarget && !deletingRecord) {
          setDeleteTarget(null);
        } else if (isEditing && !savingRecord) {
          closeForm();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEditing, deleteTarget, deletingRecord, savingRecord]);

  const fetchData = async (table: Tab) => {
    if (!supabase) {
      setError('Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setEnquiriesMissingTable(false);
    setPartnershipsMissingTable(false);
    setData([]);
    try {
      const { data: result, error: fetchError } = await supabase
        .from(table)
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setData(result || []);
    } catch (err: any) {
      console.error('Fetch error:', err);
      const msg = (err?.message || '').toLowerCase();
      if (
        table === 'enquiries' &&
        (err?.code === '42P01' ||
          err?.code === 'PGRST205' ||
          msg.includes('public.enquiries') ||
          msg.includes('relation "enquiries" does not exist'))
      ) {
        setEnquiriesMissingTable(true);
      } else if (
        table === 'partnership_enquiries' &&
        (err?.code === '42P01' ||
          err?.code === 'PGRST205' ||
          msg.includes('public.partnership_enquiries') ||
          msg.includes('relation "partnership_enquiries" does not exist'))
      ) {
        setPartnershipsMissingTable(true);
      } else {
        setError(err.message || 'Failed to fetch data.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setLoginError('Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.');
      return;
    }

    setAuthLoading(true);
    setLoginError(null);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: emailInput.trim(),
        password: passwordInput,
      });
      if (signInError) {
        setLoginError(signInError.message || 'Invalid login credentials.');
      } else {
        setPasswordInput('');
      }
    } catch (err: any) {
      setLoginError(err?.message || 'Sign-in failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setData([]);
    setIsAuthorizedAdmin(false);
    setAdminCheckMessage(null);
  };

  if (authChecking) {
    return (
      <div className="min-h-[80vh] bg-slate-900 flex items-center justify-center p-6">
        <div className="text-center text-white space-y-3">
          <RefreshCw className="w-7 h-7 animate-spin mx-auto text-indigo-300" />
          <p className="font-semibold text-slate-200 text-base">Verifying admin session...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-[85vh] bg-slate-900 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-7 sm:p-9 animate-in fade-in zoom-in-95 duration-300">
          <div className="flex flex-col items-center text-center mb-7">
            <div className="w-14 h-14 bg-indigo-50 text-indigo-700 rounded-2xl flex items-center justify-center mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Staff Portal Sign In
            </h1>
            <p className="text-slate-600 text-sm sm:text-base font-medium mt-1.5">
              Sign in with your Supabase administrator account.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-bold text-slate-800 mb-1.5">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="jt-input"
                placeholder="admin@jettutor.com"
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-bold text-slate-800 mb-1.5">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className={`jt-input ${loginError ? 'border-red-300 bg-red-50' : ''}`}
                placeholder="••••••••"
              />
              {loginError && (
                <p role="alert" className="text-red-700 text-sm font-semibold mt-2 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{loginError}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="jt-btn-dark w-full min-h-[48px] mt-2 disabled:opacity-60"
            >
              {authLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-7 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
            Protected by {BRANDING.fullName}
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-[85vh] bg-slate-900 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-7 sm:p-9 text-center space-y-5">
          <div className="w-14 h-14 bg-amber-50 text-amber-700 rounded-2xl flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Administrator Access Required</h1>
          <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
            {adminCheckMessage || 'Your account does not have administrator permissions.'}
          </p>
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => verifyAdminRole(session)}
              className="flex-1 jt-btn-primary"
            >
              Retry Check
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 jt-btn-secondary"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const requestDelete = (item: any, table: Tab) => {
    const label =
      item.student_name ||
      item.organisation_name ||
      item.parent_name ||
      item.contact_name ||
      'this record';
    setDeleteTarget({ id: item.id, table, label });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    if (!supabase) {
      setActionFeedback({ type: 'error', message: 'Supabase is not configured.' });
      setDeleteTarget(null);
      return;
    }

    setDeletingRecord(true);
    try {
      const { error: deleteError } = await supabase
        .from(deleteTarget.table)
        .delete()
        .eq('id', deleteTarget.id);

      if (deleteError) throw deleteError;
      setData((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setActionFeedback({ type: 'success', message: `Deleted record for ${deleteTarget.label}.` });
      setDeleteTarget(null);
    } catch (err: any) {
      setActionFeedback({ type: 'error', message: `Delete failed: ${err.message}` });
      setDeleteTarget(null);
    } finally {
      setDeletingRecord(false);
    }
  };

  const openForm = (item: any = null) => {
    setEditingItem(item);
    setModalError(null);
    setIsEditing(true);
  };

  const closeForm = () => {
    setEditingItem(null);
    setModalError(null);
    setIsEditing(false);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload: any = {};

    formData.forEach((value, key) => {
      if (key === 'subjects' && typeof value === 'string') {
        payload[key] = value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (
        activeTab === 'enquiries' &&
        (key === 'parent_email' || key === 'learning_goals' || key === 'notes') &&
        typeof value === 'string'
      ) {
        payload[key] = value.trim() || null;
      } else if (
        activeTab === 'partnership_enquiries' &&
        key === 'notes' &&
        typeof value === 'string'
      ) {
        payload[key] = value.trim() || null;
      } else {
        payload[key] = typeof value === 'string' ? value.trim() : value;
      }
    });

    if (activeTab === 'enquiries' && !editingItem?.id) {
      payload.source = 'admin_manual';
    }
    if (activeTab === 'partnership_enquiries' && !editingItem?.id) {
      payload.source = 'admin_manual';
    }

    setSavingRecord(true);
    setModalError(null);
    try {
      if (!supabase) throw new Error('Supabase is not configured.');

      if (editingItem?.id) {
        const { error: updateError } = await supabase
          .from(activeTab)
          .update(payload)
          .eq('id', editingItem.id);

        if (updateError) throw updateError;
        setActionFeedback({ type: 'success', message: 'Record updated.' });
      } else {
        const { error: insertError } = await supabase.from(activeTab).insert([payload]);
        if (insertError) throw insertError;
        setActionFeedback({ type: 'success', message: 'New record created.' });
      }

      closeForm();
      fetchData(activeTab);
    } catch (err: any) {
      setModalError(`Save failed: ${err.message}`);
    } finally {
      setSavingRecord(false);
    }
  };

  const displayedData =
    activeTab === 'enquiries' && enquiryStatusFilter !== 'All'
      ? data.filter((item) => item.enquiry_status === enquiryStatusFilter)
      : activeTab === 'partnership_enquiries' && partnershipStatusFilter !== 'All'
      ? data.filter((item) => item.partnership_status === partnershipStatusFilter)
      : data;

  const getEnquiryStatusStyle = (status: string) => {
    switch (status) {
      case 'New':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Contacted':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'Trial Scheduled':
        return 'bg-indigo-50 text-indigo-800 border-indigo-200';
      case 'Converted':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Closed':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getPartnershipStatusStyle = (status: string) => {
    switch (status) {
      case 'New':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Reviewing':
        return 'bg-violet-50 text-violet-800 border-violet-200';
      case 'Contacted':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'Active':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Closed':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const escapeCsvCell = (raw: unknown): string => {
    const str = Array.isArray(raw) ? raw.join('; ') : raw == null ? '' : String(raw);
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const handleExportCsv = () => {
    if (displayedData.length === 0) return;

    const columns =
      activeTab === 'registrations'
        ? [
            'parent_name',
            'parent_email',
            'parent_whatsapp',
            'country',
            'student_name',
            'grade',
            'school_name',
            'subjects',
            'total_monthly_fee',
            'payment_status',
            'character_focus',
            'created_at',
          ]
        : activeTab === 'bookings'
        ? ['parent_name', 'email', 'phone', 'booking_date', 'booking_time', 'created_at']
        : activeTab === 'enquiries'
        ? [
            'parent_name',
            'parent_email',
            'country',
            'child_grade',
            'programme',
            'learning_format',
            'learning_goals',
            'enquiry_status',
            'notes',
            'source',
            'created_at',
          ]
        : [
            'contact_name',
            'organisation_name',
            'organisation_type',
            'email',
            'phone',
            'enquiry_details',
            'partnership_status',
            'notes',
            'source',
            'created_at',
          ];

    const header = columns.join(',');
    const rows = displayedData.map((row) =>
      columns.map((col) => escapeCsvCell(row[col])).join(',')
    );
    const csvContent = [header, ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jettutor-${activeTab}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Staff Portal
            </h1>
            <p className="text-slate-600 text-sm sm:text-base font-medium mt-0.5">
              Manage admissions, consultations, intro enquiries, and partner requests securely.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div
              className="flex flex-wrap gap-1 bg-slate-200/70 p-1 rounded-xl"
              role="tablist"
              aria-label="Admin data sections"
            >
              {(
                [
                  { id: 'registrations', label: 'Registrations', icon: Users },
                  { id: 'bookings', label: 'Bookings', icon: Calendar },
                  { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
                  { id: 'partnership_enquiries', label: 'Partnerships', icon: Building2 },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-lg text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[40px] px-4 py-2 bg-white text-slate-700 hover:text-red-700 hover:bg-red-50 rounded-xl text-sm font-bold inline-flex items-center gap-2 border border-slate-200 transition-colors whitespace-nowrap"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Non-blocking Action Feedback Banner */}
        {actionFeedback && (
          <div
            role={actionFeedback.type === 'error' ? 'alert' : 'status'}
            className={`px-4 py-3 rounded-xl border flex items-center justify-between gap-4 text-sm font-semibold ${
              actionFeedback.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {actionFeedback.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{actionFeedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionFeedback(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-lg hover:bg-black/5 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Content Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
          {/* Toolbar */}
          <div className="p-5 sm:p-6 border-b border-slate-200/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/70">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 capitalize">
                {activeTab === 'partnership_enquiries' ? 'Partnership Enquiries' : `${activeTab} Data`}
              </h2>
              {activeTab === 'enquiries' && (
                <p className="text-sm text-slate-600 mt-0.5">
                  Introductory lesson enquiries captured before WhatsApp follow-up.
                </p>
              )}
              {activeTab === 'partnership_enquiries' && (
                <p className="text-sm text-slate-600 mt-0.5">
                  School, consultant, learning centre, homeschooling, and organisational partnership requests.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => fetchData(activeTab)}
                aria-label="Refresh data"
                className="min-h-[40px] min-w-[40px] p-2 bg-white rounded-xl text-slate-600 hover:text-indigo-700 border border-slate-200 transition-colors flex items-center justify-center"
                title="Refresh Data"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={displayedData.length === 0 || loading}
                className="min-h-[40px] px-4 py-2 bg-white text-slate-800 border border-slate-200 rounded-xl font-bold text-sm hover:bg-slate-50 inline-flex items-center gap-2 transition-colors disabled:opacity-40 whitespace-nowrap"
                title="Export visible records to CSV"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={() => openForm()}
                className="min-h-[40px] px-4 py-2 bg-slate-900 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Add Record</span>
              </button>
            </div>
          </div>

          {activeTab === 'enquiries' && !enquiriesMissingTable && !error && (
            <div className="px-5 sm:px-6 py-3 border-b border-slate-200/80 bg-white flex flex-wrap items-center gap-2">
              {(['All', ...ENQUIRY_STATUSES] as const).map((status) => {
                const count =
                  status === 'All'
                    ? data.length
                    : data.filter((item) => item.enquiry_status === status).length;
                const isSelected = enquiryStatusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setEnquiryStatusFilter(status)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold tabular-nums transition-colors ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {status} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'partnership_enquiries' && !partnershipsMissingTable && !error && (
            <div className="px-5 sm:px-6 py-3 border-b border-slate-200/80 bg-white flex flex-wrap items-center gap-2">
              {(['All', ...PARTNERSHIP_STATUSES] as const).map((status) => {
                const count =
                  status === 'All'
                    ? data.length
                    : data.filter((item) => item.partnership_status === status).length;
                const isSelected = partnershipStatusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setPartnershipStatusFilter(status)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold tabular-nums transition-colors ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {status} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto">
            {enquiriesMissingTable && (
              <div className="m-6 p-5 bg-amber-50 text-amber-900 rounded-xl flex items-start border border-amber-200">
                <AlertCircle className="w-5 h-5 mr-3 shrink-0 mt-0.5 text-amber-700" />
                <div>
                  <p className="font-bold">Enquiries table not created yet</p>
                  <p className="text-sm mt-1">
                    Run <code className="px-1.5 py-0.5 bg-amber-100 rounded font-mono text-xs">supabase/stage3_enquiries.sql</code> in Supabase Dashboard &rarr; SQL Editor to create <code className="px-1.5 py-0.5 bg-amber-100 rounded font-mono text-xs">public.enquiries</code> and enable intro-lesson enquiry storage.
                  </p>
                </div>
              </div>
            )}

            {partnershipsMissingTable && (
              <div className="m-6 p-5 bg-amber-50 text-amber-900 rounded-xl flex items-start border border-amber-200">
                <AlertCircle className="w-5 h-5 mr-3 shrink-0 mt-0.5 text-amber-700" />
                <div>
                  <p className="font-bold">Partnership enquiries table not created yet</p>
                  <p className="text-sm mt-1">
                    Run <code className="px-1.5 py-0.5 bg-amber-100 rounded font-mono text-xs">supabase/stage5_partnerships.sql</code> in Supabase Dashboard &rarr; SQL Editor to create <code className="px-1.5 py-0.5 bg-amber-100 rounded font-mono text-xs">public.partnership_enquiries</code> with strict RLS policies.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div role="alert" className="m-6 p-4 bg-red-50 text-red-700 rounded-xl flex items-start border border-red-200">
                <AlertCircle className="w-5 h-5 mr-3 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Error loading data</p>
                  <p className="text-sm mt-1">{error}</p>
                  <p className="text-xs mt-1.5 opacity-80">
                    Make sure you have updated RLS policies in Supabase to allow read/update/delete operations.
                  </p>
                </div>
              </div>
            )}

            {loading ? (
              <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                <RefreshCw className="w-7 h-7 animate-spin mb-3 text-indigo-600" />
                <p className="font-medium text-base">Loading records...</p>
              </div>
            ) : displayedData.length === 0 && !error && !enquiriesMissingTable && !partnershipsMissingTable ? (
              <div className="p-14 text-center text-slate-500">
                <p className="font-medium text-base">No records found.</p>
              </div>
            ) : !error && !enquiriesMissingTable && !partnershipsMissingTable ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-xs tracking-wider font-bold">
                    {activeTab === 'registrations' && (
                      <>
                        <th className="p-4 pl-6">Parent &amp; Contact</th>
                        <th className="p-4">Student &amp; School</th>
                        <th className="p-4">Subjects</th>
                        <th className="p-4">Fee &amp; Status</th>
                      </>
                    )}
                    {activeTab === 'bookings' && (
                      <>
                        <th className="p-4 pl-6">Parent</th>
                        <th className="p-4">Contact</th>
                        <th className="p-4">Date &amp; Time</th>
                      </>
                    )}
                    {activeTab === 'enquiries' && (
                      <>
                        <th className="p-4 pl-6">Parent &amp; Region</th>
                        <th className="p-4">Programme &amp; Grade</th>
                        <th className="p-4">Learning Goals</th>
                        <th className="p-4">Status &amp; Notes</th>
                      </>
                    )}
                    {activeTab === 'partnership_enquiries' && (
                      <>
                        <th className="p-4 pl-6">Contact &amp; Organisation</th>
                        <th className="p-4">Type &amp; Contact Info</th>
                        <th className="p-4">Enquiry Details</th>
                        <th className="p-4">Status &amp; Notes</th>
                      </>
                    )}
                    <th className="p-4 text-right pr-6">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayedData.map((item) => {
                    const whatsappDigits = normalizeWhatsappNumber(item.parent_whatsapp || '', item.country);
                    const hasValidWhatsappLink = Boolean(whatsappDigits && !whatsappDigits.startsWith('0'));
                    const followUpMessage = encodeURIComponent(
                      `Hello ${item.parent_name || 'Parent'}, thank you for registering ${item.student_name || 'your child'} with ${BRANDING.fullName}! Your estimated monthly tuition is $${item.total_monthly_fee || 0}/month. Here are your payment instructions and next steps:`
                    );
                    const bookingWhatsappDigits = normalizeWhatsappNumber(item.phone || '');
                    const hasValidBookingWhatsapp = Boolean(
                      bookingWhatsappDigits && !bookingWhatsappDigits.startsWith('0')
                    );
                    const bookingFollowUpMessage = encodeURIComponent(
                      `Hello ${item.parent_name || 'Parent'}, confirming your ${BRANDING.fullName} consultation request for ${item.booking_date || ''} at ${item.booking_time || ''}. Please let us know if this time still works in your timezone.`
                    );
                    const partnerWhatsappDigits = normalizeWhatsappNumber(item.phone || '');
                    const hasValidPartnerWhatsapp = Boolean(
                      partnerWhatsappDigits && !partnerWhatsappDigits.startsWith('0')
                    );
                    const partnerFollowUpMessage = encodeURIComponent(
                      `Hello ${item.contact_name || 'Partner'}, thank you for your partnership enquiry on behalf of ${item.organisation_name || 'your organisation'} with ${BRANDING.fullName}. We would love to schedule a brief call to discuss collaboration.`
                    );
                    const statusStyle =
                      item.payment_status === 'Paid'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : item.payment_status === 'Contacted'
                        ? 'bg-blue-50 text-blue-800 border-blue-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200';

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        {activeTab === 'registrations' && (
                          <>
                            <td className="p-4 pl-6 align-top">
                              <div className="font-bold text-slate-900 text-sm sm:text-base">{item.parent_name || '—'}</div>
                              <div className="text-sm text-slate-700">{item.parent_email || 'No email'}</div>
                              <div className="text-sm text-slate-600 tabular-nums mt-0.5">
                                {item.parent_whatsapp || 'No WhatsApp'} {item.country ? `· ${item.country}` : ''}
                              </div>
                            </td>
                            <td className="p-4 align-top">
                              <div className="font-bold text-slate-900 text-sm sm:text-base">{item.student_name}</div>
                              <div className="text-sm text-slate-700">
                                {item.grade} · {item.school_name}
                              </div>
                              {item.character_focus && (
                                <div className="text-xs text-slate-500 max-w-[220px] truncate mt-0.5">
                                  {item.character_focus}
                                </div>
                              )}
                            </td>
                            <td className="p-4 text-sm align-top">
                              <p className="text-sm font-medium text-slate-800 max-w-[240px] leading-snug">
                                {item.subjects?.join(', ') || '—'}
                              </p>
                            </td>
                            <td className="p-4 align-top">
                              <div className="text-base font-bold text-slate-900 tabular-nums">
                                ${item.total_monthly_fee}
                              </div>
                              <span
                                className={`inline-block mt-1 px-2 py-0.5 rounded-md border text-xs font-bold ${statusStyle}`}
                              >
                                {item.payment_status || 'Pending'}
                              </span>
                            </td>
                          </>
                        )}

                        {activeTab === 'bookings' && (
                          <>
                            <td className="p-4 pl-6 font-bold text-slate-900 text-sm sm:text-base align-top">
                              {item.parent_name}
                            </td>
                            <td className="p-4 align-top">
                              <div className="font-medium text-slate-800 text-sm sm:text-base">{item.email}</div>
                              <div className="text-sm text-slate-600 tabular-nums">{item.phone}</div>
                            </td>
                            <td className="p-4 align-top tabular-nums">
                              <div className="font-semibold text-slate-900 text-sm sm:text-base">{item.booking_date}</div>
                              <div className="text-sm text-slate-600">{item.booking_time}</div>
                            </td>
                          </>
                        )}

                        {activeTab === 'enquiries' && (
                          <>
                            <td className="p-4 pl-6 align-top">
                              <div className="font-bold text-slate-900 text-sm sm:text-base">{item.parent_name || '—'}</div>
                              <div className="text-sm text-slate-700">{item.parent_email || 'No email provided'}</div>
                              <div className="text-sm text-slate-600">{item.country || '—'}</div>
                            </td>
                            <td className="p-4 align-top">
                              <div className="font-bold text-slate-900 text-sm sm:text-base">{item.programme}</div>
                              <div className="text-sm text-slate-700">
                                {item.child_grade} · {item.learning_format}
                              </div>
                            </td>
                            <td className="p-4 align-top">
                              <div className="text-sm text-slate-700 max-w-[260px] line-clamp-2">
                                {item.learning_goals || 'No learning notes added'}
                              </div>
                            </td>
                            <td className="p-4 align-top">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-md border text-xs font-bold ${getEnquiryStatusStyle(
                                  item.enquiry_status
                                )}`}
                              >
                                {item.enquiry_status || 'New'}
                              </span>
                              {item.notes && (
                                <div className="text-xs text-slate-700 max-w-[220px] truncate mt-1">{item.notes}</div>
                              )}
                              {item.created_at && (
                                <div className="text-xs text-slate-500 mt-1 tabular-nums">
                                  {new Date(item.created_at).toLocaleDateString()}
                                </div>
                              )}
                            </td>
                          </>
                        )}

                        {activeTab === 'partnership_enquiries' && (
                          <>
                            <td className="p-4 pl-6 align-top">
                              <div className="font-bold text-slate-900 text-sm sm:text-base">{item.contact_name || '—'}</div>
                              <div className="text-sm font-semibold text-indigo-700">{item.organisation_name || '—'}</div>
                            </td>
                            <td className="p-4 align-top">
                              <div className="font-bold text-slate-900 text-sm">{item.organisation_type}</div>
                              <div className="text-sm text-slate-700">{item.email}</div>
                              <div className="text-sm text-slate-600 tabular-nums">{item.phone}</div>
                            </td>
                            <td className="p-4 align-top">
                              <div className="text-sm text-slate-700 max-w-[280px] line-clamp-3">
                                {item.enquiry_details || '—'}
                              </div>
                            </td>
                            <td className="p-4 align-top">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-md border text-xs font-bold ${getPartnershipStatusStyle(
                                  item.partnership_status
                                )}`}
                              >
                                {item.partnership_status || 'New'}
                              </span>
                              {item.notes && (
                                <div className="text-xs text-slate-700 max-w-[220px] truncate mt-1">{item.notes}</div>
                              )}
                              {item.created_at && (
                                <div className="text-xs text-slate-500 mt-1 tabular-nums">
                                  {new Date(item.created_at).toLocaleDateString()}
                                </div>
                              )}
                            </td>
                          </>
                        )}

                        <td className="p-4 pr-6 text-right whitespace-nowrap align-top">
                          <div className="inline-flex items-center gap-1">
                            {activeTab === 'registrations' && hasValidWhatsappLink && (
                              <a
                                href={`https://wa.me/${whatsappDigits}?text=${followUpMessage}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Message ${item.parent_name || 'parent'} on WhatsApp`}
                                title="Contact Parent on WhatsApp"
                                className="inline-flex items-center justify-center w-9 h-9 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                              >
                                <Phone className="w-4 h-4" />
                              </a>
                            )}
                            {activeTab === 'registrations' && item.parent_email && (
                              <a
                                href={`mailto:${encodeURIComponent(item.parent_email)}?subject=${encodeURIComponent(
                                  `${BRANDING.fullName} Enrollment - ${item.student_name}`
                                )}`}
                                aria-label={`Email ${item.parent_name || 'parent'}`}
                                title="Email Parent"
                                className="inline-flex items-center justify-center w-9 h-9 text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
                              >
                                <Mail className="w-4 h-4" />
                              </a>
                            )}
                            {activeTab === 'bookings' && hasValidBookingWhatsapp && (
                              <a
                                href={`https://wa.me/${bookingWhatsappDigits}?text=${bookingFollowUpMessage}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Confirm booking with ${item.parent_name || 'parent'} on WhatsApp`}
                                title="Confirm Booking on WhatsApp"
                                className="inline-flex items-center justify-center w-9 h-9 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                              >
                                <Phone className="w-4 h-4" />
                              </a>
                            )}
                            {activeTab === 'bookings' && item.email && (
                              <a
                                href={`mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(
                                  `${BRANDING.fullName} Consultation - ${item.booking_date || ''}`
                                )}`}
                                aria-label={`Email ${item.parent_name || 'parent'}`}
                                title="Email Parent"
                                className="inline-flex items-center justify-center w-9 h-9 text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
                              >
                                <Mail className="w-4 h-4" />
                              </a>
                            )}
                            {activeTab === 'enquiries' && item.parent_email && (
                              <a
                                href={`mailto:${encodeURIComponent(item.parent_email)}?subject=${encodeURIComponent(
                                  `${BRANDING.name} Free Introductory Lesson - ${item.programme || 'Enquiry'}`
                                )}`}
                                aria-label={`Email ${item.parent_name || 'parent'}`}
                                title="Email Parent"
                                className="inline-flex items-center justify-center w-9 h-9 text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
                              >
                                <Mail className="w-4 h-4" />
                              </a>
                            )}
                            {activeTab === 'partnership_enquiries' && hasValidPartnerWhatsapp && (
                              <a
                                href={`https://wa.me/${partnerWhatsappDigits}?text=${partnerFollowUpMessage}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Message ${item.contact_name || 'partner'} on WhatsApp`}
                                title="Message Partner on WhatsApp"
                                className="inline-flex items-center justify-center w-9 h-9 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                              >
                                <Phone className="w-4 h-4" />
                              </a>
                            )}
                            {activeTab === 'partnership_enquiries' && item.email && (
                              <a
                                href={`mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(
                                  `${BRANDING.fullName} Partnership Enquiry - ${item.organisation_name || ''}`
                                )}`}
                                aria-label={`Email ${item.contact_name || 'partner'}`}
                                title="Email Partner"
                                className="inline-flex items-center justify-center w-9 h-9 text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
                              >
                                <Mail className="w-4 h-4" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => openForm(item)}
                              aria-label="Edit record"
                              title="Edit Record"
                              className="inline-flex items-center justify-center w-9 h-9 text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => requestDelete(item, activeTab)}
                              aria-label="Delete record"
                              title="Delete Record"
                              className="inline-flex items-center justify-center w-9 h-9 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : null}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 sm:p-7 max-w-md w-full space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <h3 id="delete-confirm-title" className="text-xl font-extrabold text-slate-900">
              Delete Record?
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Are you sure you want to permanently remove the record for{' '}
              <strong className="text-slate-900">{deleteTarget.label}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deletingRecord}
                onClick={() => setDeleteTarget(null)}
                className="jt-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingRecord}
                onClick={confirmDelete}
                className="min-h-[44px] px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm sm:text-base transition-colors disabled:opacity-50"
              >
                {deletingRecord ? 'Deleting...' : 'Delete Record'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Editor Modal */}
      {isEditing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="editor-modal-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-200">
              <h3 id="editor-modal-title" className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {editingItem ? 'Edit Record' : 'New Record'}
              </h3>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close modal"
                className="w-10 h-10 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 hover:text-slate-900 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {activeTab === 'registrations' ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Parent Name</label>
                      <input name="parent_name" defaultValue={editingItem?.parent_name} required className="jt-input" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Parent Email</label>
                      <input name="parent_email" type="email" defaultValue={editingItem?.parent_email} required className="jt-input" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Parent WhatsApp</label>
                      <input name="parent_whatsapp" defaultValue={editingItem?.parent_whatsapp} required className="jt-input" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Country</label>
                      <input name="country" defaultValue={editingItem?.country || 'United Kingdom'} required className="jt-input" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Student Name</label>
                      <input name="student_name" defaultValue={editingItem?.student_name} required className="jt-input" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Grade</label>
                      <input name="grade" defaultValue={editingItem?.grade} required className="jt-input" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">School Name</label>
                    <input name="school_name" defaultValue={editingItem?.school_name} required className="jt-input" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Subjects (comma separated)</label>
                    <input name="subjects" defaultValue={editingItem?.subjects?.join(', ')} required className="jt-input" placeholder="Math, Physics" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Character Focus Needs</label>
                    <textarea name="character_focus" defaultValue={editingItem?.character_focus} className="jt-input resize-none" rows={3} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Monthly Fee</label>
                      <input name="total_monthly_fee" type="number" step="0.01" defaultValue={editingItem?.total_monthly_fee} required className="jt-input tabular-nums" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Payment Status</label>
                      <select name="payment_status" defaultValue={editingItem?.payment_status || 'Pending'} className="jt-input">
                        <option value="Pending">Pending</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Paid">Paid</option>
                      </select>
                    </div>
                  </div>
                </>
              ) : activeTab === 'bookings' ? (
                <>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Parent Name</label>
                    <input name="parent_name" defaultValue={editingItem?.parent_name} required className="jt-input" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Email</label>
                      <input name="email" type="email" defaultValue={editingItem?.email} required className="jt-input" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Phone</label>
                      <input name="phone" defaultValue={editingItem?.phone} required className="jt-input" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Booking Date</label>
                      <input name="booking_date" type="date" defaultValue={editingItem?.booking_date} required className="jt-input" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Booking Time</label>
                      <input name="booking_time" type="time" defaultValue={editingItem?.booking_time} required className="jt-input" />
                    </div>
                  </div>
                </>
              ) : activeTab === 'enquiries' ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Parent Name</label>
                      <input name="parent_name" defaultValue={editingItem?.parent_name} required className="jt-input" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Parent Email</label>
                      <input name="parent_email" type="email" defaultValue={editingItem?.parent_email || ''} className="jt-input" placeholder="Optional" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Country</label>
                      <select name="country" defaultValue={editingItem?.country || 'United Kingdom'} className="jt-input">
                        {TARGET_COUNTRIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Child&apos;s Grade</label>
                      <select name="child_grade" defaultValue={editingItem?.child_grade || 'Grade 5'} className="jt-input">
                        {GRADE_OPTIONS.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Programme</label>
                      <select name="programme" defaultValue={editingItem?.programme || 'Coding / Comp. Sci'} className="jt-input">
                        {ENQUIRY_PROGRAMME_OPTIONS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Learning Format</label>
                      <select name="learning_format" defaultValue={editingItem?.learning_format || 'One-on-One Tutoring'} className="jt-input">
                        <option value="One-on-One Tutoring">One-on-One Tutoring</option>
                        <option value="Small-Group Tutoring (3–5 students)">Small-Group Tutoring (3–5 students)</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Enquiry Status</label>
                    <select name="enquiry_status" defaultValue={editingItem?.enquiry_status || 'New'} className="jt-input">
                      {ENQUIRY_STATUSES.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Learning Goals</label>
                    <textarea name="learning_goals" defaultValue={editingItem?.learning_goals || ''} className="jt-input resize-none" rows={2} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Admin Follow-up Notes</label>
                    <textarea name="notes" defaultValue={editingItem?.notes || ''} placeholder="E.g. Proposed Tuesday 5pm GMT via WhatsApp..." className="jt-input resize-none" rows={3} />
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Contact Name</label>
                      <input name="contact_name" defaultValue={editingItem?.contact_name} required className="jt-input" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Organisation Name</label>
                      <input name="organisation_name" defaultValue={editingItem?.organisation_name} required className="jt-input" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Email</label>
                      <input name="email" type="email" defaultValue={editingItem?.email} required className="jt-input" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Phone Number</label>
                      <input name="phone" defaultValue={editingItem?.phone} required className="jt-input" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Organisation Type</label>
                      <select name="organisation_type" defaultValue={editingItem?.organisation_type || PARTNERSHIP_ORG_TYPES[0]} className="jt-input">
                        {PARTNERSHIP_ORG_TYPES.map((type) => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-800 mb-1.5">Partnership Status</label>
                      <select name="partnership_status" defaultValue={editingItem?.partnership_status || 'New'} className="jt-input">
                        {PARTNERSHIP_STATUSES.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Enquiry Details</label>
                    <textarea name="enquiry_details" defaultValue={editingItem?.enquiry_details || ''} required className="jt-input resize-none" rows={3} />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Admin Follow-up Notes</label>
                    <textarea name="notes" defaultValue={editingItem?.notes || ''} placeholder="E.g. Sent school partnership proposal..." className="jt-input resize-none" rows={3} />
                  </div>
                </>
              )}

              {modalError && (
                <div role="alert" className="p-3.5 bg-red-50 text-red-700 rounded-xl border border-red-200 text-sm font-semibold">
                  {modalError}
                </div>
              )}

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={savingRecord}
                  onClick={closeForm}
                  className="jt-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRecord}
                  className="jt-btn-primary disabled:opacity-50"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{savingRecord ? 'Saving...' : 'Save Record'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

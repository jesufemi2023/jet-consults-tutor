import React, { useState, useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';
import { EnquiryStatus, PartnershipStatus } from '../types';
import { BRANDING, GRADE_OPTIONS, PARTNERSHIP_ORG_TYPES, TARGET_COUNTRIES, normalizeWhatsappNumber } from '../constants';
import { 
  Users, Calendar, MessageSquare, Building2, Trash2, Edit2, Plus, Download,
  X, Check, AlertCircle, RefreshCw, Lock, Phone, Mail, LogOut, ShieldAlert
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
  
  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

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

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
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
      fetchData(activeTab);
    }
  }, [activeTab, session, isAuthorizedAdmin]);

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
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 font-sans">
        <div className="text-center text-white space-y-4">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-400" />
          <p className="font-semibold text-slate-300">Verifying admin session...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 shadow-3xl animate-in fade-in zoom-in-95 duration-500">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mb-6">
              <Lock className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Admin Sign In</h1>
            <p className="text-slate-600 font-medium mt-2">Sign in with your Supabase administrator account.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="text-base font-bold text-slate-700 ml-1 block">Admin Email</label>
              <input 
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full px-6 py-4 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-bold text-base text-slate-900"
                placeholder="admin@jettutor.com"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <label className="text-base font-bold text-slate-700 ml-1 block">Password</label>
              <input 
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className={`w-full px-6 py-4 rounded-2xl border ${loginError ? 'border-red-300 bg-red-50' : 'border-slate-300 bg-slate-50'} focus:bg-white focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-bold text-base text-slate-900`}
                placeholder="••••••••"
              />
              {loginError && (
                <p className="text-red-600 text-base font-bold mt-2 ml-1 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1.5 shrink-0" />
                  {loginError}
                </p>
              )}
            </div>

            <button 
              type="submit"
              disabled={authLoading}
              className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-base uppercase tracking-wider shadow-xl hover:bg-indigo-600 hover:-translate-y-1 active:translate-y-0 transition-all duration-300 disabled:opacity-60"
            >
              {authLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-10 text-center text-sm uppercase font-bold tracking-wider text-slate-500">
            Protected by {BRANDING.fullName}
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 shadow-3xl text-center space-y-6">
          <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-3xl flex items-center justify-center mx-auto">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">Administrator Access Required</h1>
          <p className="text-slate-600 text-sm font-medium leading-relaxed">
            {adminCheckMessage || 'Your account does not have administrator permissions.'}
          </p>
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => verifyAdminRole(session)}
              className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-sm hover:bg-indigo-700 transition-colors"
            >
              Retry Check
            </button>
            <button
              onClick={handleSignOut}
              className="flex-1 py-4 bg-slate-100 text-slate-700 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleDelete = async (id: string, table: Tab) => {
    if (!supabase) {
      alert('Supabase is not configured.');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    
    try {
      const { error: deleteError } = await supabase
        .from(table)
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      setData(data.filter(item => item.id !== id));
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  const openForm = (item: any = null) => {
    setEditingItem(item);
    setIsEditing(true);
  };

  const closeForm = () => {
    setEditingItem(null);
    setIsEditing(false);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload: any = {};
    
    formData.forEach((value, key) => {
      // Handle arrays (e.g., subjects separated by comma)
      if (key === 'subjects' && typeof value === 'string') {
        payload[key] = value.split(',').map(s => s.trim()).filter(Boolean);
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

    try {
      if (!supabase) throw new Error('Supabase is not configured.');

      if (editingItem?.id) {
        // Update
        const { error: updateError } = await supabase
          .from(activeTab)
          .update(payload)
          .eq('id', editingItem.id);

        if (updateError) throw updateError;
        
      } else {
        // Create
        const { error: insertError } = await supabase
          .from(activeTab)
          .insert([payload]);

        if (insertError) throw insertError;
      }
      
      closeForm();
      fetchData(activeTab);
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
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
        return 'bg-amber-100 text-amber-800';
      case 'Contacted':
        return 'bg-blue-100 text-blue-800';
      case 'Trial Scheduled':
        return 'bg-indigo-100 text-indigo-800';
      case 'Converted':
        return 'bg-emerald-100 text-emerald-800';
      case 'Closed':
        return 'bg-slate-200 text-slate-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const getPartnershipStatusStyle = (status: string) => {
    switch (status) {
      case 'New':
        return 'bg-amber-100 text-amber-800';
      case 'Reviewing':
        return 'bg-violet-100 text-violet-800';
      case 'Contacted':
        return 'bg-blue-100 text-blue-800';
      case 'Active':
        return 'bg-emerald-100 text-emerald-800';
      case 'Closed':
        return 'bg-slate-200 text-slate-700';
      default:
        return 'bg-slate-100 text-slate-700';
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
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Admin Dashboard</h1>
            <p className="text-slate-500 font-medium mt-1">Manage platform data securely.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-1.5 bg-white p-1 rounded-xl shadow-sm border border-slate-200">
              <button 
                onClick={() => setActiveTab('registrations')}
                className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center transition-all ${activeTab === 'registrations' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <Users className="w-4 h-4 mr-2" />
                Registrations
              </button>
              <button 
                onClick={() => setActiveTab('bookings')}
                className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center transition-all ${activeTab === 'bookings' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <Calendar className="w-4 h-4 mr-2" />
                Bookings
              </button>
              <button 
                onClick={() => setActiveTab('enquiries')}
                className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center transition-all ${activeTab === 'enquiries' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Enquiries
              </button>
              <button 
                onClick={() => setActiveTab('partnership_enquiries')}
                className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center transition-all ${activeTab === 'partnership_enquiries' ? 'bg-violet-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <Building2 className="w-4 h-4 mr-2" />
                Partnerships
              </button>
            </div>
            <button
              onClick={handleSignOut}
              className="px-4 py-2.5 bg-white text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl text-sm font-bold flex items-center border border-slate-200 shadow-sm transition-all"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
          
          {/* Toolbar */}
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
            <div>
              <h2 className="text-xl font-bold text-slate-800 capitalize">
                {activeTab === 'partnership_enquiries' ? 'Partnership Enquiries' : `${activeTab} Data`}
              </h2>
              {activeTab === 'enquiries' && (
                <p className="text-sm text-slate-600 mt-1">
                  Introductory lesson enquiries captured before WhatsApp follow-up.
                </p>
              )}
              {activeTab === 'partnership_enquiries' && (
                <p className="text-sm text-slate-600 mt-1">
                  School, consultant, learning centre, homeschooling, and organisational partnership requests.
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <button 
                onClick={() => fetchData(activeTab)}
                className="p-2 rounded-xl text-slate-400 hover:bg-white hover:text-indigo-600 hover:shadow-sm border border-transparent hover:border-slate-200 transition-all"
                title="Refresh Data"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={displayedData.length === 0 || loading}
                className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-xl font-bold text-sm hover:bg-slate-50 flex items-center transition-all shadow-sm disabled:opacity-40"
                title="Export visible records to CSV"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </button>
              <button 
                onClick={() => openForm()}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 flex items-center transition-all shadow-md"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Record
              </button>
            </div>
          </div>

          {activeTab === 'enquiries' && !enquiriesMissingTable && !error && (
            <div className="px-6 py-3 border-b border-slate-100 bg-white flex flex-wrap items-center gap-2">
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
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition-colors ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {status} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'partnership_enquiries' && !partnershipsMissingTable && !error && (
            <div className="px-6 py-3 border-b border-slate-100 bg-white flex flex-wrap items-center gap-2">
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
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition-colors ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
              <div className="m-6 p-5 bg-amber-50 text-amber-900 rounded-2xl flex items-start border border-amber-200">
                <AlertCircle className="w-5 h-5 mr-3 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <p className="font-bold">Enquiries table not created yet</p>
                  <p className="text-sm mt-1">
                    Run <code className="px-1.5 py-0.5 bg-amber-100 rounded font-mono text-xs">supabase/stage3_enquiries.sql</code> in Supabase Dashboard &rarr; SQL Editor to create <code className="px-1.5 py-0.5 bg-amber-100 rounded font-mono text-xs">public.enquiries</code> and enable intro-lesson enquiry storage.
                  </p>
                </div>
              </div>
            )}

            {partnershipsMissingTable && (
              <div className="m-6 p-5 bg-amber-50 text-amber-900 rounded-2xl flex items-start border border-amber-200">
                <AlertCircle className="w-5 h-5 mr-3 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <p className="font-bold">Partnership enquiries table not created yet</p>
                  <p className="text-sm mt-1">
                    Run <code className="px-1.5 py-0.5 bg-amber-100 rounded font-mono text-xs">supabase/stage5_partnerships.sql</code> in Supabase Dashboard &rarr; SQL Editor to create <code className="px-1.5 py-0.5 bg-amber-100 rounded font-mono text-xs">public.partnership_enquiries</code> with strict RLS policies.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="m-6 p-4 bg-red-50 text-red-600 rounded-xl flex items-start border border-red-100">
                <AlertCircle className="w-5 h-5 mr-3 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Error loading data</p>
                  <p className="text-sm mt-1">{error}</p>
                  <p className="text-xs mt-2 opacity-80">Make sure you have updated RLS policies in Supabase to allow read/update/delete operations.</p>
                </div>
              </div>
            )}

            {loading ? (
              <div className="p-12 text-center text-slate-400 flex flex-col items-center">
                <RefreshCw className="w-8 h-8 animate-spin mb-4" />
                <p className="font-medium">Loading records...</p>
              </div>
            ) : displayedData.length === 0 && !error && !enquiriesMissingTable && !partnershipsMissingTable ? (
              <div className="p-16 text-center text-slate-400">
                <p className="font-medium text-lg">No records found.</p>
              </div>
            ) : !error && !enquiriesMissingTable && !partnershipsMissingTable ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase text-sm tracking-wider font-bold">
                    {activeTab === 'registrations' && (
                      <>
                        <th className="p-4 pl-6">Parent & Contact</th>
                        <th className="p-4">Student & School</th>
                        <th className="p-4">Subjects</th>
                        <th className="p-4">Fee & Status</th>
                      </>
                    )}
                    {activeTab === 'bookings' && (
                      <>
                        <th className="p-4 pl-6">Parent</th>
                        <th className="p-4">Contact</th>
                        <th className="p-4">Date & Time</th>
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
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.payment_status === 'Contacted'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800';

                    return (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                      {activeTab === 'registrations' && (
                        <>
                          <td className="p-4 pl-6">
                            <div className="font-bold text-slate-900 text-base">{item.parent_name || '—'}</div>
                            <div className="text-base text-slate-700">{item.parent_email || 'No email'}</div>
                            <div className="text-base text-slate-700 font-mono">{item.parent_whatsapp || 'No WhatsApp'} {item.country ? `• ${item.country}` : ''}</div>
                          </td>
                          <td className="p-4">
                            <div className="font-bold text-slate-900 text-base">{item.student_name}</div>
                            <div className="text-base text-slate-700">{item.grade} • {item.school_name}</div>
                            {item.character_focus && (
                              <div className="text-sm text-slate-600 max-w-[220px] truncate mt-0.5">{item.character_focus}</div>
                            )}
                          </td>
                          <td className="p-4 text-sm">
                            <div className="flex flex-wrap gap-1.5 max-w-[220px]">
                              {item.subjects?.map((sub: string, i: number) => (
                                <span key={i} className="px-2.5 py-1 bg-indigo-50 text-indigo-800 font-semibold rounded-md whitespace-nowrap text-sm">{sub}</span>
                              ))}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-mono text-base font-bold text-slate-900">${item.total_monthly_fee}</div>
                            <span className={`inline-block mt-1 px-2.5 py-1 rounded-full text-sm font-bold uppercase tracking-wider ${statusStyle}`}>
                              {item.payment_status || 'Pending'}
                            </span>
                          </td>
                        </>
                      )}
                      {activeTab === 'bookings' && (
                        <>
                          <td className="p-4 pl-6 font-bold text-slate-900 text-base">{item.parent_name}</td>
                          <td className="p-4">
                            <div className="font-medium text-slate-800 text-base">{item.email}</div>
                            <div className="text-base text-slate-700 font-mono">{item.phone}</div>
                          </td>
                          <td className="p-4">
                            <div className="font-medium text-slate-800 text-base">{item.booking_date}</div>
                            <div className="text-base text-slate-700">{item.booking_time}</div>
                          </td>
                        </>
                      )}
                      {activeTab === 'enquiries' && (
                        <>
                          <td className="p-4 pl-6">
                            <div className="font-bold text-slate-900 text-base">{item.parent_name || '—'}</div>
                            <div className="text-base text-slate-700">{item.parent_email || 'No email provided'}</div>
                            <div className="text-base text-slate-700">{item.country || '—'}</div>
                          </td>
                          <td className="p-4">
                            <div className="font-bold text-slate-900 text-base">{item.programme}</div>
                            <div className="text-base text-slate-700">{item.child_grade} • {item.learning_format}</div>
                          </td>
                          <td className="p-4">
                            <div className="text-base text-slate-700 max-w-[260px] line-clamp-2">
                              {item.learning_goals || 'No learning notes added'}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-sm font-bold uppercase tracking-wider ${getEnquiryStatusStyle(item.enquiry_status)}`}>
                              {item.enquiry_status || 'New'}
                            </span>
                            {item.notes && (
                              <div className="text-sm text-slate-700 max-w-[220px] truncate mt-1">{item.notes}</div>
                            )}
                            {item.created_at && (
                              <div className="text-sm text-slate-600 mt-1">
                                {new Date(item.created_at).toLocaleDateString()}
                              </div>
                            )}
                          </td>
                        </>
                      )}
                      {activeTab === 'partnership_enquiries' && (
                        <>
                          <td className="p-4 pl-6">
                            <div className="font-bold text-slate-900 text-base">{item.contact_name || '—'}</div>
                            <div className="text-base font-semibold text-indigo-700">{item.organisation_name || '—'}</div>
                          </td>
                          <td className="p-4">
                            <div className="font-bold text-slate-900 text-base">{item.organisation_type}</div>
                            <div className="text-base text-slate-700">{item.email}</div>
                            <div className="text-base text-slate-700 font-mono">{item.phone}</div>
                          </td>
                          <td className="p-4">
                            <div className="text-base text-slate-700 max-w-[280px] line-clamp-3">
                              {item.enquiry_details || '—'}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-sm font-bold uppercase tracking-wider ${getPartnershipStatusStyle(item.partnership_status)}`}>
                              {item.partnership_status || 'New'}
                            </span>
                            {item.notes && (
                              <div className="text-sm text-slate-700 max-w-[220px] truncate mt-1">{item.notes}</div>
                            )}
                            {item.created_at && (
                              <div className="text-sm text-slate-600 mt-1">
                                {new Date(item.created_at).toLocaleDateString()}
                              </div>
                            )}
                          </td>
                        </>
                      )}
                      <td className="p-4 pr-6 text-right space-x-1 whitespace-nowrap">
                        {activeTab === 'registrations' && hasValidWhatsappLink && (
                          <a
                            href={`https://wa.me/${whatsappDigits}?text=${followUpMessage}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Contact Parent on WhatsApp"
                            className="inline-flex p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors border border-transparent hover:border-emerald-100"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                        )}
                        {activeTab === 'registrations' && item.parent_email && (
                          <a
                            href={`mailto:${encodeURIComponent(item.parent_email)}?subject=${encodeURIComponent(`${BRANDING.fullName} Enrollment - ${item.student_name}`)}`}
                            title="Email Parent"
                            className="inline-flex p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                          >
                            <Mail className="w-4 h-4" />
                          </a>
                        )}
                        {activeTab === 'bookings' && hasValidBookingWhatsapp && (
                          <a
                            href={`https://wa.me/${bookingWhatsappDigits}?text=${bookingFollowUpMessage}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Confirm Booking on WhatsApp"
                            className="inline-flex p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors border border-transparent hover:border-emerald-100"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                        )}
                        {activeTab === 'bookings' && item.email && (
                          <a
                            href={`mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(`${BRANDING.fullName} Consultation - ${item.booking_date || ''}`)}`}
                            title="Email Parent"
                            className="inline-flex p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                          >
                            <Mail className="w-4 h-4" />
                          </a>
                        )}
                        {activeTab === 'enquiries' && item.parent_email && (
                          <a
                            href={`mailto:${encodeURIComponent(item.parent_email)}?subject=${encodeURIComponent(`${BRANDING.name} Free Introductory Lesson - ${item.programme || 'Enquiry'}`)}`}
                            title="Email Parent"
                            className="inline-flex p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                          >
                            <Mail className="w-4 h-4" />
                          </a>
                        )}
                        {activeTab === 'partnership_enquiries' && hasValidPartnerWhatsapp && (
                          <a
                            href={`https://wa.me/${partnerWhatsappDigits}?text=${partnerFollowUpMessage}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Message Partner on WhatsApp"
                            className="inline-flex p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors border border-transparent hover:border-emerald-100"
                          >
                            <Phone className="w-4 h-4" />
                          </a>
                        )}
                        {activeTab === 'partnership_enquiries' && item.email && (
                          <a
                            href={`mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(`${BRANDING.fullName} Partnership Enquiry - ${item.organisation_name || ''}`)}`}
                            title="Email Partner"
                            className="inline-flex p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                          >
                            <Mail className="w-4 h-4" />
                          </a>
                        )}
                        <button 
                          onClick={() => openForm(item)}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100 opacity-70 group-hover:opacity-100"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(item.id, activeTab)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100 opacity-70 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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

      {/* Editor Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-extrabold text-slate-900">
                {editingItem ? 'Edit Record' : 'New Record'}
              </h3>
              <button 
                onClick={closeForm}
                className="p-2 bg-slate-100 text-slate-500 rounded-full hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              {activeTab === 'registrations' ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Parent Name</label>
                      <input name="parent_name" defaultValue={editingItem?.parent_name} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Parent Email</label>
                      <input name="parent_email" type="email" defaultValue={editingItem?.parent_email} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Parent WhatsApp</label>
                      <input name="parent_whatsapp" defaultValue={editingItem?.parent_whatsapp} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Country</label>
                      <input name="country" defaultValue={editingItem?.country || 'United States'} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Student Name</label>
                      <input name="student_name" defaultValue={editingItem?.student_name} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Grade</label>
                      <input name="grade" defaultValue={editingItem?.grade} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                    <label className="block text-base font-bold text-slate-700 mb-2">School Name</label>
                    <input name="school_name" defaultValue={editingItem?.school_name} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                  </div>
                  <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                    <label className="block text-base font-bold text-slate-700 mb-2">Subjects (comma separated)</label>
                    <input name="subjects" defaultValue={editingItem?.subjects?.join(', ')} required className="w-full bg-transparent outline-none font-medium text-slate-900" placeholder="Math, Physics" />
                  </div>
                  <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                    <label className="block text-base font-bold text-slate-700 mb-2">Character Focus Needs</label>
                    <textarea name="character_focus" defaultValue={editingItem?.character_focus} className="w-full bg-transparent outline-none font-medium text-slate-900 resize-none" rows={3}></textarea>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Monthly Fee</label>
                      <input name="total_monthly_fee" type="number" step="0.01" defaultValue={editingItem?.total_monthly_fee} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Payment Status</label>
                      <select name="payment_status" defaultValue={editingItem?.payment_status || 'Pending'} className="w-full bg-transparent outline-none font-medium text-slate-900">
                        <option value="Pending">Pending</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Paid">Paid</option>
                      </select>
                    </div>
                  </div>
                </>
              ) : activeTab === 'bookings' ? (
                <>
                  <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                    <label className="block text-base font-bold text-slate-700 mb-2">Parent Name</label>
                    <input name="parent_name" defaultValue={editingItem?.parent_name} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Email</label>
                      <input name="email" type="email" defaultValue={editingItem?.email} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Phone</label>
                      <input name="phone" defaultValue={editingItem?.phone} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Booking Date</label>
                      <input name="booking_date" type="date" defaultValue={editingItem?.booking_date} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Booking Time</label>
                      <input name="booking_time" type="time" defaultValue={editingItem?.booking_time} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                  </div>
                </>
              ) : activeTab === 'enquiries' ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Parent Name</label>
                      <input name="parent_name" defaultValue={editingItem?.parent_name} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Parent Email</label>
                      <input name="parent_email" type="email" defaultValue={editingItem?.parent_email || ''} className="w-full bg-transparent outline-none font-medium text-slate-900" placeholder="Optional" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Country</label>
                      <select name="country" defaultValue={editingItem?.country || 'United Kingdom'} className="w-full bg-transparent outline-none font-medium text-slate-900">
                        {TARGET_COUNTRIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Child&apos;s Grade</label>
                      <select name="child_grade" defaultValue={editingItem?.child_grade || 'Grade 5'} className="w-full bg-transparent outline-none font-medium text-slate-900">
                        {GRADE_OPTIONS.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Programme</label>
                      <select name="programme" defaultValue={editingItem?.programme || 'Coding / Comp. Sci'} className="w-full bg-transparent outline-none font-medium text-slate-900">
                        {ENQUIRY_PROGRAMME_OPTIONS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Learning Format</label>
                      <select name="learning_format" defaultValue={editingItem?.learning_format || 'One-on-One Tutoring'} className="w-full bg-transparent outline-none font-medium text-slate-900">
                        <option value="One-on-One Tutoring">One-on-One Tutoring</option>
                        <option value="Small-Group Tutoring (3–5 students)">Small-Group Tutoring (3–5 students)</option>
                      </select>
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                    <label className="block text-base font-bold text-slate-700 mb-2">Enquiry Status</label>
                    <select name="enquiry_status" defaultValue={editingItem?.enquiry_status || 'New'} className="w-full bg-transparent outline-none font-medium text-slate-900">
                      {ENQUIRY_STATUSES.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </div>
                  <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                    <label className="block text-base font-bold text-slate-700 mb-2">Learning Goals</label>
                    <textarea name="learning_goals" defaultValue={editingItem?.learning_goals || ''} className="w-full bg-transparent outline-none font-medium text-slate-900 resize-none" rows={2}></textarea>
                  </div>
                  <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                    <label className="block text-base font-bold text-slate-700 mb-2">Admin Follow-up Notes</label>
                    <textarea name="notes" defaultValue={editingItem?.notes || ''} placeholder="E.g. Proposed Tuesday 5pm GMT via WhatsApp..." className="w-full bg-transparent outline-none font-medium text-slate-900 resize-none" rows={3}></textarea>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Contact Name</label>
                      <input name="contact_name" defaultValue={editingItem?.contact_name} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Organisation Name</label>
                      <input name="organisation_name" defaultValue={editingItem?.organisation_name} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Email</label>
                      <input name="email" type="email" defaultValue={editingItem?.email} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Phone Number</label>
                      <input name="phone" defaultValue={editingItem?.phone} required className="w-full bg-transparent outline-none font-medium text-slate-900" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Organisation Type</label>
                      <select name="organisation_type" defaultValue={editingItem?.organisation_type || PARTNERSHIP_ORG_TYPES[0]} className="w-full bg-transparent outline-none font-medium text-slate-900">
                        {PARTNERSHIP_ORG_TYPES.map((type) => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-2 sm:col-span-1 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                      <label className="block text-base font-bold text-slate-700 mb-2">Partnership Status</label>
                      <select name="partnership_status" defaultValue={editingItem?.partnership_status || 'New'} className="w-full bg-transparent outline-none font-medium text-slate-900">
                        {PARTNERSHIP_STATUSES.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                    <label className="block text-base font-bold text-slate-700 mb-2">Enquiry Details</label>
                    <textarea name="enquiry_details" defaultValue={editingItem?.enquiry_details || ''} required className="w-full bg-transparent outline-none font-medium text-slate-900 resize-none" rows={3}></textarea>
                  </div>
                  <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
                    <label className="block text-base font-bold text-slate-700 mb-2">Admin Follow-up Notes</label>
                    <textarea name="notes" defaultValue={editingItem?.notes || ''} placeholder="E.g. Sent school partnership proposal..." className="w-full bg-transparent outline-none font-medium text-slate-900 resize-none" rows={3}></textarea>
                  </div>
                </>
              )}
              
              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={closeForm}
                  className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 flex items-center shadow-lg shadow-indigo-600/30 transition-all hover:-translate-y-0.5"
                >
                  <Check className="w-5 h-5 mr-2" />
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

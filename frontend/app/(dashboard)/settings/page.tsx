'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import { apiGet, apiDelete, getAuthToken } from '../../../lib/api';
import { useToast } from '../../../components/ui/Toast';

export default function SettingsPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [masterCv, setMasterCv] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) {
          router.push('/login');
          return;
        }
        setUser(authUser);

        const token = await getAuthToken();
        const response = await apiGet<{ masterCv: any }>('/cv/active', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        setMasterCv(response?.masterCv || null);
      } catch (error) {
        console.error('Failed to load settings data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  const handleDeleteCv = async () => {
    const confirmDelete = window.confirm('This will delete your master CV and cannot be undone.');
    if (!confirmDelete) return;

    try {
      const { error } = await supabase
        .from('master_cvs')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;

      setMasterCv(null);
      addToast('Master CV deleted successfully', 'success');
    } catch (err: any) {
      console.error(err);
      addToast(err.message || 'Failed to delete master CV', 'error');
    }
  };

  const handleDeleteHistory = async () => {
    const confirmDelete = window.confirm('Are you sure you want to delete all tailoring history? This action cannot be undone.');
    if (!confirmDelete) return;

    try {
      const token = await getAuthToken();
      await apiDelete('/tailor/history/all', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      addToast('All tailoring history deleted successfully', 'success');
    } catch (err: any) {
      console.error(err);
      addToast(err.message || 'Failed to delete history', 'error');
    }
  };

  const handleDownloadData = () => {
    addToast('Coming soon', 'info');
  };

  const handleDeleteAccount = () => {
    addToast('Please contact support to delete your account', 'info');
  };

  if (loading) {
    return (
      <div className="flex-1 min-h-screen flex items-center justify-center p-8 select-none">
        <svg className="animate-spin h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  // Account display logic
  const fullName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User Name';
  const initials = fullName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const isGoogle = user?.app_metadata?.provider === 'google' || 
                   user?.app_metadata?.providers?.includes('google') || 
                   user?.identities?.some((id: any) => id.provider === 'google');

  return (
    <div className="max-w-[1000px] mx-auto px-6 md:px-10 py-8 pb-24 font-sans text-on-surface select-none">
      {/* Page Header */}
      <header className="mb-10">
        <h1 className="text-[28px] leading-[36px] font-bold text-white mb-2">Settings</h1>
        <p className="text-[15px] text-[#9CA3AF]">
          Manage your account preferences, master CV baseline, and data privacy.
        </p>
      </header>

      <div className="space-y-10">
        {/* SECTION 1 — Account */}
        <section>
          <h2 className="font-heading font-bold text-headline-h2 text-white mb-4 tracking-tight flex items-center gap-2">
            <span className="material-symbols-outlined text-[22px] text-primary">account_circle</span>
            Account Settings
          </h2>
          <div className="bg-[#111827] border border-[#1F2937] rounded-[12px] p-6 flex flex-col md:flex-row items-start md:items-center gap-6 relative overflow-hidden group">
            <div className="w-16 h-16 rounded-full bg-surface-container-highest flex items-center justify-center text-primary font-bold text-[20px] select-none border border-outline-variant/30 shrink-0">
              {initials || 'US'}
            </div>
            
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold text-lg text-white leading-none">{fullName}</span>
                {isGoogle && (
                  <span className="px-2 py-0.5 rounded-full bg-white/10 text-white text-[10px] font-medium border border-white/20 flex items-center gap-1.5 font-mono">
                    <svg className="w-3 h-3 text-white fill-current" viewBox="0 0 24 24">
                      <path d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.136 4.114-3.555 0-6.445-2.89-6.445-6.445s2.89-6.445 6.445-6.445c1.782 0 3.32.723 4.434 1.89l3.227-3.228C19.24 2.19 15.99.969 12.24.969c-6.085 0-11 4.915-11 11s4.915 11 11 11c5.962 0 10.612-4.223 10.612-10.612 0-.66-.08-1.29-.21-1.89h-10.4z"/>
                    </svg>
                    Google Account
                  </span>
                )}
              </div>
              <p className="text-sm text-[#9CA3AF] font-mono leading-none">
                {user?.email}
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2 — Master CV */}
        <section>
          <h2 className="font-heading font-bold text-headline-h2 text-white mb-4 tracking-tight flex items-center gap-2">
            <span className="material-symbols-outlined text-[22px] text-primary">description</span>
            Master CV
          </h2>
          <div className="bg-[#111827] border border-[#1F2937] rounded-[12px] p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[#1F2937] pb-4">
              <div>
                <h3 className="font-medium text-white text-base">CV Status</h3>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  Your active CV baseline used by Gemini for tailoring.
                </p>
              </div>
              {masterCv ? (
                <span className="px-2.5 py-0.5 rounded-[4px] bg-secondary/10 text-secondary text-xs font-medium border border-secondary/20 flex items-center gap-1.5 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  Active CV on file
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-[4px] bg-surface-container-highest text-[#9CA3AF] text-xs font-medium border border-outline-variant/30 flex items-center gap-1.5 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#9CA3AF]"></span>
                  No CV uploaded
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Link href="/cv" className="w-full sm:w-auto">
                <button className="btn-primary w-full sm:w-auto text-xs py-2 px-5 font-mono uppercase tracking-wider font-bold">
                  View / Update CV
                </button>
              </Link>
              {masterCv && (
                <button 
                  onClick={handleDeleteCv}
                  className="ghost-button w-full sm:w-auto text-xs py-2 px-5 font-mono uppercase tracking-wider font-bold text-error border border-error/20 hover:bg-error/10 hover:border-error/30 cursor-pointer"
                >
                  Delete master CV
                </button>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 3 — Data & Privacy */}
        <section>
          <h2 className="font-heading font-bold text-headline-h2 text-white mb-4 tracking-tight flex items-center gap-2">
            <span className="material-symbols-outlined text-[22px] text-primary">lock</span>
            Data & Privacy
          </h2>
          <div className="bg-[#111827] border border-[#1F2937] rounded-[12px] p-6 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#1F2937] pb-4 gap-4">
                <div className="max-w-md">
                  <h3 className="font-medium text-white text-base">Export Profile Data</h3>
                  <p className="text-xs text-[#9CA3AF] mt-0.5">
                    Download a copy of all CV parsing and job description tailoring records.
                  </p>
                </div>
                <button 
                  onClick={handleDownloadData}
                  className="ghost-button w-full sm:w-auto text-xs py-2 px-5 font-mono uppercase tracking-wider font-bold cursor-pointer shrink-0"
                >
                  Download my data
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#1F2937] pb-4 gap-4">
                <div className="max-w-md">
                  <h3 className="font-medium text-white text-base">Clear Optimization Records</h3>
                  <p className="text-xs text-[#9CA3AF] mt-0.5">
                    Permanently delete all previous tailored CVs, match scores, and analysis history.
                  </p>
                </div>
                <button 
                  onClick={handleDeleteHistory}
                  className="ghost-button w-full sm:w-auto text-xs py-2 px-5 font-mono uppercase tracking-wider font-bold text-error border border-error/20 hover:bg-error/10 hover:border-error/30 cursor-pointer shrink-0"
                >
                  Delete all tailoring history
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="max-w-md">
                  <h3 className="font-medium text-white text-base">Deactivate Account</h3>
                  <p className="text-xs text-[#9CA3AF] mt-0.5">
                    Close your user account and purge all files and personal profile baselines.
                  </p>
                </div>
                <button 
                  onClick={handleDeleteAccount}
                  className="ghost-button w-full sm:w-auto text-xs py-2 px-5 font-mono uppercase tracking-wider font-bold text-error border border-error/20 hover:bg-error/10 hover:border-error/30 cursor-pointer shrink-0"
                >
                  Delete my account
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4 — About */}
        <section>
          <h2 className="font-heading font-bold text-headline-h2 text-white mb-4 tracking-tight flex items-center gap-2">
            <span className="material-symbols-outlined text-[22px] text-primary">info</span>
            About
          </h2>
          <div className="bg-[#111827] border border-[#1F2937] rounded-[12px] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#1F2937] pb-4">
              <div>
                <h3 className="font-medium text-white text-base">ResuMatch v1.0</h3>
                <p className="text-xs text-[#9CA3AF] mt-0.5">
                  Powered by Gemini 2.5 Flash-Lite · Built with Next.js & Supabase
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono uppercase text-[#9CA3AF] select-none">
              <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
              <span className="opacity-30">|</span>
              <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
              <span className="opacity-30">|</span>
              <a href="#" className="hover:text-primary transition-colors">GitHub</a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

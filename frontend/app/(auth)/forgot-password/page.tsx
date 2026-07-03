'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { supabase } from '../../../lib/supabase';

// Form validation schema
const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/update-password`,
      });

      if (error) throw error;
      setSuccess(true);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to send password reset link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col md:flex-row overflow-hidden bg-background text-on-surface">
      {/* Left Panel (55%) */}
      <div className="hidden md:flex flex-col w-[55%] bg-surface-container-low relative p-10 lg:p-20 justify-center min-h-screen">
        {/* Logo */}
        <div className="absolute top-10 left-10 lg:left-20 flex items-center gap-2">
          {/* Work icon */}
          <svg className="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-8-2h4v2h-4V4zm8 15H4V8h16v11z"/>
          </svg>
          <span className="font-heading font-extrabold text-headline-h3 text-primary tracking-tight">
            ResuMatch
          </span>
        </div>

        <div className="max-w-xl">
          {/* Quote Block */}
          <blockquote className="border-l-[3px] border-primary pl-6 py-2 mb-12 relative">
            <p className="font-heading font-bold text-headline-h2 text-on-surface mb-6 leading-tight">
              "I went from 3% to 78% interview rate after tailoring each application."
            </p>
            <footer className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-surface-container border border-outline-variant overflow-hidden">
                <div 
                  className="w-full h-full bg-cover bg-center" 
                  style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCEtRsjEj2uYdsik1WQ4RdeJg5gFn6N6_HbqNuKjkXlmhI9vBSSCUIRXHPSw_r_V78zSETwg99Ht4DbbAdWh8an_tyvBXnf4GUKoy6q_ODky85gda3_cMstapa9Dd8bt8x8X_H6_-APv1JZ0ZDl6jlW7Y0RVFWwofjrseqaW964DF3o96aThC7BREuAd_zZEEcoZCD_scGcdLySY_cKrqhVK4VgEdP9CzTWtcNJbeBR72fCvb5EbwazqaK9CusN6t3_GYBu5tGR4A')" }}
                ></div>
              </div>
              <div>
                <div className="font-sans font-semibold text-body-base text-on-surface">Priya S.</div>
                <div className="font-sans text-body-small text-on-surface-variant">Product Manager at Stripe</div>
              </div>
            </footer>
          </blockquote>

          {/* Stats */}
          <div className="flex flex-wrap gap-4">
            <div className="bg-surface-container border border-outline-variant rounded px-4 py-2 flex items-center gap-2">
              <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 24 24">
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
              </svg>
              <span className="font-mono text-data-mono text-on-surface">4,200+ users</span>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded px-4 py-2 flex items-center gap-2">
              <svg className="w-4 h-4 text-[#10B981]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
              </svg>
              <span className="font-mono text-data-mono text-on-surface">87% avg ATS score</span>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded px-4 py-2 flex items-center gap-2">
              <svg className="w-4 h-4 text-tertiary" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
              <span className="font-mono text-data-mono text-on-surface">Free forever</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel (45%) */}
      <div className="w-full md:w-[45%] bg-background flex flex-col justify-center items-center min-h-screen relative p-6 border-l border-outline-variant">
        {/* Mobile Logo (Hidden on desktop) */}
        <div className="absolute top-6 left-6 flex md:hidden items-center gap-2">
          <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-8-2h4v2h-4V4zm8 15H4V8h16v11z"/>
          </svg>
          <span className="font-heading font-extrabold text-headline-h3 text-primary tracking-tight text-xl">
            ResuMatch
          </span>
        </div>

        <div className="w-full max-w-[380px] mt-12 md:mt-0">
          {/* Header */}
          <div className="mb-8 text-center md:text-left">
            <h1 className="font-heading font-bold text-headline-h2 text-white mb-2">Reset your password</h1>
            <p className="font-sans text-sm text-on-surface-variant">Enter your email and we'll send you a reset link.</p>
          </div>

          {success ? (
            <div className="bg-secondary/10 border border-secondary/30 rounded-[4px] p-6 text-center flex flex-col items-center gap-4 glow-success text-secondary">
              <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm font-medium leading-relaxed">
                Check your email — we've sent a password reset link.
              </p>
              <Link href="/login" className="w-full mt-2 text-primary hover:underline font-mono text-label-mono font-bold uppercase tracking-widest text-xs">
                ← Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Email */}
              <div>
                <label className="block font-mono text-[13px] uppercase tracking-wider text-on-surface-variant mb-1.5" htmlFor="email">
                  Email
                </label>
                <input 
                  {...register('email')}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-[4px] px-4 py-2.5 text-on-surface font-sans text-body-base focus:outline-none focus:border-primary focus:ring-0 transition-colors" 
                  id="email" 
                  placeholder="you@example.com" 
                  type="email"
                />
                {errors.email && (
                  <p className="text-xs text-error font-mono mt-1">{errors.email.message}</p>
                )}
              </div>

              {errorMsg && (
                <div className="text-xs text-error font-mono leading-normal bg-error/5 p-3 rounded border border-error/20">
                  {errorMsg}
                </div>
              )}

              {/* Submit Button */}
              <button 
                className="w-full h-12 bg-primary hover:brightness-110 hover:shadow-glow text-[#0A0E1A] font-mono text-label-mono font-bold uppercase tracking-widest rounded-[6px] transition-all mt-2 flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-50" 
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <svg className="animate-spin h-4 w-4 text-[#0A0E1A]" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  <>
                    Send Reset Link →
                  </>
                )}
              </button>

              {/* Footer Text */}
              <div className="mt-8 text-center">
                <Link className="text-primary hover:text-primary-fixed transition-colors font-medium hover:underline inline-flex items-center gap-1 text-sm" href="/login">
                  ← Back to sign in
                </Link>
              </div>
            </form>
          )}
        </div>

        {/* Trust Badge */}
        <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center gap-1.5 text-outline">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span className="font-mono text-[10px] uppercase tracking-wider">
            Protected by Supabase Auth. Your data is never sold.
          </span>
        </div>
      </div>
    </div>
  );
}

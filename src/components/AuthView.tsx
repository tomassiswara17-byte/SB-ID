import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowRight, Globe, Lock, MailCheck, ShieldCheck } from 'lucide-react';
import { LANGUAGE_OPTIONS, TranslationDictionary } from '../i18n/translations';
import { isSupabaseConfigured } from '../lib/supabase';
import { supabaseService } from '../lib/supabaseService';
import type { AccountSnapshot, SupportedLanguage } from '../types/sbid';
import { BrandMark } from './BrandMark';

interface AuthViewProps {
  language: SupportedLanguage;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  t: TranslationDictionary;
  onAuthenticated: (snapshot: AccountSnapshot) => void;
  initialError?: string | null;
}

export const AuthView: React.FC<AuthViewProps> = ({
  language,
  onChangeLanguage,
  t,
  onAuthenticated,
  initialError = null,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('Satria Business Co.');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  useEffect(() => {
    if (initialError) {
      setError(initialError);
    }
  }, [initialError]);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);
  const [vaultImgError, setVaultImgError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) return;

    setError(null);
    setConfirmationEmail(null);
    setLoading(true);

    try {
      if (mode === 'register') {
        const res = await supabaseService.signUpWithEmail({
          email,
          password,
          fullName,
          organization,
          preferredLanguage: language,
        });
        if (res.needsEmailConfirmation) {
          setConfirmationEmail(res.email);
        } else {
          onAuthenticated(res.snapshot);
        }
      } else {
        const snapshot = await supabaseService.signInWithEmail({ email, password });
        onAuthenticated(snapshot);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF8F3] text-[#0B1528]">
      {/* Left Architectural Panel */}
      <div className="lg:col-span-5 xl:col-span-6 relative bg-[#0A1529] text-[#FAF8F3] flex flex-col justify-between overflow-hidden min-h-[280px] lg:min-h-screen">
        {!vaultImgError ? (
          <img
            src="/src/assets/images/sb_id_architectural_vault_1795338776591.jpg"
            alt="Satria Business Co. architectural colonnade"
            referrerPolicy="no-referrer"
            onError={() => setVaultImgError(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
        ) : (
          <div
            className="absolute inset-0 bg-gradient-to-br from-[#0A1529] via-[#132648] to-[#08101E]"
            aria-hidden="true"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#071020]/95 via-[#0A1529]/75 to-[#0A1529]/60"
          aria-hidden="true"
        />

        <div className="relative z-10 p-8 sm:p-12 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <BrandMark variant="dark" />
            <div>
              <span className="font-[var(--font-display)] text-2xl font-semibold tracking-tight text-[#FAF8F3] block leading-none">
                {t.brandName}
              </span>
              <span className="text-xs text-[#D6B87C] tracking-wide">
                {t.brandSubtitle}
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 p-8 sm:p-12 max-w-xl mt-auto">
          <p className="text-xs font-medium tracking-wider text-[#D6B87C] mb-3">
            Satria Business Identity Platform
          </p>
          <h1
            className="font-[var(--font-display)] text-3xl sm:text-4xl xl:text-5xl font-semibold leading-[1.12] text-[#FAF8F3] mb-5"
            style={{ textWrap: 'balance' }}
          >
            {t.auth.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#D9DFEA] leading-relaxed mb-8">
            {t.auth.heroBody}
          </p>
          <div className="pt-5 border-t border-[#FAF8F3]/15 flex items-center gap-2.5 text-xs text-[#D6B87C]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{t.auth.heroNote}</span>
          </div>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="lg:col-span-7 xl:col-span-6 flex flex-col justify-between p-6 sm:p-10 lg:p-14 bg-[#FAF8F3]">
        <div className="flex items-center justify-end">
          <label className="inline-flex items-center gap-2 text-xs text-[#4A5568] border border-[#DFD8CA] bg-white rounded-md px-3 py-1.5">
            <Globe className="w-3.5 h-3.5 text-[#8B6D32] shrink-0" />
            <select
              aria-label="Select interface language"
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as SupportedLanguage)}
              className="bg-transparent text-[#0B1528] font-medium focus:outline-none cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeName}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="w-full max-w-md mx-auto my-8">
          {!isSupabaseConfigured && (
            <div
              role="alert"
              className="mb-6 p-4 rounded-md border border-[#B45309]/35 bg-[#FFFBEB] text-[#92400E] flex items-start gap-3"
            >
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <div className="font-semibold text-sm mb-0.5">{t.auth.configMissingTitle}</div>
                <div>{t.auth.configMissingBody}</div>
              </div>
            </div>
          )}

          {/* Segmented Mode Control */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#EDE8DD] rounded-lg mb-8">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setConfirmationEmail(null);
              }}
              className={`py-2 px-4 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#0A1529] text-[#FAF8F3]'
                  : 'text-[#4A5568] hover:text-[#0B1528]'
              }`}
            >
              {t.auth.signInTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
                setConfirmationEmail(null);
              }}
              className={`py-2 px-4 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#0A1529] text-[#FAF8F3]'
                  : 'text-[#4A5568] hover:text-[#0B1528]'
              }`}
            >
              {t.auth.registerTab}
            </button>
          </div>

          <div className="mb-6">
            <h2
              className="font-[var(--font-display)] text-3xl font-semibold text-[#0B1528] mb-1.5"
              style={{ textWrap: 'balance' }}
            >
              {mode === 'login' ? t.auth.signInTitle : t.auth.registerTitle}
            </h2>
            <p className="text-sm text-[#4A5568] leading-relaxed">
              {mode === 'login' ? t.auth.signInSubtitle : t.auth.registerSubtitle}
            </p>
          </div>

          {confirmationEmail && (
            <div
              role="status"
              className="mb-5 p-4 rounded-md border border-[#16A34A]/30 bg-[#F0FDF4] text-sm text-[#166534] flex items-start gap-3"
            >
              <MailCheck className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">{t.auth.emailConfirmTitle}</div>
                <div className="text-xs mt-1 leading-relaxed">
                  {t.auth.emailConfirmBody} ({confirmationEmail})
                </div>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-md border border-[#B91C1C]/25 bg-[#FEF2F2] text-sm text-[#991B1B]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1.5">
                    {t.auth.fullNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!isSupabaseConfigured}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.auth.fullNamePlaceholder}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A] disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1.5">
                    {t.auth.organizationLabel}
                  </label>
                  <input
                    type="text"
                    disabled={!isSupabaseConfigured}
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder={t.auth.organizationPlaceholder}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A] disabled:opacity-50"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                {t.auth.emailLabel}
              </label>
              <input
                type="email"
                required
                disabled={!isSupabaseConfigured}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.auth.emailPlaceholder}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A] disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                {t.auth.passwordLabel}
              </label>
              <input
                type="password"
                required
                minLength={8}
                disabled={!isSupabaseConfigured}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A] disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !isSupabaseConfigured}
              className="w-full mt-2 py-2.5 px-5 bg-[#0A1529] hover:bg-[#132648] text-[#FAF8F3] text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>
                {loading
                  ? t.auth.processing
                  : mode === 'login'
                    ? t.auth.signInSubmit
                    : t.auth.registerSubmit}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" />
            </button>
          </form>
        </div>

        <div className="max-w-md mx-auto w-full pt-4 border-t border-[#E6DFD1] flex items-center gap-2 text-xs text-[#6B7280]">
          <Lock className="w-3.5 h-3.5 text-[#8B6D32] shrink-0" />
          <span>{t.auth.securityFooter}</span>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Laptop, ShieldAlert, ShieldCheck } from 'lucide-react';
import { TranslationDictionary } from '../i18n/translations';
import type { AccountSnapshot } from '../types/sbid';

interface SecurityTabProps {
  snapshot: AccountSnapshot;
  t: TranslationDictionary;
  onUpdatePassword: (newPassword: string) => Promise<void>;
  onSignOutOtherSessions: () => Promise<void>;
}

export const SecurityTab: React.FC<SecurityTabProps> = ({
  snapshot,
  t,
  onUpdatePassword,
  onSignOutOtherSessions,
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [sessionBusy, setSessionBusy] = useState(false);
  const [sessionSuccess, setSessionSuccess] = useState<string | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword !== confirmPassword) {
      setPasswordError(t.security.passwordMismatch);
      return;
    }

    setPasswordBusy(true);
    try {
      await onUpdatePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccess(t.security.passwordUpdated);
    } catch (err: unknown) {
      setPasswordError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setPasswordBusy(false);
    }
  };

  const handleSignOutOthers = async () => {
    setSessionBusy(true);
    setSessionSuccess(null);
    setSessionError(null);
    try {
      await onSignOutOtherSessions();
      setSessionSuccess(t.security.signedOutOthersSuccess);
    } catch (err: unknown) {
      setSessionError(err instanceof Error ? err.message : 'Unable to revoke other sessions.');
    } finally {
      setSessionBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-[var(--font-display)] text-3xl font-semibold text-[#0B1528]">
          {t.security.title}
        </h1>
        <p className="text-sm text-[#4A5568] mt-1">{t.security.subtitle}</p>
      </div>

      {/* Real Supabase MFA Status Card */}
      <section className="bg-white border border-[#E4DDD0] rounded-lg p-6 flex items-start gap-4">
        {snapshot.sessionInfo.mfaFactorCount > 0 ? (
          <ShieldCheck className="w-6 h-6 text-[#15803D] mt-0.5 shrink-0" />
        ) : (
          <ShieldAlert className="w-6 h-6 text-[#B45309] mt-0.5 shrink-0" />
        )}
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-semibold text-[#0B1528]">{t.security.mfaTitle}</h2>
            <span
              className={`text-xs font-medium ${
                snapshot.sessionInfo.mfaFactorCount > 0 ? 'text-[#15803D]' : 'text-[#B45309]'
              }`}
            >
              {snapshot.sessionInfo.mfaFactorCount > 0
                ? `${t.security.mfaEnabledLabel} (${snapshot.sessionInfo.mfaFactorCount})`
                : t.security.mfaDisabledLabel}
            </span>
          </div>
          <p className="text-sm text-[#4A5568] mt-1">{t.security.mfaDesc}</p>
        </div>
      </section>

      {/* Supabase Password Update */}
      <section className="bg-white border border-[#E4DDD0] rounded-lg p-6 space-y-4">
        <div className="flex items-start gap-3">
          <KeyRound className="w-5 h-5 text-[#8B6D32] mt-0.5 shrink-0" />
          <div>
            <h2 className="text-base font-semibold text-[#0B1528]">{t.security.passwordTitle}</h2>
            <p className="text-sm text-[#4A5568] mt-1">{t.security.passwordDescEmail}</p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="pt-2 space-y-4 max-w-xl">
          {passwordSuccess && (
            <div className="p-3 rounded-md bg-[#F0FDF4] border border-[#16A34A]/25 text-xs text-[#166534] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{passwordSuccess}</span>
            </div>
          )}
          {passwordError && (
            <div className="p-3 rounded-md bg-[#FEF2F2] border border-[#B91C1C]/25 text-xs text-[#991B1B]">
              {passwordError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">
                {t.security.newPassword}
              </label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1">
                {t.security.confirmPassword}
              </label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={passwordBusy}
            className="px-4 py-2 bg-[#0A1529] hover:bg-[#132648] text-[#FAF8F3] text-xs font-medium rounded-md disabled:opacity-60 cursor-pointer"
          >
            {t.security.updatePassword}
          </button>
        </form>
      </section>

      {/* Current Supabase Auth Session */}
      <section className="bg-white border border-[#E4DDD0] rounded-lg">
        <div className="p-6 border-b border-[#EDE7DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#0B1528]">{t.security.sessionsTitle}</h2>
            <p className="text-xs text-[#4A5568] mt-1">{t.security.sessionsDesc}</p>
          </div>
          <button
            type="button"
            disabled={sessionBusy}
            onClick={handleSignOutOthers}
            className="px-3.5 py-2 text-xs font-medium border border-[#D8D0C0] hover:border-[#0A1529] text-[#0B1528] rounded-md whitespace-nowrap self-start sm:self-center cursor-pointer disabled:opacity-60"
          >
            {t.security.signOutOthers}
          </button>
        </div>

        <div className="p-6 space-y-4">
          {sessionSuccess && (
            <div className="p-3 rounded-md bg-[#F0FDF4] border border-[#16A34A]/25 text-xs text-[#166534] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{sessionSuccess}</span>
            </div>
          )}
          {sessionError && (
            <div className="p-3 rounded-md bg-[#FEF2F2] border border-[#B91C1C]/25 text-xs text-[#991B1B]">
              {sessionError}
            </div>
          )}

          <div className="flex items-start gap-3">
            <Laptop className="w-4 h-4 text-[#8B6D32] mt-1 shrink-0" />
            <div className="space-y-1">
              <div className="text-sm font-medium text-[#0B1528]">{t.security.currentDevice}</div>
              <div className="text-xs text-[#6B7280] flex flex-wrap items-center gap-2 font-mono tabular-nums">
                <span>
                  {t.security.providerLabel}: {snapshot.sessionInfo.provider}
                </span>
                {snapshot.sessionInfo.lastSignInAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.security.lastSignInLabel}:{' '}
                      {new Date(snapshot.sessionInfo.lastSignInAt).toLocaleString()}
                    </span>
                  </>
                )}
                {snapshot.sessionInfo.expiresAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.security.expiresLabel}:{' '}
                      {new Date(snapshot.sessionInfo.expiresAt * 1000).toLocaleString()}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

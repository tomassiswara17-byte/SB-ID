import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TranslationDictionary } from '../i18n/translations';
import type { AccountSnapshot } from '../types/sbid';

interface ProfileTabProps {
  snapshot: AccountSnapshot;
  t: TranslationDictionary;
  onSaveProfile: (payload: {
    fullName: string;
    displayName: string;
    jobTitle: string;
    organization: string;
    phone: string;
    country: string;
    timezone: string;
    recoveryEmail: string;
  }) => Promise<void>;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ snapshot, t, onSaveProfile }) => {
  const [fullName, setFullName] = useState(snapshot.user.fullName);
  const [displayName, setDisplayName] = useState(snapshot.user.displayName ?? '');
  const [jobTitle, setJobTitle] = useState(snapshot.user.jobTitle ?? '');
  const [organization, setOrganization] = useState(snapshot.user.organization);
  const [phone, setPhone] = useState(snapshot.user.phone ?? '');
  const [country, setCountry] = useState(snapshot.user.country);
  const [timezone, setTimezone] = useState(snapshot.user.timezone);
  const [recoveryEmail, setRecoveryEmail] = useState(snapshot.user.recoveryEmail ?? '');
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(snapshot.user.fullName);
    setDisplayName(snapshot.user.displayName ?? '');
    setJobTitle(snapshot.user.jobTitle ?? '');
    setOrganization(snapshot.user.organization);
    setPhone(snapshot.user.phone ?? '');
    setCountry(snapshot.user.country);
    setTimezone(snapshot.user.timezone);
    setRecoveryEmail(snapshot.user.recoveryEmail ?? '');
  }, [snapshot.user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMessage(null);
    setError(null);
    try {
      await onSaveProfile({
        fullName,
        displayName,
        jobTitle,
        organization,
        phone,
        country,
        timezone,
        recoveryEmail,
      });
      setSavedMessage(t.profile.savedSuccess);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-[var(--font-display)] text-3xl font-semibold text-[#0B1528]">
          {t.profile.title}
        </h1>
        <p className="text-sm text-[#4A5568] mt-1">{t.profile.subtitle}</p>
      </div>

      {/* Immutable Identity Metadata Strip */}
      <div className="bg-white border border-[#E4DDD0] rounded-lg p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <div className="text-xs text-[#6B7280] mb-1">{t.profile.primaryEmail}</div>
          <div className="text-sm font-medium text-[#0B1528] break-all">{snapshot.user.email}</div>
        </div>
        <div>
          <div className="text-xs text-[#6B7280] mb-1">{t.profile.identityProvider}</div>
          <div className="text-sm font-medium text-[#0B1528] capitalize">
            Supabase Auth ({snapshot.sessionInfo.provider})
          </div>
        </div>
        <div>
          <div className="text-xs text-[#6B7280] mb-1">{t.profile.accountId}</div>
          <div className="text-xs font-mono text-[#0B1528] break-all tabular-nums">
            {snapshot.user.id}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E4DDD0] rounded-lg p-6 sm:p-8 space-y-6"
      >
        {savedMessage && (
          <div
            role="status"
            className="p-3.5 rounded-md bg-[#F0FDF4] border border-[#16A34A]/25 text-sm text-[#166534] flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{savedMessage}</span>
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#B91C1C]/25 text-sm text-[#991B1B]"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {t.profile.fullName}
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:bg-white focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {t.profile.displayName}
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:bg-white focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {t.profile.jobTitle}
            </label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Managing Director"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:bg-white focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {t.profile.organization}
            </label>
            <input
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:bg-white focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {t.profile.phone}
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+62 812 0000 0000"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] tabular-nums focus:outline-none focus:bg-white focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {t.profile.recoveryEmail}
            </label>
            <input
              type="email"
              value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:bg-white focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {t.profile.country}
            </label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:bg-white focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {t.profile.timezone}
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:bg-white focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A]"
            >
              <option value="Asia/Jakarta">Asia/Jakarta (WIB, UTC+7)</option>
              <option value="Asia/Singapore">Asia/Singapore (SGT, UTC+8)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST, UTC+4)</option>
              <option value="Europe/London">Europe/London (GMT/BST)</option>
              <option value="Europe/Berlin">Europe/Berlin (CET)</option>
              <option value="America/New_York">America/New_York (ET)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-[#EDE7DA] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-[#0A1529] hover:bg-[#132648] text-[#FAF8F3] text-sm font-medium rounded-md transition-colors disabled:opacity-60 cursor-pointer"
          >
            {saving ? t.profile.saving : t.profile.saveChanges}
          </button>
        </div>
      </form>
    </div>
  );
};

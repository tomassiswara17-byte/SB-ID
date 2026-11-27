import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import { TranslationDictionary } from '../i18n/translations';
import { supabaseService } from '../lib/supabaseService';
import type { AdminDirectoryUser, AdminProductAccessRecord } from '../types/sbid';

interface AdminTabProps {
  t: TranslationDictionary;
  onAccessChanged: () => Promise<void>;
}

export const AdminTab: React.FC<AdminTabProps> = ({ t, onAccessChanged }) => {
  const [records, setRecords] = useState<AdminProductAccessRecord[]>([]);
  const [users, setUsers] = useState<AdminDirectoryUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyRecordId, setBusyRecordId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [email, setEmail] = useState('');
  const [productCode, setProductCode] = useState('');
  const [role, setRole] = useState<'owner' | 'admin' | 'member' | 'viewer'>('member');
  const [ssoEnabled, setSsoEnabled] = useState(true);
  const [search, setSearch] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadRegistry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await supabaseService.adminListProductAccess();
      setRecords(data.records);
      setUsers(data.users);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load product access registry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRegistry();
  }, [loadRegistry]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (item) =>
        item.userEmail.toLowerCase().includes(q) ||
        item.productCode.toLowerCase().includes(q) ||
        item.accessStatus.toLowerCase().includes(q)
    );
  }, [records, search]);

  const handleGrantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setStatusMessage(null);

    try {
      await supabaseService.adminGrantProductAccess({
        email: email.trim().toLowerCase(),
        productCode: productCode.trim().toLowerCase(),
        role,
        ssoEnabled,
      });
      setStatusMessage(t.admin.grantSuccess);
      setProductCode('');
      await Promise.all([loadRegistry(), onAccessChanged()]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to grant product access.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevoke = async (record: AdminProductAccessRecord) => {
    setBusyRecordId(record.id);
    setError(null);
    setStatusMessage(null);
    try {
      await supabaseService.adminRevokeProductAccess({
        recordId: record.id,
        email: record.userEmail.includes('@') ? record.userEmail : undefined,
        productCode: record.productCode,
      });
      setStatusMessage(t.admin.revokeSuccess);
      await Promise.all([loadRegistry(), onAccessChanged()]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to revoke product access.');
    } finally {
      setBusyRecordId(null);
    }
  };

  const handleActivate = async (record: AdminProductAccessRecord) => {
    setBusyRecordId(record.id);
    setError(null);
    setStatusMessage(null);
    try {
      await supabaseService.adminGrantProductAccess({
        email: record.userEmail.includes('@') ? record.userEmail : record.userId,
        productCode: record.productCode,
        role:
          record.role === 'owner' ||
          record.role === 'admin' ||
          record.role === 'viewer'
            ? record.role
            : 'member',
        ssoEnabled: true,
      });
      setStatusMessage(t.admin.grantSuccess);
      await Promise.all([loadRegistry(), onAccessChanged()]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to activate product access.');
    } finally {
      setBusyRecordId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-3xl font-semibold text-[#0B1528]">
            {t.admin.title}
          </h1>
          <p className="text-sm text-[#4A5568] mt-1">{t.admin.subtitle}</p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={loadRegistry}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-white border border-[#D8D0C0] hover:border-[#0A1529] text-[#0B1528] rounded-md whitespace-nowrap self-start sm:self-auto shrink-0 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#8B6D32] ${loading ? 'animate-spin' : ''}`} />
          <span>{t.admin.refreshButton}</span>
        </button>
      </div>

      {/* Admin Governance Notice */}
      <div className="bg-[#0A1529] text-[#FAF8F3] rounded-lg p-5 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-[#D6B87C] mt-0.5 shrink-0" />
        <p className="text-xs sm:text-sm text-[#E2E8F0] leading-relaxed">
          {t.admin.governanceNotice}
        </p>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="p-3.5 rounded-md bg-[#F0FDF4] border border-[#16A34A]/25 text-sm text-[#166534] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-md bg-[#FEF2F2] border border-[#B91C1C]/25 text-sm text-[#991B1B] flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Grant Product Access Form */}
      <section className="bg-white border border-[#E4DDD0] rounded-lg p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-[#0B1528]">{t.admin.grantSectionTitle}</h2>
          <p className="text-xs text-[#4A5568] mt-1">{t.admin.grantSectionDesc}</p>
        </div>

        <form onSubmit={handleGrantSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {t.admin.userEmailLabel}
            </label>
            <input
              type="email"
              required
              list="sb-id-registered-users"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.admin.userEmailPlaceholder}
              className="w-full px-3.5 py-2.5 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:bg-white focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A]"
            />
            {users.length > 0 && (
              <datalist id="sb-id-registered-users">
                {users.map((u) => (
                  <option key={u.id} value={u.email}>
                    {u.fullName ? `${u.fullName} (${u.email})` : u.email}
                  </option>
                ))}
              </datalist>
            )}
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {t.admin.productCodeLabel}
            </label>
            <input
              type="text"
              required
              pattern="[A-Za-z0-9][A-Za-z0-9_-]{1,63}"
              value={productCode}
              onChange={(e) => setProductCode(e.target.value)}
              placeholder={t.admin.productCodePlaceholder}
              className="w-full px-3.5 py-2.5 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm font-mono text-[#0B1528] focus:outline-none focus:bg-white focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {t.admin.roleLabel}
            </label>
            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value as 'owner' | 'admin' | 'member' | 'viewer')
              }
              className="w-full px-3 py-2.5 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-sm text-[#0B1528] focus:outline-none focus:bg-white focus:border-[#0A1529] focus:ring-1 focus:ring-[#C6A25A]"
            >
              <option value="member">member</option>
              <option value="admin">admin</option>
              <option value="owner">owner</option>
              <option value="viewer">viewer</option>
            </select>
          </div>

          <div className="md:col-span-3 flex flex-col sm:flex-row md:flex-col lg:flex-row lg:items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[#374151] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={ssoEnabled}
                onChange={(e) => setSsoEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#0A1529] rounded border-[#D8D0C0]"
              />
              <span>{t.admin.ssoEnabledLabel}</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#0A1529] hover:bg-[#132648] text-[#FAF8F3] text-xs font-medium rounded-md transition-colors whitespace-nowrap disabled:opacity-60 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#D6B87C]" />
              <span>{submitting ? t.admin.granting : t.admin.grantButton}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Product Access Registry Table */}
      <section className="bg-white border border-[#E4DDD0] rounded-lg overflow-hidden">
        <div className="p-6 border-b border-[#EDE7DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0B1528]">{t.admin.registryTitle}</h2>
            <p className="text-xs text-[#4A5568] mt-1">{t.admin.registryDesc}</p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#6B7280] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.admin.searchPlaceholder}
              className="w-full ps-9 pe-3 py-2 bg-[#FAF8F3] border border-[#D8D0C0] rounded-md text-xs text-[#0B1528] focus:outline-none focus:bg-white focus:border-[#0A1529]"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-[#6B7280]">...</div>
        ) : records.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-10 h-10 rounded-md bg-[#FAF6EC] border border-[#C6A25A]/40 flex items-center justify-center mx-auto mb-3">
              <ShieldOff className="w-5 h-5 text-[#8B6D32]" />
            </div>
            <p className="text-sm text-[#4A5568]">{t.admin.emptyState}</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6B7280]">
            {t.admin.filterEmptyState}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-[#FAF8F3] border-b border-[#EDE7DA] text-xs font-medium text-[#4A5568]">
                  <th className="py-3.5 px-5 text-start">{t.admin.colUserEmail}</th>
                  <th className="py-3.5 px-5 text-start">{t.admin.colProductCode}</th>
                  <th className="py-3.5 px-5 text-start">{t.admin.colAccessStatus}</th>
                  <th className="py-3.5 px-5 text-start">{t.admin.colGrantedDate}</th>
                  <th className="py-3.5 px-5 text-end">{t.admin.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE7DA] text-sm">
                {filteredRecords.map((record) => {
                  const isActive = record.accessStatus === 'active';
                  const isBusy = busyRecordId === record.id;
                  const statusColor = isActive
                    ? 'text-[#15803D]'
                    : record.accessStatus === 'revoked' || record.accessStatus === 'restricted'
                      ? 'text-[#B91C1C]'
                      : 'text-[#B45309]';

                  const grantedFormatted = record.grantedAt
                    ? new Date(record.grantedAt).toLocaleString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '—';

                  return (
                    <tr key={record.id} className="hover:bg-[#FAF8F3]/60 transition-colors">
                      <td className="py-4 px-5">
                        <div className="font-medium text-[#0B1528]">{record.userEmail}</div>
                        <div className="text-xs text-[#6B7280] capitalize mt-0.5">{record.role}</div>
                      </td>
                      <td className="py-4 px-5 font-mono text-xs text-[#0B1528]">
                        {record.productCode}
                      </td>
                      <td className={`py-4 px-5 text-xs font-medium capitalize ${statusColor}`}>
                        {record.accessStatus}
                      </td>
                      <td className="py-4 px-5 text-xs text-[#4A5568] tabular-nums">
                        {grantedFormatted}
                      </td>
                      <td className="py-4 px-5 text-end">
                        {isActive ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRevoke(record)}
                            className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#B91C1C]/30 text-[#991B1B] hover:bg-[#FEF2F2] transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {t.admin.revokeButton}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleActivate(record)}
                            className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#D8D0C0] text-[#0B1528] hover:border-[#0A1529] transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {t.admin.regrantButton}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

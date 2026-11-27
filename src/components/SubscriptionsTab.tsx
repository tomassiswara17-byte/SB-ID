import React from 'react';
import { Info } from 'lucide-react';
import { TranslationDictionary } from '../i18n/translations';
import type { AccountSnapshot } from '../types/sbid';

interface SubscriptionsTabProps {
  snapshot: AccountSnapshot;
  t: TranslationDictionary;
}

export const SubscriptionsTab: React.FC<SubscriptionsTabProps> = ({ snapshot, t }) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[var(--font-display)] text-3xl font-semibold text-[#0B1528]">
          {t.subscriptions.title}
        </h1>
        <p className="text-sm text-[#4A5568] mt-1">{t.subscriptions.subtitle}</p>
      </div>

      {/* Explicit Transparency Notice — Read-Only under RLS */}
      <div className="bg-[#F6F2E9] border border-[#C6A25A]/45 rounded-lg p-5 flex items-start gap-3.5">
        <Info className="w-5 h-5 text-[#8B6D32] mt-0.5 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-[#0B1528]">
            {t.subscriptions.providerNoticeTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#4A5568] mt-1 leading-relaxed">
            {t.subscriptions.providerNoticeBody}
          </p>
        </div>
      </div>

      {snapshot.subscriptions.length === 0 ? (
        <div className="bg-white border border-[#E4DDD0] rounded-lg p-10 text-center text-sm text-[#6B7280]">
          {t.subscriptions.emptyState}
        </div>
      ) : (
        <div className="bg-white border border-[#E4DDD0] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-[#E4DDD0] bg-[#FAF8F3] text-xs font-medium text-[#4A5568]">
                  <th className="py-3.5 px-5 text-start whitespace-nowrap">
                    {t.subscriptions.colApplication}
                  </th>
                  <th className="py-3.5 px-5 text-start whitespace-nowrap">
                    {t.subscriptions.colPlan}
                  </th>
                  <th className="py-3.5 px-5 text-start whitespace-nowrap">
                    {t.subscriptions.colTier}
                  </th>
                  <th className="py-3.5 px-5 text-end whitespace-nowrap">
                    {t.subscriptions.colSeats}
                  </th>
                  <th className="py-3.5 px-5 text-start whitespace-nowrap">
                    {t.subscriptions.colProvider}
                  </th>
                  <th className="py-3.5 px-5 text-start whitespace-nowrap">
                    {t.subscriptions.colReference}
                  </th>
                  <th className="py-3.5 px-5 text-start whitespace-nowrap">
                    {t.subscriptions.colStatus}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE7DA] text-sm">
                {snapshot.subscriptions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-[#FAF8F3]/60 transition-colors">
                    <td className="py-3.5 px-5 font-medium text-[#0B1528] whitespace-nowrap">
                      {sub.appName}
                    </td>
                    <td className="py-3.5 px-5 text-[#0B1528] whitespace-nowrap">{sub.planName}</td>
                    <td className="py-3.5 px-5 text-[#4A5568] capitalize whitespace-nowrap">
                      {sub.licenseTier}
                    </td>
                    <td className="py-3.5 px-5 text-end font-mono tabular-nums text-[#0B1528]">
                      {sub.seatsAllocated}
                    </td>
                    <td className="py-3.5 px-5 text-[#4A5568] whitespace-nowrap">
                      {sub.billingProvider === 'internal_grant'
                        ? t.subscriptions.providerInternal
                        : sub.billingProvider === 'not_configured'
                          ? t.subscriptions.providerNotConfigured
                          : sub.billingProvider}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-xs text-[#4A5568] tabular-nums whitespace-nowrap">
                      {sub.licenseReference || t.subscriptions.noReference}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <span
                        className={`text-xs font-medium ${
                          sub.status === 'active' ? 'text-[#15803D]' : 'text-[#6B7280]'
                        }`}
                      >
                        {sub.status === 'active'
                          ? t.subscriptions.statusActive
                          : sub.status === 'not_linked'
                            ? t.subscriptions.statusNotLinked
                            : sub.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

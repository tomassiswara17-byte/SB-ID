import React, { useState } from 'react';
import { Check, Copy, Database, Layers, Shield } from 'lucide-react';
import { TranslationDictionary } from '../i18n/translations';

interface ArchitectureTabProps {
  t: TranslationDictionary;
}

const RLS_BLUEPRINT_SQL = `alter table public.sb_profiles enable row level security;
alter table public.sb_user_product_access enable row level security;
alter table public.sb_subscriptions enable row level security;

create policy "sb_profiles_select_own"
  on public.sb_profiles for select to authenticated
  using (auth.uid() = id);

create policy "sb_product_access_select_own"
  on public.sb_user_product_access for select to authenticated
  using (auth.uid() = user_id);

create policy "sb_subscriptions_select_own"
  on public.sb_subscriptions for select to authenticated
  using (auth.uid() = user_id);`;

const ACTIVE_TABLES = [
  {
    name: 'public.sb_profiles',
    scope: 'Authenticated user directory profile & preferred language (SELECT/UPDATE own row)',
  },
  {
    name: 'public.sb_user_product_access',
    scope: 'Assigned ecosystem products & roles (Read-only SELECT under RLS)',
  },
  {
    name: 'public.sb_subscriptions',
    scope: 'Active license tiers & entitlements (Read-only SELECT under RLS)',
  },
];

export const ArchitectureTab: React.FC<ArchitectureTabProps> = ({ t }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(RLS_BLUEPRINT_SQL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-[var(--font-display)] text-3xl font-semibold text-[#0B1528]">
          {t.architecture.title}
        </h1>
        <p className="text-sm text-[#4A5568] mt-1">{t.architecture.subtitle}</p>
      </div>

      {/* Separation of Concerns */}
      <section className="bg-white border border-[#E4DDD0] rounded-lg p-6 flex items-start gap-4">
        <Layers className="w-5 h-5 text-[#8B6D32] mt-0.5 shrink-0" />
        <div>
          <h2 className="text-base font-semibold text-[#0B1528]">
            {t.architecture.separationTitle}
          </h2>
          <p className="text-sm text-[#4A5568] mt-1.5 leading-relaxed">
            {t.architecture.separationBody}
          </p>
        </div>
      </section>

      {/* Connected Supabase Tables */}
      <section className="bg-white border border-[#E4DDD0] rounded-lg">
        <div className="p-6 border-b border-[#EDE7DA] flex items-center gap-2.5">
          <Database className="w-4 h-4 text-[#8B6D32]" />
          <h2 className="text-base font-semibold text-[#0B1528]">{t.architecture.tablesTitle}</h2>
        </div>
        <div className="divide-y divide-[#EDE7DA]">
          {ACTIVE_TABLES.map((tbl) => (
            <div
              key={tbl.name}
              className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <span className="font-mono text-xs font-medium text-[#0A1529]">{tbl.name}</span>
              <span className="text-xs text-[#4A5568]">{tbl.scope}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Supabase RLS SQL Preview */}
      <section className="bg-[#0A1529] text-[#FAF8F3] rounded-lg overflow-hidden">
        <div className="p-6 border-b border-[#FAF8F3]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-[#D6B87C] mt-0.5 shrink-0" />
            <div>
              <h2 className="text-base font-semibold text-[#FAF8F3]">{t.architecture.rlsTitle}</h2>
              <p className="text-xs text-[#CBD5E1] mt-1">{t.architecture.rlsBody}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#C6A25A]/50 text-[#E9DEC3] hover:bg-[#132648] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? t.architecture.copiedSql : t.architecture.copySql}</span>
          </button>
        </div>

        <pre className="p-6 text-xs font-mono text-[#E2E8F0] overflow-x-auto leading-relaxed">
          <code>{RLS_BLUEPRINT_SQL}</code>
        </pre>
      </section>
    </div>
  );
};

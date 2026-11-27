import React, { useState } from 'react';
import { Check, CheckCircle2, Globe } from 'lucide-react';
import { LANGUAGE_OPTIONS, TranslationDictionary } from '../i18n/translations';
import type { SupportedLanguage } from '../types/sbid';

interface PreferencesTabProps {
  currentLanguage: SupportedLanguage;
  t: TranslationDictionary;
  onSelectLanguage: (lang: SupportedLanguage) => Promise<void>;
}

export const PreferencesTab: React.FC<PreferencesTabProps> = ({
  currentLanguage,
  t,
  onSelectLanguage,
}) => {
  const [savingLang, setSavingLang] = useState<SupportedLanguage | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleChoose = async (code: SupportedLanguage) => {
    if (code === currentLanguage) return;
    setSavingLang(code);
    setSavedNotice(null);
    try {
      await onSelectLanguage(code);
      setSavedNotice(t.preferences.saveSuccess);
    } finally {
      setSavingLang(null);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-[var(--font-display)] text-3xl font-semibold text-[#0B1528]">
          {t.preferences.title}
        </h1>
        <p className="text-sm text-[#4A5568] mt-1">{t.preferences.subtitle}</p>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="p-3.5 rounded-md bg-[#F0FDF4] border border-[#16A34A]/25 text-sm text-[#166534] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <section className="bg-white border border-[#E4DDD0] rounded-lg p-6 sm:p-8 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-[#EDE7DA] pb-4">
          <div>
            <h2 className="text-base font-semibold text-[#0B1528]">
              {t.preferences.languageSectionTitle}
            </h2>
            <p className="text-xs text-[#4A5568] mt-1">{t.preferences.languageSectionDesc}</p>
          </div>
          <Globe className="w-5 h-5 text-[#8B6D32] shrink-0" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {LANGUAGE_OPTIONS.map((opt) => {
            const isActive = currentLanguage === opt.code;
            const isSaving = savingLang === opt.code;

            return (
              <button
                key={opt.code}
                type="button"
                disabled={Boolean(savingLang)}
                onClick={() => handleChoose(opt.code)}
                className={`text-start p-4 rounded-md border transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                  isActive
                    ? 'border-[#0A1529] bg-[#FAF6EC]'
                    : 'border-[#E4DDD0] bg-white hover:border-[#C6A25A]'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-[#0B1528]">{opt.nativeName}</div>
                  <div className="mt-1 text-xs text-[#6B7280] flex items-center gap-1.5">
                    <span>{opt.englishName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono uppercase">{opt.code}</span>
                    {opt.dir === 'rtl' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">RTL</span>
                      </>
                    )}
                  </div>
                </div>
                {isActive ? (
                  <Check className="w-4 h-4 text-[#0A1529] shrink-0 mt-0.5" />
                ) : isSaving ? (
                  <span className="text-xs text-[#8B6D32]">...</span>
                ) : null}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[#6B7280] pt-2">{t.preferences.rtlNotice}</p>
      </section>
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CreditCard,
  Globe,
  Grid,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { AdminTab } from './components/AdminTab';
import { ArchitectureTab } from './components/ArchitectureTab';
import { AuthView } from './components/AuthView';
import { BrandMark } from './components/BrandMark';
import { DashboardTab, OverviewTab } from './components/OverviewTab';
import { PreferencesTab } from './components/PreferencesTab';
import { ProductsTab } from './components/ProductsTab';
import { ProfileTab } from './components/ProfileTab';
import { SecurityTab } from './components/SecurityTab';
import { SubscriptionsTab } from './components/SubscriptionsTab';
import { LANGUAGE_OPTIONS, TRANSLATIONS, getLanguageMeta } from './i18n/translations';
import { supabase } from './lib/supabase';
import { supabaseService } from './lib/supabaseService';
import type { AccountSnapshot, SupportedLanguage } from './types/sbid';

export default function App() {
  const [snapshot, setSnapshot] = useState<AccountSnapshot | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authRedirectError, setAuthRedirectError] = useState<string | null>(null);

  const t = useMemo(() => TRANSLATIONS[language], [language]);

  useEffect(() => {
    const meta = getLanguageMeta(language);
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
  }, [language]);

  useEffect(() => {
    if (!isAdmin && activeTab === 'admin') {
      setActiveTab('overview');
    }
  }, [isAdmin, activeTab]);

  const refreshActiveSession = useCallback(async () => {
    if (!supabase) return;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      setSnapshot(null);
      setIsAdmin(false);
      return;
    }
    const [next, adminStatus] = await Promise.all([
      supabaseService.loadAccountSnapshot(session),
      supabaseService.checkAdminEligibility(session),
    ]);
    setSnapshot(next);
    setIsAdmin(adminStatus);
    setLanguage(next.user.preferredLanguage);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setInitializing(false);
      return;
    }

    let active = true;

    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const redirectErrorDesc =
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      searchParams.get('error') ||
      hashParams.get('error');
    const hasCallbackParams =
      searchParams.has('code') ||
      searchParams.has('error') ||
      hashParams.has('access_token') ||
      hashParams.has('error');

    if (redirectErrorDesc) {
      setAuthRedirectError(redirectErrorDesc);
    }

    supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        if (!active) return;
        if (session) {
          try {
            const [data, adminStatus] = await Promise.all([
              supabaseService.loadAccountSnapshot(session),
              supabaseService.checkAdminEligibility(session),
            ]);
            if (!active) return;
            setSnapshot(data);
            setIsAdmin(adminStatus);
            setLanguage(data.user.preferredLanguage);
            setAuthRedirectError(null);
          } catch {
            setSnapshot(null);
            setIsAdmin(false);
          }
        }
        if (hasCallbackParams) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      })
      .finally(() => {
        if (active) setInitializing(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT' || !session) {
        setSnapshot(null);
        setIsAdmin(false);
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        Promise.all([
          supabaseService.loadAccountSnapshot(session),
          supabaseService.checkAdminEligibility(session),
        ])
          .then(([data, adminStatus]) => {
            if (!active) return;
            setSnapshot(data);
            setIsAdmin(adminStatus);
            setLanguage(data.user.preferredLanguage);
          })
          .catch(() => {
            // Leave existing state intact on transient refresh errors
          });
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleAuthenticated = async (nextSnapshot: AccountSnapshot) => {
    setSnapshot(nextSnapshot);
    setLanguage(nextSnapshot.user.preferredLanguage);
    setActiveTab('overview');
    if (supabase) {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const adminStatus = await supabaseService.checkAdminEligibility(session);
      setIsAdmin(adminStatus);
    }
  };

  const handleSignOut = async () => {
    try {
      await supabaseService.signOut('local');
    } catch {
      // Clear local UI state even if network request fails
    }
    setSnapshot(null);
    setIsAdmin(false);
    setActiveTab('overview');
    setMobileMenuOpen(false);
  };

  const handleChangeLanguage = async (nextLang: SupportedLanguage) => {
    setLanguage(nextLang);
    if (snapshot) {
      await supabaseService.updatePreferredLanguage(snapshot.user.id, nextLang);
      await refreshActiveSession();
    }
  };

  const handleSaveProfile = async (payload: {
    fullName: string;
    displayName: string;
    jobTitle: string;
    organization: string;
    phone: string;
    country: string;
    timezone: string;
    recoveryEmail: string;
  }) => {
    if (!snapshot) return;
    await supabaseService.updateProfile(snapshot.user.id, payload);
    await refreshActiveSession();
  };

  const handleUpdatePassword = async (newPassword: string) => {
    await supabaseService.updatePassword(newPassword);
  };

  const handleSignOutOtherSessions = async () => {
    await supabaseService.signOut('others');
  };

  if (initializing) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-[#4A5568]">
          <BrandMark variant="light" size="sm" />
          <span className="font-[var(--font-display)] text-lg font-semibold text-[#0B1528]">
            SB ID
          </span>
        </div>
      </div>
    );
  }

  if (!snapshot) {
    return (
      <AuthView
        language={language}
        onChangeLanguage={handleChangeLanguage}
        t={t}
        onAuthenticated={handleAuthenticated}
        initialError={authRedirectError}
      />
    );
  }

  const navItems: {
    id: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: t.nav.overview, icon: LayoutDashboard },
    { id: 'profile', label: t.nav.profile, icon: User },
    { id: 'products', label: t.nav.products, icon: Grid },
    { id: 'subscriptions', label: t.nav.subscriptions, icon: CreditCard },
    { id: 'preferences', label: t.nav.preferences, icon: Globe },
    { id: 'security', label: t.nav.security, icon: Shield },
    { id: 'architecture', label: t.nav.architecture, icon: Layers },
    ...(isAdmin ? [{ id: 'admin' as const, label: t.nav.admin, icon: ShieldCheck }] : []),
  ];

  const activeNavLabel = navItems.find((item) => item.id === activeTab)?.label ?? t.nav.overview;

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#0B1528] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] lg:flex-col bg-[#0A1529] text-[#FAF8F3] border-e border-[#18294A] shrink-0">
        <div className="p-6 border-b border-[#FAF8F3]/10 flex items-center gap-3">
          <BrandMark variant="dark" size="sm" />
          <div className="min-w-0">
            <div className="font-[var(--font-display)] text-xl font-semibold tracking-tight text-[#FAF8F3] leading-none">
              {t.brandName}
            </div>
            <div className="text-[11px] text-[#D6B87C] mt-1 truncate">{t.brandSubtitle}</div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1" aria-label="SB ID Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#132648] text-[#FAF8F3] font-medium border border-[#C6A25A]/35'
                    : 'text-[#CBD5E1] hover:text-[#FAF8F3] hover:bg-[#10203D]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#D6B87C]' : 'text-[#94A3B8]'}`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#FAF8F3]/10">
          <div className="px-3 py-2 mb-2">
            <div className="text-xs font-medium text-[#FAF8F3] truncate">
              {snapshot.user.fullName}
            </div>
            <div className="text-[11px] text-[#94A3B8] truncate">{snapshot.user.email}</div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-[#E2E8F0] hover:bg-[#132648] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-[#D6B87C] shrink-0" />
            <span>{t.nav.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#071020]/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[82vw] bg-[#0A1529] text-[#FAF8F3] flex flex-col h-full">
            <div className="p-5 border-b border-[#FAF8F3]/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BrandMark variant="dark" size="sm" />
                <span className="font-[var(--font-display)] text-lg font-semibold text-[#FAF8F3]">
                  {t.brandName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-[#CBD5E1] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#132648] text-[#FAF8F3] font-medium'
                        : 'text-[#CBD5E1] hover:text-[#FAF8F3]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-[#D6B87C]" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#FAF8F3]/10">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-[#E2E8F0] hover:bg-[#132648] cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-[#D6B87C]" />
                <span>{t.nav.signOut}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-[#FAF8F3]/95 backdrop-blur-sm border-b border-[#E4DDD0] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 text-[#0B1528] rounded-md hover:bg-[#EDE8DD] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-[#6B7280] hidden sm:inline whitespace-nowrap">
                {t.nav.identityScope}
              </span>
              <span className="text-[#D8D0C0] hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-[#0B1528] truncate">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label className="inline-flex items-center gap-1.5 text-xs text-[#4A5568] border border-[#D8D0C0] bg-white rounded-md px-2.5 py-1.5">
              <Globe className="w-3.5 h-3.5 text-[#8B6D32] shrink-0" />
              <select
                aria-label="Interface language"
                value={language}
                onChange={(e) => handleChangeLanguage(e.target.value as SupportedLanguage)}
                className="bg-transparent text-[#0B1528] font-medium focus:outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeName}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={handleSignOut}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B1528] border border-[#D8D0C0] bg-white hover:border-[#0A1529] rounded-md whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#8B6D32]" />
              <span>{t.nav.signOut}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewTab snapshot={snapshot} t={t} onNavigate={setActiveTab} />
          )}
          {activeTab === 'profile' && (
            <ProfileTab snapshot={snapshot} t={t} onSaveProfile={handleSaveProfile} />
          )}
          {activeTab === 'products' && (
            <ProductsTab snapshot={snapshot} t={t} onRefresh={refreshActiveSession} />
          )}
          {activeTab === 'subscriptions' && <SubscriptionsTab snapshot={snapshot} t={t} />}
          {activeTab === 'preferences' && (
            <PreferencesTab
              currentLanguage={language}
              t={t}
              onSelectLanguage={handleChangeLanguage}
            />
          )}
          {activeTab === 'security' && (
            <SecurityTab
              snapshot={snapshot}
              t={t}
              onUpdatePassword={handleUpdatePassword}
              onSignOutOtherSessions={handleSignOutOtherSessions}
            />
          )}
          {activeTab === 'architecture' && <ArchitectureTab t={t} />}
          {isAdmin && activeTab === 'admin' && (
            <AdminTab t={t} onAccessChanged={refreshActiveSession} />
          )}
        </main>
      </div>
    </div>
  );
}

import type { SupportedLanguage } from '../types/sbid';

export interface LanguageOption {
  code: SupportedLanguage;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
  regionLabel: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr', regionLabel: 'Global Default' },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', dir: 'ltr', regionLabel: 'Southeast Asia' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr', regionLabel: 'Europe & Americas' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr', regionLabel: 'Europe & Africa' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', dir: 'ltr', regionLabel: 'DACH Region' },
  { code: 'zh', nativeName: '简体中文', englishName: 'Chinese', dir: 'ltr', regionLabel: 'East Asia' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl', regionLabel: 'Middle East & North Africa' },
];

export interface TranslationDictionary {
  brandName: string;
  brandSubtitle: string;
  auth: {
    heroTitle: string;
    heroBody: string;
    heroNote: string;
    signInTab: string;
    registerTab: string;
    signInTitle: string;
    signInSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    organizationLabel: string;
    organizationPlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    signInSubmit: string;
    registerSubmit: string;
    processing: string;
    securityFooter: string;
    emailConfirmTitle: string;
    emailConfirmBody: string;
    configMissingTitle: string;
    configMissingBody: string;
  };
  nav: {
    overview: string;
    profile: string;
    products: string;
    subscriptions: string;
    preferences: string;
    security: string;
    architecture: string;
    admin: string;
    signOut: string;
    identityScope: string;
  };
  overview: {
    welcomePrefix: string;
    subtitle: string;
    uidLabel: string;
    connectedApps: string;
    activeLicenses: string;
    sessionStatus: string;
    sessionActive: string;
    securityPosture: string;
    mfaProtected: string;
    mfaNotEnrolled: string;
    ecosystemAppsTitle: string;
    ecosystemAppsDesc: string;
    manageAllApps: string;
    subscriptionsTitle: string;
    subscriptionsDesc: string;
    viewSubscriptions: string;
    launchApp: string;
    ssoReady: string;
    ssoPaused: string;
    noProductsYet: string;
    noSubscriptionsYet: string;
  };
  profile: {
    title: string;
    subtitle: string;
    fullName: string;
    displayName: string;
    jobTitle: string;
    organization: string;
    phone: string;
    country: string;
    timezone: string;
    recoveryEmail: string;
    primaryEmail: string;
    identityProvider: string;
    accountId: string;
    saveChanges: string;
    saving: string;
    savedSuccess: string;
  };
  products: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterActive: string;
    filterPending: string;
    rlsNotice: string;
    roleLabel: string;
    ssoLabel: string;
    statusActive: string;
    statusRestricted: string;
    statusRevoked: string;
    statusPending: string;
    launchSso: string;
    neverAccessed: string;
    lastAccessed: string;
    refreshAccess: string;
    emptyTitle: string;
    emptyState: string;
    filterEmptyState: string;
    clearFilters: string;
  };
  subscriptions: {
    title: string;
    subtitle: string;
    providerNoticeTitle: string;
    providerNoticeBody: string;
    colApplication: string;
    colPlan: string;
    colTier: string;
    colSeats: string;
    colProvider: string;
    colReference: string;
    colStatus: string;
    providerInternal: string;
    providerNotConfigured: string;
    statusActive: string;
    statusNotLinked: string;
    noReference: string;
    emptyState: string;
  };
  preferences: {
    title: string;
    subtitle: string;
    languageSectionTitle: string;
    languageSectionDesc: string;
    activeLanguage: string;
    rtlNotice: string;
    saveSuccess: string;
  };
  security: {
    title: string;
    subtitle: string;
    mfaTitle: string;
    mfaDesc: string;
    mfaEnabledLabel: string;
    mfaDisabledLabel: string;
    passwordTitle: string;
    passwordDescEmail: string;
    newPassword: string;
    confirmPassword: string;
    passwordMismatch: string;
    updatePassword: string;
    passwordUpdated: string;
    sessionsTitle: string;
    sessionsDesc: string;
    currentDevice: string;
    providerLabel: string;
    lastSignInLabel: string;
    expiresLabel: string;
    signOutOthers: string;
    signedOutOthersSuccess: string;
  };
  architecture: {
    title: string;
    subtitle: string;
    separationTitle: string;
    separationBody: string;
    rlsTitle: string;
    rlsBody: string;
    copySql: string;
    copiedSql: string;
    tablesTitle: string;
  };
  admin: {
    title: string;
    subtitle: string;
    governanceNotice: string;
    grantSectionTitle: string;
    grantSectionDesc: string;
    userEmailLabel: string;
    userEmailPlaceholder: string;
    productCodeLabel: string;
    productCodePlaceholder: string;
    roleLabel: string;
    ssoEnabledLabel: string;
    grantButton: string;
    granting: string;
    grantSuccess: string;
    revokeSuccess: string;
    registryTitle: string;
    registryDesc: string;
    searchPlaceholder: string;
    refreshButton: string;
    colUserEmail: string;
    colProductCode: string;
    colAccessStatus: string;
    colGrantedDate: string;
    colActions: string;
    revokeButton: string;
    regrantButton: string;
    emptyState: string;
    filterEmptyState: string;
  };
}

const en: TranslationDictionary = {
  brandName: 'SB ID',
  brandSubtitle: 'Satria Business Co.',
  auth: {
    heroTitle: 'One Verified Identity Across the Satria Business Ecosystem.',
    heroBody:
      'SB ID serves as the centralized authentication, access governance, and licensing ledger connecting SB Business Hub and all future Satria Business Co. digital products.',
    heroNote:
      'Separate identity control plane · Supabase Auth · PostgreSQL Row Level Security',
    signInTab: 'Sign In',
    registerTab: 'Create SB ID',
    signInTitle: 'Welcome back to SB ID',
    signInSubtitle: 'Authenticate with your Supabase credentials to manage your Satria Business Co. identity.',
    registerTitle: 'Create your SB ID',
    registerSubtitle: 'Establish a unified corporate identity for the Satria Business Co. ecosystem.',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'Ayu Pratama',
    organizationLabel: 'Organization',
    organizationPlaceholder: 'Satria Business Co.',
    emailLabel: 'Work Email',
    emailPlaceholder: 'name@satriabusiness.co',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Minimum 8 characters',
    signInSubmit: 'Sign In to SB ID',
    registerSubmit: 'Create SB ID Account',
    processing: 'Authenticating...',
    securityFooter: 'Authenticated by Supabase Auth with strict PostgreSQL Row Level Security.',
    emailConfirmTitle: 'Verification email sent',
    emailConfirmBody: 'Please check your inbox and confirm your email address, then sign in to activate your SB ID profile.',
    configMissingTitle: 'Supabase configuration required',
    configMissingBody: 'Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your environment variables to enable authentication.',
  },
  nav: {
    overview: 'Overview',
    profile: 'Profile',
    products: 'Product Access',
    subscriptions: 'Subscriptions',
    preferences: 'Language',
    security: 'Security',
    architecture: 'Architecture',
    admin: 'Admin',
    signOut: 'Sign Out',
    identityScope: 'Satria Identity Portal',
  },
  overview: {
    welcomePrefix: 'Account Overview',
    subtitle: 'Centralized identity control for your Satria Business Co. applications and security posture.',
    uidLabel: 'Supabase Identity UUID',
    connectedApps: 'Assigned Products',
    activeLicenses: 'Active Subscriptions',
    sessionStatus: 'Session Status',
    sessionActive: 'Verified',
    securityPosture: 'MFA Factors',
    mfaProtected: 'Enrolled',
    mfaNotEnrolled: 'Not Enrolled',
    ecosystemAppsTitle: 'Assigned Satria Applications',
    ecosystemAppsDesc: 'Products provisioned to your SB ID account under PostgreSQL Row Level Security.',
    manageAllApps: 'View All Access',
    subscriptionsTitle: 'Subscriptions & Licenses',
    subscriptionsDesc: 'Read-only entitlement status loaded from public.sb_subscriptions.',
    viewSubscriptions: 'View Ledger',
    launchApp: 'Launch App',
    ssoReady: 'SSO Enabled',
    ssoPaused: 'SSO Paused',
    noProductsYet: 'No product access records have been assigned to this SB ID yet.',
    noSubscriptionsYet: 'No subscription records are linked to this SB ID yet.',
  },
  profile: {
    title: 'Identity Profile',
    subtitle: 'Maintain your authoritative directory profile stored in public.sb_profiles.',
    fullName: 'Full Legal Name',
    displayName: 'Display Name',
    jobTitle: 'Role / Title',
    organization: 'Organization',
    phone: 'Contact Phone',
    country: 'Country / Jurisdiction',
    timezone: 'Timezone',
    recoveryEmail: 'Recovery Email',
    primaryEmail: 'Primary Email',
    identityProvider: 'Identity Provider',
    accountId: 'Supabase User UUID',
    saveChanges: 'Save Profile',
    saving: 'Saving...',
    savedSuccess: 'Profile synchronized to Supabase PostgreSQL.',
  },
  products: {
    title: 'Product Access Management',
    subtitle: 'Review your authorized applications and roles across the Satria Business Co. suite.',
    searchPlaceholder: 'Search assigned products...',
    filterAll: 'All Products',
    filterActive: 'Active',
    filterPending: 'Other Status',
    rlsNotice: 'Product entitlements and roles are read-only and enforced by PostgreSQL Row Level Security. Users cannot self-grant access.',
    roleLabel: 'Role',
    ssoLabel: 'SSO',
    statusActive: 'Active',
    statusRestricted: 'Restricted',
    statusRevoked: 'Revoked',
    statusPending: 'Pending',
    launchSso: 'Open App',
    neverAccessed: 'Not accessed yet',
    lastAccessed: 'Last accessed',
    refreshAccess: 'Refresh Access',
    emptyTitle: 'No Product Access Granted Yet',
    emptyState: 'Your SB ID does not have any authorized Satria Business Co. product records in public.sb_user_product_access yet. Access must be provisioned by an administrator or verified license service.',
    filterEmptyState: 'No assigned applications match your current search or filter.',
    clearFilters: 'Clear Filters',
  },
  subscriptions: {
    title: 'Subscriptions & License Status',
    subtitle: 'Read-only entitlement ledger loaded from public.sb_subscriptions.',
    providerNoticeTitle: 'Entitlement Governance & RLS Enforcement',
    providerNoticeBody:
      'Subscription records are governed by Row Level Security and cannot be modified by end users. External Gumroad or billing webhooks are not simulated.',
    colApplication: 'Application',
    colPlan: 'Plan / Entitlement',
    colTier: 'Tier',
    colSeats: 'Seats',
    colProvider: 'Billing Source',
    colReference: 'Reference ID',
    colStatus: 'Status',
    providerInternal: 'Internal Core Grant',
    providerNotConfigured: 'Not Configured',
    statusActive: 'Active',
    statusNotLinked: 'Not Linked',
    noReference: 'Unassigned',
    emptyState: 'No subscription or license records are linked to your SB ID account.',
  },
  preferences: {
    title: 'Language & Regional Preferences',
    subtitle: 'Select your preferred interface language across the SB ID portal. English is the default.',
    languageSectionTitle: 'Interface Language',
    languageSectionDesc: 'Changes take effect immediately and persist to your public.sb_profiles record.',
    activeLanguage: 'Active',
    rtlNotice: 'Right-to-left (RTL) layout is automatically applied for Arabic.',
    saveSuccess: 'Language preference saved.',
  },
  security: {
    title: 'Account Security Settings',
    subtitle: 'Manage your Supabase authentication credentials and active session.',
    mfaTitle: 'Multi-Factor Authentication (TOTP)',
    mfaDesc: 'Verified MFA factors registered with Supabase Authentication for your SB ID.',
    mfaEnabledLabel: 'Verified Factor Enrolled',
    mfaDisabledLabel: 'No TOTP Factor Enrolled',
    passwordTitle: 'Update Account Password',
    passwordDescEmail: 'Set a new password for your Supabase SB ID account (minimum 8 characters).',
    newPassword: 'New Password',
    confirmPassword: 'Confirm New Password',
    passwordMismatch: 'Passwords do not match.',
    updatePassword: 'Update Password',
    passwordUpdated: 'Password updated successfully in Supabase Auth.',
    sessionsTitle: 'Current Authenticated Session',
    sessionsDesc: 'Session tokens are managed and refreshed securely by Supabase Auth.',
    currentDevice: 'Active Browser Session',
    providerLabel: 'Auth Provider',
    lastSignInLabel: 'Last Sign-In',
    expiresLabel: 'Token Expires',
    signOutOthers: 'Sign Out Other Sessions',
    signedOutOthersSuccess: 'All other active sessions have been signed out.',
  },
  architecture: {
    title: 'Supabase & PostgreSQL RLS Architecture',
    subtitle: 'Scalable identity topology separating SB ID from downstream Satria Business Co. applications.',
    separationTitle: 'Dedicated Identity Plane (Separate from SB Business Hub)',
    separationBody:
      'SB ID operates strictly as an independent identity and entitlement authority connected to Supabase Auth and PostgreSQL.',
    rlsTitle: 'PostgreSQL Row Level Security Policies',
    rlsBody:
      'All user data in sb_profiles, sb_user_product_access, and sb_subscriptions is scoped by auth.uid().',
    copySql: 'Copy SQL Blueprint',
    copiedSql: 'Copied to Clipboard',
    tablesTitle: 'Connected Supabase Tables',
  },
  admin: {
    title: 'Admin Governance & Product Access',
    subtitle: 'Provision or revoke Satria Business Co. product entitlements through verified server-side endpoints.',
    governanceNotice:
      'Restricted to verified administrators listed in SB_ADMIN_EMAILS. All mutations execute server-side using the Supabase service role while Row Level Security remains active.',
    grantSectionTitle: 'Grant Product Access',
    grantSectionDesc: 'Authorize an existing registered SB ID user for an ecosystem product code.',
    userEmailLabel: 'Registered User Email',
    userEmailPlaceholder: 'member@satriabusiness.co',
    productCodeLabel: 'Product Code',
    productCodePlaceholder: 'sb-business-hub',
    roleLabel: 'Access Role',
    ssoEnabledLabel: 'Enable SSO Launch',
    grantButton: 'Grant Product Access',
    granting: 'Provisioning...',
    grantSuccess: 'Product access granted successfully.',
    revokeSuccess: 'Product access revoked.',
    registryTitle: 'Product Access Registry',
    registryDesc: 'Authoritative entitlement records in public.sb_user_product_access.',
    searchPlaceholder: 'Filter by email, product code, or status...',
    refreshButton: 'Refresh',
    colUserEmail: 'User Email',
    colProductCode: 'Product Code',
    colAccessStatus: 'Access Status',
    colGrantedDate: 'Granted Date',
    colActions: 'Actions',
    revokeButton: 'Revoke',
    regrantButton: 'Activate',
    emptyState: 'No product access records exist in public.sb_user_product_access yet.',
    filterEmptyState: 'No product access records match your search query.',
  },
};

const id: TranslationDictionary = {
  brandName: 'SB ID',
  brandSubtitle: 'Satria Business Co.',
  auth: {
    heroTitle: 'Satu Identitas Terverifikasi untuk Seluruh Ekosistem Satria Business.',
    heroBody:
      'SB ID adalah pusat autentikasi, tata kelola akses produk, dan status lisensi yang menghubungkan SB Business Hub serta seluruh produk digital Satria Business Co.',
    heroNote: 'Platform identitas terpisah · Supabase Auth · PostgreSQL Row Level Security',
    signInTab: 'Masuk',
    registerTab: 'Buat SB ID',
    signInTitle: 'Selamat datang kembali di SB ID',
    signInSubtitle: 'Masuk dengan kredensial Supabase Anda untuk mengelola identitas Satria Business Co.',
    registerTitle: 'Buat akun SB ID Anda',
    registerSubtitle: 'Bangun identitas terpusat untuk seluruh ekosistem Satria Business Co.',
    fullNameLabel: 'Nama Lengkap',
    fullNamePlaceholder: 'Ayu Pratama',
    organizationLabel: 'Organisasi',
    organizationPlaceholder: 'Satria Business Co.',
    emailLabel: 'Email Kerja',
    emailPlaceholder: 'nama@satriabusiness.co',
    passwordLabel: 'Kata Sandi',
    passwordPlaceholder: 'Minimal 8 karakter',
    signInSubmit: 'Masuk ke SB ID',
    registerSubmit: 'Buat Akun SB ID',
    processing: 'Memverifikasi...',
    securityFooter: 'Diautentikasi oleh Supabase Auth dengan kebijakan PostgreSQL Row Level Security.',
    emailConfirmTitle: 'Email verifikasi dikirim',
    emailConfirmBody: 'Silakan periksa kotak masuk Anda untuk mengonfirmasi alamat email sebelum masuk.',
    configMissingTitle: 'Konfigurasi Supabase diperlukan',
    configMissingBody: 'Atur VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY di variabel lingkungan untuk mengaktifkan autentikasi.',
  },
  nav: {
    overview: 'Ringkasan',
    profile: 'Profil',
    products: 'Akses Produk',
    subscriptions: 'Langganan',
    preferences: 'Bahasa',
    security: 'Keamanan',
    architecture: 'Arsitektur',
    admin: 'Admin',
    signOut: 'Keluar',
    identityScope: 'Portal Identitas Satria',
  },
  overview: {
    welcomePrefix: 'Ringkasan Akun',
    subtitle: 'Pusat kontrol identitas untuk aplikasi Satria Business Co. dan postur keamanan Anda.',
    uidLabel: 'UUID Identitas Supabase',
    connectedApps: 'Produk Terotorisasi',
    activeLicenses: 'Langganan Aktif',
    sessionStatus: 'Status Sesi',
    sessionActive: 'Terverifikasi',
    securityPosture: 'Faktor MFA',
    mfaProtected: 'Terdaftar',
    mfaNotEnrolled: 'Belum Terdaftar',
    ecosystemAppsTitle: 'Aplikasi Satria Terotorisasi',
    ecosystemAppsDesc: 'Produk yang diberikan ke akun SB ID Anda berdasarkan Row Level Security.',
    manageAllApps: 'Lihat Semua Akses',
    subscriptionsTitle: 'Langganan & Lisensi',
    subscriptionsDesc: 'Status hak akses baca-saja dari public.sb_subscriptions.',
    viewSubscriptions: 'Lihat Daftar',
    launchApp: 'Buka Aplikasi',
    ssoReady: 'SSO Aktif',
    ssoPaused: 'SSO Dijeda',
    noProductsYet: 'Belum ada akses produk yang ditetapkan untuk akun SB ID ini.',
    noSubscriptionsYet: 'Belum ada data langganan yang terhubung ke akun SB ID ini.',
  },
  profile: {
    title: 'Profil Identitas',
    subtitle: 'Perbarui profil direktori resmi Anda di public.sb_profiles.',
    fullName: 'Nama Lengkap Resmi',
    displayName: 'Nama Tampilan',
    jobTitle: 'Jabatan / Peran',
    organization: 'Organisasi',
    phone: 'Nomor Telepon',
    country: 'Negara / Wilayah',
    timezone: 'Zona Waktu',
    recoveryEmail: 'Email Pemulihan',
    primaryEmail: 'Email Utama',
    identityProvider: 'Penyedia Identitas',
    accountId: 'UUID Pengguna Supabase',
    saveChanges: 'Simpan Profil',
    saving: 'Menyimpan...',
    savedSuccess: 'Profil tersinkronisasi ke Supabase PostgreSQL.',
  },
  products: {
    title: 'Manajemen Akses Produk',
    subtitle: 'Tinjau aplikasi dan peran yang diotorisasi untuk akun Anda.',
    searchPlaceholder: 'Cari produk...',
    filterAll: 'Semua Produk',
    filterActive: 'Aktif',
    filterPending: 'Status Lain',
    rlsNotice: 'Hak akses produk bersifat baca-saja dan ditegakkan oleh PostgreSQL Row Level Security.',
    roleLabel: 'Peran',
    ssoLabel: 'SSO',
    statusActive: 'Aktif',
    statusRestricted: 'Dibatasi',
    statusRevoked: 'Dicabut',
    statusPending: 'Tertunda',
    launchSso: 'Buka Aplikasi',
    neverAccessed: 'Belum pernah diakses',
    lastAccessed: 'Terakhir diakses',
    refreshAccess: 'Muat Ulang Akses',
    emptyTitle: 'Belum Ada Akses Produk yang Diberikan',
    emptyState: 'Akun SB ID Anda belum memiliki akses produk Satria Business Co. di public.sb_user_product_access. Akses hanya dapat diberikan oleh administrator atau layanan lisensi terverifikasi.',
    filterEmptyState: 'Tidak ada aplikasi yang sesuai dengan pencarian atau filter Anda.',
    clearFilters: 'Hapus Filter',
  },
  subscriptions: {
    title: 'Status Langganan & Lisensi',
    subtitle: 'Catatan lisensi baca-saja dari public.sb_subscriptions.',
    providerNoticeTitle: 'Tata Kelola Lisensi & Penegakan RLS',
    providerNoticeBody:
      'Data langganan dilindungi oleh Row Level Security dan tidak dapat diubah oleh pengguna akhir.',
    colApplication: 'Aplikasi',
    colPlan: 'Paket / Lisensi',
    colTier: 'Tingkat',
    colSeats: 'Kursi',
    colProvider: 'Sumber Penagihan',
    colReference: 'ID Referensi',
    colStatus: 'Status',
    providerInternal: 'Izin Inti Internal',
    providerNotConfigured: 'Belum Dikonfigurasi',
    statusActive: 'Aktif',
    statusNotLinked: 'Belum Terhubung',
    noReference: 'Belum Ada',
    emptyState: 'Belum ada data langganan atau lisensi untuk akun SB ID Anda.',
  },
  preferences: {
    title: 'Preferensi Bahasa & Wilayah',
    subtitle: 'Pilih bahasa antarmuka untuk portal SB ID Anda. Bahasa Inggris adalah bawaan.',
    languageSectionTitle: 'Bahasa Antarmuka',
    languageSectionDesc: 'Perubahan langsung berlaku dan disimpan ke public.sb_profiles.',
    activeLanguage: 'Aktif',
    rtlNotice: 'Tata letak kanan-ke-kiri (RTL) diterapkan otomatis untuk Bahasa Arab.',
    saveSuccess: 'Preferensi bahasa disimpan.',
  },
  security: {
    title: 'Pengaturan Keamanan Akun',
    subtitle: 'Kelola kredensial Supabase Auth dan sesi aktif Anda.',
    mfaTitle: 'Multi-Factor Authentication (TOTP)',
    mfaDesc: 'Faktor MFA terverifikasi yang terdaftar di Supabase Authentication.',
    mfaEnabledLabel: 'Faktor Terverifikasi Aktif',
    mfaDisabledLabel: 'Belum Ada Faktor TOTP',
    passwordTitle: 'Perbarui Kata Sandi Akun',
    passwordDescEmail: 'Tetapkan kata sandi baru untuk akun SB ID Anda (minimal 8 karakter).',
    newPassword: 'Kata Sandi Baru',
    confirmPassword: 'Konfirmasi Kata Sandi Baru',
    passwordMismatch: 'Kata sandi tidak cocok.',
    updatePassword: 'Perbarui Kata Sandi',
    passwordUpdated: 'Kata sandi berhasil diperbarui di Supabase Auth.',
    sessionsTitle: 'Sesi Terautentikasi Saat Ini',
    sessionsDesc: 'Token sesi dikelola dan diperbarui secara aman oleh Supabase Auth.',
    currentDevice: 'Sesi Browser Aktif',
    providerLabel: 'Penyedia Auth',
    lastSignInLabel: 'Masuk Terakhir',
    expiresLabel: 'Kedaluwarsa Token',
    signOutOthers: 'Keluar dari Sesi Lain',
    signedOutOthersSuccess: 'Semua sesi aktif lainnya telah dikeluarkan.',
  },
  architecture: {
    title: 'Arsitektur Supabase & PostgreSQL RLS',
    subtitle: 'Topologi identitas terukur yang memisahkan SB ID dari aplikasi Satria Business Co.',
    separationTitle: 'Lapisan Identitas Terpisah (Bukan Pengganti SB Business Hub)',
    separationBody:
      'SB ID berjalan sebagai otoritas identitas independen yang terhubung ke Supabase Auth dan PostgreSQL.',
    rlsTitle: 'Kebijakan PostgreSQL Row Level Security',
    rlsBody:
      'Seluruh data di sb_profiles, sb_user_product_access, dan sb_subscriptions diisolasi oleh auth.uid().',
    copySql: 'Salin SQL Blueprint',
    copiedSql: 'Disalin',
    tablesTitle: 'Tabel Supabase Terhubung',
  },
  admin: {
    title: 'Tata Kelola Admin & Akses Produk',
    subtitle: 'Berikan atau cabut hak akses produk Satria Business Co. melalui endpoint server terverifikasi.',
    governanceNotice:
      'Terbatas untuk administrator terverifikasi di SB_ADMIN_EMAILS. Seluruh perubahan dijalankan di server dengan Row Level Security tetap aktif.',
    grantSectionTitle: 'Berikan Akses Produk',
    grantSectionDesc: 'Otorisasi pengguna SB ID terdaftar untuk kode produk ekosistem tertentu.',
    userEmailLabel: 'Email Pengguna Terdaftar',
    userEmailPlaceholder: 'member@satriabusiness.co',
    productCodeLabel: 'Kode Produk',
    productCodePlaceholder: 'sb-business-hub',
    roleLabel: 'Peran Akses',
    ssoEnabledLabel: 'Aktifkan SSO',
    grantButton: 'Berikan Akses Produk',
    granting: 'Memproses...',
    grantSuccess: 'Akses produk berhasil diberikan.',
    revokeSuccess: 'Akses produk berhasil dicabut.',
    registryTitle: 'Registri Akses Produk',
    registryDesc: 'Catatan otorisasi di public.sb_user_product_access.',
    searchPlaceholder: 'Cari email, kode produk, atau status...',
    refreshButton: 'Muat Ulang',
    colUserEmail: 'Email Pengguna',
    colProductCode: 'Kode Produk',
    colAccessStatus: 'Status Akses',
    colGrantedDate: 'Tanggal Diberikan',
    colActions: 'Tindakan',
    revokeButton: 'Cabut',
    regrantButton: 'Aktifkan',
    emptyState: 'Belum ada data akses produk di public.sb_user_product_access.',
    filterEmptyState: 'Tidak ada data akses yang cocok dengan pencarian Anda.',
  },
};

const es: TranslationDictionary = {
  brandName: 'SB ID',
  brandSubtitle: 'Satria Business Co.',
  auth: {
    heroTitle: 'Una Identidad Verificada para Todo el Ecosistema Satria Business.',
    heroBody:
      'SB ID centraliza la autenticación, el control de acceso a productos y el estado de licencias para SB Business Hub y futuras aplicaciones de Satria Business Co.',
    heroNote: 'Plano de identidad independiente · Supabase Auth · Row Level Security',
    signInTab: 'Iniciar Sesión',
    registerTab: 'Crear SB ID',
    signInTitle: 'Bienvenido de nuevo a SB ID',
    signInSubtitle: 'Autentíquese con sus credenciales de Supabase.',
    registerTitle: 'Cree su cuenta SB ID',
    registerSubtitle: 'Establezca una identidad corporativa unificada en Satria Business Co.',
    fullNameLabel: 'Nombre Completo',
    fullNamePlaceholder: 'Ayu Pratama',
    organizationLabel: 'Organización',
    organizationPlaceholder: 'Satria Business Co.',
    emailLabel: 'Correo Corporativo',
    emailPlaceholder: 'nombre@satriabusiness.co',
    passwordLabel: 'Contraseña',
    passwordPlaceholder: 'Mínimo 8 caracteres',
    signInSubmit: 'Acceder a SB ID',
    registerSubmit: 'Crear Cuenta SB ID',
    processing: 'Autenticando...',
    securityFooter: 'Autenticado con Supabase Auth y Row Level Security en PostgreSQL.',
    emailConfirmTitle: 'Correo de verificación enviado',
    emailConfirmBody: 'Revise su bandeja de entrada para confirmar su correo antes de iniciar sesión.',
    configMissingTitle: 'Configuración de Supabase requerida',
    configMissingBody: 'Configure VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en sus variables de entorno.',
  },
  nav: {
    overview: 'Resumen',
    profile: 'Perfil',
    products: 'Acceso a Productos',
    subscriptions: 'Suscripciones',
    preferences: 'Idioma',
    security: 'Seguridad',
    architecture: 'Arquitectura',
    admin: 'Admin',
    signOut: 'Cerrar Sesión',
    identityScope: 'Portal de Identidad Satria',
  },
  overview: {
    welcomePrefix: 'Resumen de Cuenta',
    subtitle: 'Control centralizado de identidad, productos Satria Business Co. y seguridad.',
    uidLabel: 'UUID de Supabase',
    connectedApps: 'Productos Asignados',
    activeLicenses: 'Suscripciones Activas',
    sessionStatus: 'Estado de Sesión',
    sessionActive: 'Verificada',
    securityPosture: 'Factores MFA',
    mfaProtected: 'Activo',
    mfaNotEnrolled: 'Sin Configurar',
    ecosystemAppsTitle: 'Aplicaciones Asignadas',
    ecosystemAppsDesc: 'Productos autorizados para su SB ID bajo Row Level Security.',
    manageAllApps: 'Ver Accesos',
    subscriptionsTitle: 'Suscripciones y Licencias',
    subscriptionsDesc: 'Estado de solo lectura desde public.sb_subscriptions.',
    viewSubscriptions: 'Ver Registro',
    launchApp: 'Abrir App',
    ssoReady: 'SSO Activo',
    ssoPaused: 'SSO Pausado',
    noProductsYet: 'Aún no hay productos asignados a esta cuenta SB ID.',
    noSubscriptionsYet: 'Aún no hay suscripciones vinculadas a esta cuenta SB ID.',
  },
  profile: {
    title: 'Perfil de Identidad',
    subtitle: 'Mantenga su perfil almacenado en public.sb_profiles.',
    fullName: 'Nombre Legal Completo',
    displayName: 'Nombre Visible',
    jobTitle: 'Cargo / Rol',
    organization: 'Organización',
    phone: 'Teléfono',
    country: 'País',
    timezone: 'Zona Horaria',
    recoveryEmail: 'Correo de Recuperación',
    primaryEmail: 'Correo Principal',
    identityProvider: 'Proveedor de Identidad',
    accountId: 'UUID de Usuario Supabase',
    saveChanges: 'Guardar Perfil',
    saving: 'Guardando...',
    savedSuccess: 'Perfil guardado en Supabase PostgreSQL.',
  },
  products: {
    title: 'Gestión de Acceso a Productos',
    subtitle: 'Consulte las aplicaciones y roles autorizados en el ecosistema.',
    searchPlaceholder: 'Buscar productos...',
    filterAll: 'Todos',
    filterActive: 'Activos',
    filterPending: 'Otros',
    rlsNotice: 'Los permisos son de solo lectura y están protegidos por PostgreSQL Row Level Security.',
    roleLabel: 'Rol',
    ssoLabel: 'SSO',
    statusActive: 'Activo',
    statusRestricted: 'Restringido',
    statusRevoked: 'Revocado',
    statusPending: 'Pendiente',
    launchSso: 'Abrir App',
    neverAccessed: 'Sin accesos previos',
    lastAccessed: 'Último acceso',
    refreshAccess: 'Actualizar',
    emptyTitle: 'Sin Acceso a Productos Asignado',
    emptyState: 'Su cuenta SB ID aún no tiene productos autorizados en public.sb_user_product_access. Un administrador debe conceder el acceso.',
    filterEmptyState: 'Ninguna aplicación coincide con los filtros actuales.',
    clearFilters: 'Limpiar Filtros',
  },
  subscriptions: {
    title: 'Suscripciones y Licencias',
    subtitle: 'Registro de solo lectura desde public.sb_subscriptions.',
    providerNoticeTitle: 'Gobernanza de Licencias y RLS',
    providerNoticeBody:
      'Los registros de suscripción están protegidos por Row Level Security y no pueden modificarse desde el cliente.',
    colApplication: 'Aplicación',
    colPlan: 'Plan / Licencia',
    colTier: 'Nivel',
    colSeats: 'Plazas',
    colProvider: 'Origen',
    colReference: 'Referencia',
    colStatus: 'Estado',
    providerInternal: 'Concesión Interna',
    providerNotConfigured: 'No Configurado',
    statusActive: 'Activo',
    statusNotLinked: 'Sin Vincular',
    noReference: 'Sin Asignar',
    emptyState: 'No hay suscripciones ni licencias vinculadas a su cuenta SB ID.',
  },
  preferences: {
    title: 'Idioma y Preferencias Regionales',
    subtitle: 'Elija su idioma preferido para SB ID. El inglés es el idioma predeterminado.',
    languageSectionTitle: 'Idioma de la Interfaz',
    languageSectionDesc: 'Los cambios se guardan directamente en public.sb_profiles.',
    activeLanguage: 'Activo',
    rtlNotice: 'El diseño de derecha a izquierda (RTL) se aplica automáticamente para árabe.',
    saveSuccess: 'Idioma guardado.',
  },
  security: {
    title: 'Configuración de Seguridad',
    subtitle: 'Gestione sus credenciales de Supabase Auth y su sesión activa.',
    mfaTitle: 'Autenticación Multifactor (TOTP)',
    mfaDesc: 'Factores MFA verificados registrados en Supabase Authentication.',
    mfaEnabledLabel: 'Factor Verificado Activo',
    mfaDisabledLabel: 'Sin Factor TOTP',
    passwordTitle: 'Actualizar Contraseña',
    passwordDescEmail: 'Establezca una nueva contraseña para su cuenta SB ID (mínimo 8 caracteres).',
    newPassword: 'Nueva Contraseña',
    confirmPassword: 'Confirmar Nueva Contraseña',
    passwordMismatch: 'Las contraseñas no coinciden.',
    updatePassword: 'Actualizar Contraseña',
    passwordUpdated: 'Contraseña actualizada en Supabase Auth.',
    sessionsTitle: 'Sesión Autenticada Actual',
    sessionsDesc: 'Supabase Auth gestiona y renueva los tokens de forma segura.',
    currentDevice: 'Sesión Activa del Navegador',
    providerLabel: 'Proveedor',
    lastSignInLabel: 'Último Acceso',
    expiresLabel: 'Expira',
    signOutOthers: 'Cerrar Otras Sesiones',
    signedOutOthersSuccess: 'Se han cerrado todas las demás sesiones activas.',
  },
  architecture: {
    title: 'Arquitectura Supabase y PostgreSQL RLS',
    subtitle: 'Topología de identidad escalable separada de SB Business Hub.',
    separationTitle: 'Plano de Identidad Independiente',
    separationBody:
      'SB ID opera como autoridad central conectada a Supabase Auth y PostgreSQL.',
    rlsTitle: 'Políticas Row Level Security',
    rlsBody:
      'Todos los datos en sb_profiles, sb_user_product_access y sb_subscriptions se aíslan por auth.uid().',
    copySql: 'Copiar SQL',
    copiedSql: 'Copiado',
    tablesTitle: 'Tablas Supabase Conectadas',
  },
  admin: {
    title: 'Administración de Acceso a Productos',
    subtitle: 'Conceda o revoque permisos de productos mediante endpoints seguros en el servidor.',
    governanceNotice:
      'Restringido a administradores verificados en SB_ADMIN_EMAILS. Todas las operaciones se validan en el servidor manteniendo Row Level Security activo.',
    grantSectionTitle: 'Conceder Acceso',
    grantSectionDesc: 'Autorice un usuario SB ID registrado para un código de producto.',
    userEmailLabel: 'Correo del Usuario Registrado',
    userEmailPlaceholder: 'member@satriabusiness.co',
    productCodeLabel: 'Código de Producto',
    productCodePlaceholder: 'sb-business-hub',
    roleLabel: 'Rol',
    ssoEnabledLabel: 'Habilitar SSO',
    grantButton: 'Conceder Acceso',
    granting: 'Procesando...',
    grantSuccess: 'Acceso al producto concedido.',
    revokeSuccess: 'Acceso al producto revocado.',
    registryTitle: 'Registro de Acceso a Productos',
    registryDesc: 'Registros autorizados en public.sb_user_product_access.',
    searchPlaceholder: 'Filtrar por correo, código o estado...',
    refreshButton: 'Actualizar',
    colUserEmail: 'Correo del Usuario',
    colProductCode: 'Código de Producto',
    colAccessStatus: 'Estado de Acceso',
    colGrantedDate: 'Fecha Concedida',
    colActions: 'Acciones',
    revokeButton: 'Revocar',
    regrantButton: 'Activar',
    emptyState: 'Aún no existen registros en public.sb_user_product_access.',
    filterEmptyState: 'Ningún registro coincide con su búsqueda.',
  },
};

const fr: TranslationDictionary = {
  brandName: 'SB ID',
  brandSubtitle: 'Satria Business Co.',
  auth: {
    heroTitle: 'Une Identité Vérifiée pour Tout l’Écosystème Satria Business.',
    heroBody:
      'SB ID centralise l’authentification, les accès aux produits et l’état des licences reliant SB Business Hub et les services Satria Business Co.',
    heroNote: 'Plan d’identité autonome · Supabase Auth · Row Level Security',
    signInTab: 'Connexion',
    registerTab: 'Créer un SB ID',
    signInTitle: 'Connexion à SB ID',
    signInSubtitle: 'Authentifiez-vous avec vos identifiants Supabase.',
    registerTitle: 'Créer votre SB ID',
    registerSubtitle: 'Établissez votre identité professionnelle Satria Business Co.',
    fullNameLabel: 'Nom Complet',
    fullNamePlaceholder: 'Ayu Pratama',
    organizationLabel: 'Organisation',
    organizationPlaceholder: 'Satria Business Co.',
    emailLabel: 'E-mail Professionnel',
    emailPlaceholder: 'nom@satriabusiness.co',
    passwordLabel: 'Mot de Passe',
    passwordPlaceholder: '8 caractères minimum',
    signInSubmit: 'Se Connecter',
    registerSubmit: 'Créer le Compte SB ID',
    processing: 'Authentification...',
    securityFooter: 'Authentifié par Supabase Auth avec Row Level Security PostgreSQL.',
    emailConfirmTitle: 'E-mail de vérification envoyé',
    emailConfirmBody: 'Veuillez vérifier votre boîte de réception pour confirmer votre adresse avant de vous connecter.',
    configMissingTitle: 'Configuration Supabase requise',
    configMissingBody: 'Définissez VITE_SUPABASE_URL et VITE_SUPABASE_PUBLISHABLE_KEY dans vos variables d’environnement.',
  },
  nav: {
    overview: 'Vue d’ensemble',
    profile: 'Profil',
    products: 'Accès Produits',
    subscriptions: 'Abonnements',
    preferences: 'Langue',
    security: 'Sécurité',
    architecture: 'Architecture',
    admin: 'Admin',
    signOut: 'Déconnexion',
    identityScope: 'Portail d’Identité Satria',
  },
  overview: {
    welcomePrefix: 'Tableau de Bord',
    subtitle: 'Gestion centralisée de votre identité Satria Business Co. et de vos accès.',
    uidLabel: 'UUID Supabase',
    connectedApps: 'Produits Assignés',
    activeLicenses: 'Licences Actives',
    sessionStatus: 'État de Session',
    sessionActive: 'Vérifiée',
    securityPosture: 'Facteurs MFA',
    mfaProtected: 'Inscrit',
    mfaNotEnrolled: 'Non Inscrit',
    ecosystemAppsTitle: 'Applications Assignées',
    ecosystemAppsDesc: 'Produits autorisés pour votre SB ID sous Row Level Security.',
    manageAllApps: 'Voir les Accès',
    subscriptionsTitle: 'Abonnements et Licences',
    subscriptionsDesc: 'Statut en lecture seule depuis public.sb_subscriptions.',
    viewSubscriptions: 'Voir le Registre',
    launchApp: 'Ouvrir',
    ssoReady: 'SSO Actif',
    ssoPaused: 'SSO Suspendu',
    noProductsYet: 'Aucun accès produit attribué à ce compte SB ID.',
    noSubscriptionsYet: 'Aucun abonnement lié à ce compte SB ID.',
  },
  profile: {
    title: 'Profil d’Identité',
    subtitle: 'Mettez à jour votre fiche enregistrée dans public.sb_profiles.',
    fullName: 'Nom Légal Complet',
    displayName: 'Nom d’Affichage',
    jobTitle: 'Poste / Fonction',
    organization: 'Organisation',
    phone: 'Téléphone',
    country: 'Pays',
    timezone: 'Fuseau Horaire',
    recoveryEmail: 'E-mail de Récupération',
    primaryEmail: 'E-mail Principal',
    identityProvider: 'Fournisseur d’Identité',
    accountId: 'UUID Utilisateur Supabase',
    saveChanges: 'Enregistrer',
    saving: 'Enregistrement...',
    savedSuccess: 'Profil synchronisé dans Supabase PostgreSQL.',
  },
  products: {
    title: 'Gestion des Accès Produits',
    subtitle: 'Consultez vos autorisations et rôles par application.',
    searchPlaceholder: 'Rechercher une application...',
    filterAll: 'Toutes',
    filterActive: 'Actives',
    filterPending: 'Autres',
    rlsNotice: 'Les droits d’accès sont en lecture seule et appliqués par PostgreSQL Row Level Security.',
    roleLabel: 'Rôle',
    ssoLabel: 'SSO',
    statusActive: 'Actif',
    statusRestricted: 'Restreint',
    statusRevoked: 'Révoqué',
    statusPending: 'En attente',
    launchSso: 'Ouvrir',
    neverAccessed: 'Jamais ouvert',
    lastAccessed: 'Dernier accès',
    refreshAccess: 'Actualiser',
    emptyTitle: 'Aucun Accès Produit Attribué',
    emptyState: 'Votre compte SB ID ne dispose pas encore de droits enregistrés dans public.sb_user_product_access.',
    filterEmptyState: 'Aucune application ne correspond à votre recherche.',
    clearFilters: 'Réinitialiser',
  },
  subscriptions: {
    title: 'Abonnements et Licences',
    subtitle: 'État en lecture seule depuis public.sb_subscriptions.',
    providerNoticeTitle: 'Gouvernance et RLS',
    providerNoticeBody:
      'Les abonnements sont protégés par Row Level Security et ne peuvent pas être modifiés par l’utilisateur.',
    colApplication: 'Application',
    colPlan: 'Offre / Licence',
    colTier: 'Niveau',
    colSeats: 'Postes',
    colProvider: 'Source',
    colReference: 'Référence',
    colStatus: 'Statut',
    providerInternal: 'Attribution Interne',
    providerNotConfigured: 'Non Configuré',
    statusActive: 'Actif',
    statusNotLinked: 'Non Lié',
    noReference: 'Non Attribué',
    emptyState: 'Aucun abonnement ou licence lié à votre compte SB ID.',
  },
  preferences: {
    title: 'Langue et Préférences Régionales',
    subtitle: 'Choisissez la langue du portail SB ID. L’anglais est la langue par défaut.',
    languageSectionTitle: 'Langue de l’Interface',
    languageSectionDesc: 'Sauvegarde directe dans public.sb_profiles.',
    activeLanguage: 'Active',
    rtlNotice: 'La disposition de droite à gauche (RTL) s’active automatiquement pour l’arabe.',
    saveSuccess: 'Langue enregistrée.',
  },
  security: {
    title: 'Sécurité du Compte',
    subtitle: 'Gérez votre mot de passe Supabase Auth et votre session active.',
    mfaTitle: 'Authentification Multi-Facteurs (TOTP)',
    mfaDesc: 'Facteurs MFA vérifiés enregistrés auprès de Supabase Authentication.',
    mfaEnabledLabel: 'Facteur Vérifié Actif',
    mfaDisabledLabel: 'Aucun Facteur TOTP',
    passwordTitle: 'Mettre à Jour le Mot de Passe',
    passwordDescEmail: 'Définissez un nouveau mot de passe pour votre compte SB ID (8 caractères min.).',
    newPassword: 'Nouveau Mot de Passe',
    confirmPassword: 'Confirmer le Mot de Passe',
    passwordMismatch: 'Les mots de passe ne correspondent pas.',
    updatePassword: 'Mettre à Jour',
    passwordUpdated: 'Mot de passe mis à jour dans Supabase Auth.',
    sessionsTitle: 'Session Authentifiée Actuelle',
    sessionsDesc: 'Les jetons de session sont gérés et renouvelés par Supabase Auth.',
    currentDevice: 'Session Navigateur Active',
    providerLabel: 'Fournisseur',
    lastSignInLabel: 'Dernière Connexion',
    expiresLabel: 'Expiration',
    signOutOthers: 'Déconnecter les Autres Sessions',
    signedOutOthersSuccess: 'Toutes les autres sessions actives ont été déconnectées.',
  },
  architecture: {
    title: 'Architecture Supabase & PostgreSQL RLS',
    subtitle: 'Topologie d’identité évolutive distincte de SB Business Hub.',
    separationTitle: 'Plan d’Identité Dédié',
    separationBody:
      'SB ID fournit une authentification centralisée connectée à Supabase Auth et PostgreSQL.',
    rlsTitle: 'Politiques Row Level Security',
    rlsBody:
      'Les données dans sb_profiles, sb_user_product_access et sb_subscriptions sont isolées par auth.uid().',
    copySql: 'Copier le SQL',
    copiedSql: 'Copié',
    tablesTitle: 'Tables Supabase Connectées',
  },
  admin: {
    title: 'Administration & Accès Produits',
    subtitle: 'Accordez ou révoquez les droits d’accès via les endpoints sécurisés côté serveur.',
    governanceNotice:
      'Réservé aux administrateurs vérifiés dans SB_ADMIN_EMAILS. Toutes les actions s’exécutent côté serveur avec Row Level Security actif.',
    grantSectionTitle: 'Accorder un Accès Produit',
    grantSectionDesc: 'Autorisez un utilisateur SB ID enregistré pour un code produit.',
    userEmailLabel: 'E-mail Utilisateur Enregistré',
    userEmailPlaceholder: 'member@satriabusiness.co',
    productCodeLabel: 'Code Produit',
    productCodePlaceholder: 'sb-business-hub',
    roleLabel: 'Rôle',
    ssoEnabledLabel: 'Activer SSO',
    grantButton: 'Accorder l’Accès',
    granting: 'Traitement...',
    grantSuccess: 'Accès produit accordé.',
    revokeSuccess: 'Accès produit révoqué.',
    registryTitle: 'Registre des Accès Produits',
    registryDesc: 'Enregistrements dans public.sb_user_product_access.',
    searchPlaceholder: 'Filtrer par e-mail, code ou statut...',
    refreshButton: 'Actualiser',
    colUserEmail: 'E-mail Utilisateur',
    colProductCode: 'Code Produit',
    colAccessStatus: 'Statut',
    colGrantedDate: 'Date d’Attribution',
    colActions: 'Actions',
    revokeButton: 'Révoquer',
    regrantButton: 'Activer',
    emptyState: 'Aucun enregistrement dans public.sb_user_product_access.',
    filterEmptyState: 'Aucun résultat ne correspond à votre filtre.',
  },
};

const de: TranslationDictionary = {
  brandName: 'SB ID',
  brandSubtitle: 'Satria Business Co.',
  auth: {
    heroTitle: 'Eine Verifizierte Identität für das Gesamte Satria Business Ökosystem.',
    heroBody:
      'SB ID ist die zentrale Plattform für Authentifizierung, Produktzugriffe und Lizenzstatus zwischen SB Business Hub und allen Anwendungen von Satria Business Co.',
    heroNote: 'Eigenständige Identitätsebene · Supabase Auth · Row Level Security',
    signInTab: 'Anmelden',
    registerTab: 'SB ID Erstellen',
    signInTitle: 'Willkommen zurück bei SB ID',
    signInSubtitle: 'Melden Sie sich mit Ihren Supabase-Anmeldedaten an.',
    registerTitle: 'SB ID Konto Erstellen',
    registerSubtitle: 'Richten Sie eine zentrale Unternehmensidentität für Satria Business Co. ein.',
    fullNameLabel: 'Vollständiger Name',
    fullNamePlaceholder: 'Ayu Pratama',
    organizationLabel: 'Organisation',
    organizationPlaceholder: 'Satria Business Co.',
    emailLabel: 'Geschäftliche E-Mail',
    emailPlaceholder: 'name@satriabusiness.co',
    passwordLabel: 'Passwort',
    passwordPlaceholder: 'Mindestens 8 Zeichen',
    signInSubmit: 'Bei SB ID Anmelden',
    registerSubmit: 'SB ID Konto Erstellen',
    processing: 'Authentifizierung...',
    securityFooter: 'Gesichert durch Supabase Auth und PostgreSQL Row Level Security.',
    emailConfirmTitle: 'Bestätigungs-E-Mail gesendet',
    emailConfirmBody: 'Bitte bestätigen Sie Ihre E-Mail-Adresse über den Link in Ihrem Postfach, bevor Sie sich anmelden.',
    configMissingTitle: 'Supabase-Konfiguration erforderlich',
    configMissingBody: 'Hinterlegen Sie VITE_SUPABASE_URL und VITE_SUPABASE_PUBLISHABLE_KEY in den Umgebungsvariablen.',
  },
  nav: {
    overview: 'Übersicht',
    profile: 'Profil',
    products: 'Produktzugriff',
    subscriptions: 'Abonnements',
    preferences: 'Sprache',
    security: 'Sicherheit',
    architecture: 'Architektur',
    admin: 'Admin',
    signOut: 'Abmelden',
    identityScope: 'Satria Identitätsportal',
  },
  overview: {
    welcomePrefix: 'Kontoübersicht',
    subtitle: 'Zentrale Identitätsverwaltung für Ihre Satria Business Co. Anwendungen.',
    uidLabel: 'Supabase UUID',
    connectedApps: 'Zugewiesene Apps',
    activeLicenses: 'Aktive Lizenzen',
    sessionStatus: 'Sitzungsstatus',
    sessionActive: 'Verifiziert',
    securityPosture: 'MFA-Faktoren',
    mfaProtected: 'Registriert',
    mfaNotEnrolled: 'Nicht Registriert',
    ecosystemAppsTitle: 'Zugewiesene Anwendungen',
    ecosystemAppsDesc: 'Über PostgreSQL Row Level Security für Ihre SB ID freigegebene Produkte.',
    manageAllApps: 'Alle Anzeigen',
    subscriptionsTitle: 'Abonnements & Lizenzen',
    subscriptionsDesc: 'Schreibgeschützte Berechtigungen aus public.sb_subscriptions.',
    viewSubscriptions: 'Übersicht',
    launchApp: 'Öffnen',
    ssoReady: 'SSO Aktiv',
    ssoPaused: 'SSO Pausiert',
    noProductsYet: 'Diesem SB ID Konto wurden noch keine Produktzugriffe zugewiesen.',
    noSubscriptionsYet: 'Mit diesem SB ID Konto sind noch keine Abonnements verknüpft.',
  },
  profile: {
    title: 'Identitätsprofil',
    subtitle: 'Pflegen Sie Ihre Stammdaten in public.sb_profiles.',
    fullName: 'Vollständiger Name',
    displayName: 'Anzeigename',
    jobTitle: 'Position / Rolle',
    organization: 'Organisation',
    phone: 'Telefonnummer',
    country: 'Land',
    timezone: 'Zeitzone',
    recoveryEmail: 'Wiederherstellungs-E-Mail',
    primaryEmail: 'Primäre E-Mail',
    identityProvider: 'Identitätsanbieter',
    accountId: 'Supabase Benutzer-UUID',
    saveChanges: 'Profil Speichern',
    saving: 'Wird gespeichert...',
    savedSuccess: 'Profil in Supabase PostgreSQL gespeichert.',
  },
  products: {
    title: 'Produktzugriffsverwaltung',
    subtitle: 'Übersicht über Ihre freigegebenen Anwendungen und Rollen im Ökosystem.',
    searchPlaceholder: 'Produkte suchen...',
    filterAll: 'Alle',
    filterActive: 'Aktiv',
    filterPending: 'Sonstige',
    rlsNotice: 'Produktzugriffe sind schreibgeschützt und werden durch PostgreSQL Row Level Security erzwungen.',
    roleLabel: 'Rolle',
    ssoLabel: 'SSO',
    statusActive: 'Aktiv',
    statusRestricted: 'Eingeschränkt',
    statusRevoked: 'Widerrufen',
    statusPending: 'Ausstehend',
    launchSso: 'Starten',
    neverAccessed: 'Noch nicht genutzt',
    lastAccessed: 'Zuletzt genutzt',
    refreshAccess: 'Aktualisieren',
    emptyTitle: 'Noch Kein Produktzugriff Zugewiesen',
    emptyState: 'Für Ihre SB ID sind noch keine autorisierten Produkte in public.sb_user_product_access hinterlegt.',
    filterEmptyState: 'Keine Anwendungen entsprechen Ihren Filterkriterien.',
    clearFilters: 'Filter Zurücksetzen',
  },
  subscriptions: {
    title: 'Abonnements & Lizenzstatus',
    subtitle: 'Schreibgeschützte Lizenzübersicht aus public.sb_subscriptions.',
    providerNoticeTitle: 'Lizenz-Governance & RLS',
    providerNoticeBody:
      'Abonnementdaten unterliegen Row Level Security und können vom Endbenutzer nicht verändert werden.',
    colApplication: 'Anwendung',
    colPlan: 'Tarif / Lizenz',
    colTier: 'Stufe',
    colSeats: 'Plätze',
    colProvider: 'Quelle',
    colReference: 'Referenz-ID',
    colStatus: 'Status',
    providerInternal: 'Interne Freigabe',
    providerNotConfigured: 'Nicht Konfiguriert',
    statusActive: 'Aktiv',
    statusNotLinked: 'Nicht Verknüpft',
    noReference: 'Nicht Zugewiesen',
    emptyState: 'Keine Abonnements oder Lizenzen mit diesem SB ID Konto verknüpft.',
  },
  preferences: {
    title: 'Sprache & Regionale Einstellungen',
    subtitle: 'Wählen Sie Ihre bevorzugte Sprache für SB ID. Englisch ist Standard.',
    languageSectionTitle: 'Oberflächensprache',
    languageSectionDesc: 'Änderungen werden direkt in public.sb_profiles gespeichert.',
    activeLanguage: 'Aktiv',
    rtlNotice: 'Für Arabisch wird automatisch ein Rechts-nach-Links-Layout (RTL) aktiviert.',
    saveSuccess: 'Spracheinstellung gespeichert.',
  },
  security: {
    title: 'Kontosicherheit',
    subtitle: 'Verwalten Sie Ihr Supabase-Passwort und Ihre aktive Sitzung.',
    mfaTitle: 'Multi-Faktor-Authentifizierung (TOTP)',
    mfaDesc: 'Verifizierte MFA-Faktoren in Supabase Authentication.',
    mfaEnabledLabel: 'Verifizierter Faktor Aktiv',
    mfaDisabledLabel: 'Kein TOTP-Faktor',
    passwordTitle: 'Passwort Aktualisieren',
    passwordDescEmail: 'Legen Sie ein neues Passwort für Ihr SB ID Konto fest (mind. 8 Zeichen).',
    newPassword: 'Neues Passwort',
    confirmPassword: 'Passwort Bestätigen',
    passwordMismatch: 'Passwörter stimmen nicht überein.',
    updatePassword: 'Passwort Aktualisieren',
    passwordUpdated: 'Passwort in Supabase Auth aktualisiert.',
    sessionsTitle: 'Aktuelle Authentifizierte Sitzung',
    sessionsDesc: 'Sitzungstoken werden sicher von Supabase Auth verwaltet.',
    currentDevice: 'Aktive Browser-Sitzung',
    providerLabel: 'Anbieter',
    lastSignInLabel: 'Letzte Anmeldung',
    expiresLabel: 'Gültig bis',
    signOutOthers: 'Andere Sitzungen Abmelden',
    signedOutOthersSuccess: 'Alle anderen aktiven Sitzungen wurden abgemeldet.',
  },
  architecture: {
    title: 'Supabase & PostgreSQL RLS Architektur',
    subtitle: 'Skalierbare Identitätsschicht getrennt von SB Business Hub.',
    separationTitle: 'Eigenständige Identitätsplattform',
    separationBody:
      'SB ID fungiert als unabhängige Authentifizierungsinstanz über Supabase Auth und PostgreSQL.',
    rlsTitle: 'PostgreSQL Row Level Security',
    rlsBody:
      'Alle Daten in sb_profiles, sb_user_product_access und sb_subscriptions sind über auth.uid() isoliert.',
    copySql: 'SQL Kopieren',
    copiedSql: 'Kopiert',
    tablesTitle: 'Verbundene Supabase-Tabellen',
  },
  admin: {
    title: 'Admin-Verwaltung & Produktzugriff',
    subtitle: 'Produktberechtigungen über sichere Server-Endpunkte gewähren oder widerrufen.',
    governanceNotice:
      'Nur für autorisierte E-Mail-Adressen in SB_ADMIN_EMAILS sichtbar. Alle Änderungen erfolgen serverseitig bei aktivem Row Level Security.',
    grantSectionTitle: 'Produktzugriff Gewähren',
    grantSectionDesc: 'Registrierten SB ID-Benutzer für einen Produktcode freischalten.',
    userEmailLabel: 'Registrierte Benutzer-E-Mail',
    userEmailPlaceholder: 'member@satriabusiness.co',
    productCodeLabel: 'Produktcode',
    productCodePlaceholder: 'sb-business-hub',
    roleLabel: 'Rolle',
    ssoEnabledLabel: 'SSO Aktivieren',
    grantButton: 'Zugriff Gewähren',
    granting: 'Wird verarbeitet...',
    grantSuccess: 'Produktzugriff erfolgreich gewährt.',
    revokeSuccess: 'Produktzugriff widerrufen.',
    registryTitle: 'Produktzugriffsregister',
    registryDesc: 'Einträge aus public.sb_user_product_access.',
    searchPlaceholder: 'Nach E-Mail, Produktcode oder Status filtern...',
    refreshButton: 'Aktualisieren',
    colUserEmail: 'Benutzer-E-Mail',
    colProductCode: 'Produktcode',
    colAccessStatus: 'Zugriffsstatus',
    colGrantedDate: 'Freigabedatum',
    colActions: 'Aktionen',
    revokeButton: 'Widerrufen',
    regrantButton: 'Aktivieren',
    emptyState: 'Noch keine Produktzugriffseinträge in public.sb_user_product_access vorhanden.',
    filterEmptyState: 'Keine Einträge entsprechen Ihrer Suche.',
  },
};

const zh: TranslationDictionary = {
  brandName: 'SB ID',
  brandSubtitle: 'Satria Business Co.',
  auth: {
    heroTitle: '统一认证身份，连接 Satria Business 全生态应用。',
    heroBody:
      'SB ID 是 Satria Business Co. 的集中式身份认证、产品权限治理与许可状态平台，连接 SB Business Hub 及未来所有数字产品。',
    heroNote: '独立身份控制平面 · Supabase Auth · PostgreSQL 行级安全 (RLS)',
    signInTab: '登录',
    registerTab: '创建 SB ID',
    signInTitle: '欢迎回到 SB ID',
    signInSubtitle: '使用您的 Supabase 账号凭据登录管理统一身份。',
    registerTitle: '注册您的 SB ID',
    registerSubtitle: '为 Satria Business Co. 生态系统建立统一的账号身份。',
    fullNameLabel: '全名',
    fullNamePlaceholder: 'Ayu Pratama',
    organizationLabel: '所属机构',
    organizationPlaceholder: 'Satria Business Co.',
    emailLabel: '工作邮箱',
    emailPlaceholder: 'name@satriabusiness.co',
    passwordLabel: '密码',
    passwordPlaceholder: '至少 8 位字符',
    signInSubmit: '登录 SB ID',
    registerSubmit: '创建 SB ID 账号',
    processing: '正在验证...',
    securityFooter: '由 Supabase Auth 与 PostgreSQL 行级安全策略提供保护。',
    emailConfirmTitle: '已发送验证邮件',
    emailConfirmBody: '请查收邮箱并完成验证链接点击，然后登录以激活您的 SB ID 档案。',
    configMissingTitle: '需要配置 Supabase 参数',
    configMissingBody: '请在环境变量中设置 VITE_SUPABASE_URL 与 VITE_SUPABASE_PUBLISHABLE_KEY。',
  },
  nav: {
    overview: '概览',
    profile: '个人资料',
    products: '产品权限',
    subscriptions: '订阅与许可',
    preferences: '语言偏好',
    security: '账号安全',
    architecture: '系统架构',
    admin: '管理后台',
    signOut: '退出登录',
    identityScope: 'Satria 身份管理中心',
  },
  overview: {
    welcomePrefix: '账号概览',
    subtitle: '集中管理您在 Satria Business Co. 生态中的身份、授权产品与安全状态。',
    uidLabel: 'Supabase 用户 UUID',
    connectedApps: '已授权产品',
    activeLicenses: '有效订阅',
    sessionStatus: '会话状态',
    sessionActive: '已验证',
    securityPosture: 'MFA 因素',
    mfaProtected: '已绑定',
    mfaNotEnrolled: '未绑定',
    ecosystemAppsTitle: '已授权的 Satria 应用',
    ecosystemAppsDesc: '依据 PostgreSQL 行级安全策略分配至您 SB ID 的应用列表。',
    manageAllApps: '查看全部权限',
    subscriptionsTitle: '订阅与许可',
    subscriptionsDesc: '来自 public.sb_subscriptions 的只读许可状态。',
    viewSubscriptions: '查看账本',
    launchApp: '打开应用',
    ssoReady: 'SSO 已启用',
    ssoPaused: 'SSO 已暂停',
    noProductsYet: '当前 SB ID 账号尚未分配任何产品访问权限。',
    noSubscriptionsYet: '当前 SB ID 账号尚未关联任何订阅或许可记录。',
  },
  profile: {
    title: '身份资料管理',
    subtitle: '维护存储在 public.sb_profiles 中的权威个人资料。',
    fullName: '法定全名',
    displayName: '显示名称',
    jobTitle: '职位 / 角色',
    organization: '所属组织',
    phone: '联系电话',
    country: '国家 / 地区',
    timezone: '时区',
    recoveryEmail: '备用恢复邮箱',
    primaryEmail: '主邮箱',
    identityProvider: '认证来源',
    accountId: 'Supabase 用户 UUID',
    saveChanges: '保存资料',
    saving: '保存中...',
    savedSuccess: '个人资料已同步至 Supabase PostgreSQL。',
  },
  products: {
    title: '产品访问管理',
    subtitle: '查看您在 Satria Business Co. 生态中已获授权的应用与角色。',
    searchPlaceholder: '搜索已分配产品...',
    filterAll: '全部产品',
    filterActive: '已激活',
    filterPending: '其他状态',
    rlsNotice: '产品权限为只读状态，由 PostgreSQL 行级安全策略强制执行，用户无法自行赋权。',
    roleLabel: '角色',
    ssoLabel: 'SSO',
    statusActive: '正常',
    statusRestricted: '已限制',
    statusRevoked: '已撤销',
    statusPending: '待激活',
    launchSso: '打开应用',
    neverAccessed: '尚未访问',
    lastAccessed: '最近访问',
    refreshAccess: '刷新权限',
    emptyTitle: '尚未授予任何产品访问权限',
    emptyState: '您的 SB ID 尚未在 public.sb_user_product_access 中获得授权应用，需由管理员或已验证的许可服务分配。',
    filterEmptyState: '没有符合当前筛选条件的应用。',
    clearFilters: '清除筛选',
  },
  subscriptions: {
    title: '订阅与许可状态',
    subtitle: '从 public.sb_subscriptions 读取的只读许可台账。',
    providerNoticeTitle: '许可治理与 RLS 保护',
    providerNoticeBody: '订阅状态受 PostgreSQL 行级安全策略保护，终端用户无法自行篡改。',
    colApplication: '应用',
    colPlan: '方案 / 许可',
    colTier: '层级',
    colSeats: '席位',
    colProvider: '计费来源',
    colReference: '许可编号',
    colStatus: '状态',
    providerInternal: '内部核心授权',
    providerNotConfigured: '未配置',
    statusActive: '有效',
    statusNotLinked: '未绑定',
    noReference: '未分配',
    emptyState: '您的 SB ID 账号暂无关联的订阅或许可记录。',
  },
  preferences: {
    title: '语言与区域偏好',
    subtitle: '选择 SB ID 界面显示语言，默认语言为英语。',
    languageSectionTitle: '界面语言',
    languageSectionDesc: '更改将立即生效并保存至 public.sb_profiles。',
    activeLanguage: '当前使用',
    rtlNotice: '选择阿拉伯语时系统将自动切换为从右到左 (RTL) 布局。',
    saveSuccess: '语言偏好已保存。',
  },
  security: {
    title: '账号安全设置',
    subtitle: '管理您的 Supabase Auth 登录凭据与当前会话。',
    mfaTitle: '多因素认证 (TOTP)',
    mfaDesc: '已在 Supabase Authentication 中注册的已验证 MFA 因素。',
    mfaEnabledLabel: '已验证因素已启用',
    mfaDisabledLabel: '未注册 TOTP 因素',
    passwordTitle: '更新账号密码',
    passwordDescEmail: '为您的 SB ID 账号设置新密码（至少 8 位字符）。',
    newPassword: '新密码',
    confirmPassword: '确认新密码',
    passwordMismatch: '两次输入的密码不一致。',
    updatePassword: '更新密码',
    passwordUpdated: '密码已在 Supabase Auth 中更新。',
    sessionsTitle: '当前已验证会话',
    sessionsDesc: '会话令牌由 Supabase Auth 安全管理并自动刷新。',
    currentDevice: '当前浏览器会话',
    providerLabel: '认证方式',
    lastSignInLabel: '最近登录',
    expiresLabel: '令牌过期时间',
    signOutOthers: '退出其他设备会话',
    signedOutOthersSuccess: '已退出所有其他活跃会话。',
  },
  architecture: {
    title: 'Supabase 与 PostgreSQL 行级安全架构',
    subtitle: '面向未来生态扩展的身份认证拓扑，与 SB Business Hub 保持独立。',
    separationTitle: '独立身份控制层',
    separationBody: 'SB ID 通过 Supabase Auth 与 PostgreSQL 提供集中式身份治理。',
    rlsTitle: 'PostgreSQL 行级安全 (RLS) 策略',
    rlsBody: 'sb_profiles、sb_user_product_access 与 sb_subscriptions 均通过 auth.uid() 严格隔离。',
    copySql: '复制 SQL 脚本',
    copiedSql: '已复制',
    tablesTitle: '已连接的 Supabase 数据表',
  },
  admin: {
    title: '管理员控制台与产品权限管理',
    subtitle: '通过安全的服务端接口为用户授予或撤销 Satria Business Co. 产品访问权限。',
    governanceNotice:
      '仅限 SB_ADMIN_EMAILS 中的已验证管理员可见。所有变更均在服务端使用 Service Role 执行，同时保持行级安全 (RLS) 开启。',
    grantSectionTitle: '授予产品访问权限',
    grantSectionDesc: '为已注册的 SB ID 用户分配指定产品代码权限。',
    userEmailLabel: '已注册用户邮箱',
    userEmailPlaceholder: 'member@satriabusiness.co',
    productCodeLabel: '产品代码',
    productCodePlaceholder: 'sb-business-hub',
    roleLabel: '访问角色',
    ssoEnabledLabel: '启用 SSO 跳转',
    grantButton: '授予产品权限',
    granting: '处理中...',
    grantSuccess: '已成功授予产品访问权限。',
    revokeSuccess: '已撤销产品访问权限。',
    registryTitle: '产品权限台账',
    registryDesc: 'public.sb_user_product_access 中的权威授权记录。',
    searchPlaceholder: '按邮箱、产品代码或状态筛选...',
    refreshButton: '刷新',
    colUserEmail: '用户邮箱',
    colProductCode: '产品代码',
    colAccessStatus: '访问状态',
    colGrantedDate: '授权日期',
    colActions: '操作',
    revokeButton: '撤销',
    regrantButton: '激活',
    emptyState: 'public.sb_user_product_access 中暂无产品访问记录。',
    filterEmptyState: '没有符合筛选条件的记录。',
  },
};

const ar: TranslationDictionary = {
  brandName: 'SB ID',
  brandSubtitle: 'Satria Business Co.',
  auth: {
    heroTitle: 'هوية رقمية موحدة وموثوقة عبر منظومة Satria Business.',
    heroBody:
      'تعمل منصة SB ID كمركز موحد للمصادقة وإدارة صلاحيات المنتجات وحالة التراخيص التي تربط SB Business Hub وجميع تطبيقات Satria Business Co. المستقبلية.',
    heroNote: 'طبقة هوية مستقلة · مصادقة Supabase · أمان الصفوف PostgreSQL RLS',
    signInTab: 'تسجيل الدخول',
    registerTab: 'إنشاء SB ID',
    signInTitle: 'مرحباً بعودتك إلى SB ID',
    signInSubtitle: 'قم بالمصادقة باستخدام بيانات Supabase الخاصة بك.',
    registerTitle: 'إنشاء حساب SB ID',
    registerSubtitle: 'أنشئ هوية مؤسسية موحدة للوصول إلى جميع منتجات Satria Business Co.',
    fullNameLabel: 'الاسم الكامل',
    fullNamePlaceholder: 'Ayu Pratama',
    organizationLabel: 'المؤسسة',
    organizationPlaceholder: 'Satria Business Co.',
    emailLabel: 'البريد الإلكتروني للعمل',
    emailPlaceholder: 'name@satriabusiness.co',
    passwordLabel: 'كلمة المرور',
    passwordPlaceholder: '8 أحرف على الأقل',
    signInSubmit: 'تسجيل الدخول إلى SB ID',
    registerSubmit: 'إنشاء حساب SB ID',
    processing: 'جارٍ التحقق...',
    securityFooter: 'محمي بواسطة Supabase Auth وسياسات أمان الصفوف PostgreSQL RLS.',
    emailConfirmTitle: 'تم إرسال بريد التحقق',
    emailConfirmBody: 'يرجى مراجعة بريدك الإلكتروني وتأكيد الحساب قبل تسجيل الدخول.',
    configMissingTitle: 'إعداد Supabase مطلوب',
    configMissingBody: 'يرجى تعيين VITE_SUPABASE_URL و VITE_SUPABASE_PUBLISHABLE_KEY في متغيرات البيئة.',
  },
  nav: {
    overview: 'نظرة عامة',
    profile: 'الملف الشخصي',
    products: 'صلاحيات المنتجات',
    subscriptions: 'الاشتراكات',
    preferences: 'اللغة',
    security: 'الأمان',
    architecture: 'البنية التقنية',
    admin: 'الإدارة',
    signOut: 'تسجيل الخروج',
    identityScope: 'بوابة هوية Satria',
  },
  overview: {
    welcomePrefix: 'ملخص الحساب',
    subtitle: 'تحكم مركزي في هويتك وتطبيقات Satria Business Co. ومستوى الأمان.',
    uidLabel: 'معرف Supabase UUID',
    connectedApps: 'التطبيقات المصرح بها',
    activeLicenses: 'الاشتراكات النشطة',
    sessionStatus: 'حالة الجلسة',
    sessionActive: 'موثقة',
    securityPosture: 'عوامل MFA',
    mfaProtected: 'مفعّل',
    mfaNotEnrolled: 'غير مسجل',
    ecosystemAppsTitle: 'تطبيقات Satria المصرح بها',
    ecosystemAppsDesc: 'المنتجات الممنوحة لحساب SB ID الخاص بك وفق أمان الصفوف RLS.',
    manageAllApps: 'عرض كافة الصلاحيات',
    subscriptionsTitle: 'الاشتراكات والتراخيص',
    subscriptionsDesc: 'حالة التراخيص للقراءة فقط من public.sb_subscriptions.',
    viewSubscriptions: 'عرض السجل',
    launchApp: 'تشغيل التطبيق',
    ssoReady: 'SSO مفعّل',
    ssoPaused: 'SSO متوقف',
    noProductsYet: 'لم يتم تعيين أي صلاحيات منتجات لهذا الحساب بعد.',
    noSubscriptionsYet: 'لا توجد سجلات اشتراك مرتبطة بهذا الحساب بعد.',
  },
  profile: {
    title: 'الملف الشخصي للهوية',
    subtitle: 'حافظ على بيانات ملفك المخزنة في public.sb_profiles.',
    fullName: 'الاسم القانوني الكامل',
    displayName: 'اسم العرض',
    jobTitle: 'المسمى الوظيفي',
    organization: 'المؤسسة',
    phone: 'رقم الهاتف',
    country: 'الدولة',
    timezone: 'المنطقة الزمنية',
    recoveryEmail: 'بريد الاسترداد',
    primaryEmail: 'البريد الأساسي',
    identityProvider: 'مزود الهوية',
    accountId: 'معرف مستخدم Supabase',
    saveChanges: 'حفظ الملف الشخصي',
    saving: 'جارٍ الحفظ...',
    savedSuccess: 'تمت مزامنة الملف الشخصي مع Supabase PostgreSQL.',
  },
  products: {
    title: 'إدارة صلاحيات المنتجات',
    subtitle: 'استعرض التطبيقات والأدوار المصرح بها ضمن منظومة Satria Business Co.',
    searchPlaceholder: 'ابحث عن المنتجات...',
    filterAll: 'الكل',
    filterActive: 'نشط',
    filterPending: 'حالات أخرى',
    rlsNotice: 'صلاحيات المنتجات للقراءة فقط ومحمية بسياسات PostgreSQL RLS.',
    roleLabel: 'الدور',
    ssoLabel: 'SSO',
    statusActive: 'نشط',
    statusRestricted: 'مقيد',
    statusRevoked: 'ملغى',
    statusPending: 'قيد الانتظار',
    launchSso: 'فتح التطبيق',
    neverAccessed: 'لم يتم الوصول بعد',
    lastAccessed: 'آخر وصول',
    refreshAccess: 'تحديث الصلاحيات',
    emptyTitle: 'لم يتم منح أي صلاحيات منتجات بعد',
    emptyState: 'لا يمتلك حساب SB ID الخاص بك أي منتجات مصرح بها في public.sb_user_product_access حتى الآن.',
    filterEmptyState: 'لا توجد تطبيقات مطابقة لمعايير البحث الحالية.',
    clearFilters: 'مسح التصفية',
  },
  subscriptions: {
    title: 'حالة الاشتراكات والتراخيص',
    subtitle: 'سجل تراخيص للقراءة فقط من public.sb_subscriptions.',
    providerNoticeTitle: 'حوكمة التراخيص وسياسات RLS',
    providerNoticeBody:
      'تخضع بيانات الاشتراك لسياسات Row Level Security ولا يمكن تعديلها من قبل المستخدم.',
    colApplication: 'التطبيق',
    colPlan: 'الخطة / الترخيص',
    colTier: 'الفئة',
    colSeats: 'المقاعد',
    colProvider: 'مصدر الفوترة',
    colReference: 'رقم المرجع',
    colStatus: 'الحالة',
    providerInternal: 'منحة داخلية أساسية',
    providerNotConfigured: 'غير مهيأ',
    statusActive: 'نشط',
    statusNotLinked: 'غير مرتبط',
    noReference: 'غير مخصص',
    emptyState: 'لا توجد اشتراكات أو تراخيص مرتبطة بحساب SB ID الخاص بك.',
  },
  preferences: {
    title: 'تفضيلات اللغة والمنطقة',
    subtitle: 'اختر لغة واجهة منصة SB ID. اللغة الإنجليزية هي الافتراضية.',
    languageSectionTitle: 'لغة الواجهة',
    languageSectionDesc: 'تُحفظ التغييرات مباشرة في public.sb_profiles.',
    activeLanguage: 'نشطة',
    rtlNotice: 'يتم تطبيق تخطيط من اليمين إلى اليسار (RTL) تلقائياً للغة العربية.',
    saveSuccess: 'تم حفظ تفضيل اللغة.',
  },
  security: {
    title: 'إعدادات أمان الحساب',
    subtitle: 'إدارة كلمة مرور Supabase Auth والجلسة النشطة.',
    mfaTitle: 'المصادقة متعددة العوامل (TOTP)',
    mfaDesc: 'عوامل التحقق المسجلة والموثقة لدى Supabase Authentication.',
    mfaEnabledLabel: 'عامل تحقق مفعّل',
    mfaDisabledLabel: 'لا يوجد عامل TOTP مسجل',
    passwordTitle: 'تحديث كلمة مرور الحساب',
    passwordDescEmail: 'عيّن كلمة مرور جديدة لحساب SB ID الخاص بك (8 أحرف على الأقل).',
    newPassword: 'كلمة المرور الجديدة',
    confirmPassword: 'تأكيد كلمة المرور الجديدة',
    passwordMismatch: 'كلمتا المرور غير متطابقتين.',
    updatePassword: 'تحديث كلمة المرور',
    passwordUpdated: 'تم تحديث كلمة المرور في Supabase Auth.',
    sessionsTitle: 'الجلسة المصادق عليها الحالية',
    sessionsDesc: 'تُدار رموز الجلسة وتُحدَّث بأمان بواسطة Supabase Auth.',
    currentDevice: 'جلسة المتصفح النشطة',
    providerLabel: 'مزود المصادقة',
    lastSignInLabel: 'آخر تسجيل دخول',
    expiresLabel: 'انتهاء الصلاحية',
    signOutOthers: 'تسجيل الخروج من الجلسات الأخرى',
    signedOutOthersSuccess: 'تم تسجيل الخروج من جميع الجلسات النشطة الأخرى.',
  },
  architecture: {
    title: 'بنية Supabase و PostgreSQL RLS',
    subtitle: 'تصميم قابل للتوسع يفصل SB ID عن تطبيقات Satria Business Co. المستقبلية.',
    separationTitle: 'طبقة هوية مستقلة عن SB Business Hub',
    separationBody:
      'يعمل SB ID كسلطة مستقلة للهوية عبر Supabase Auth و PostgreSQL.',
    rlsTitle: 'سياسات PostgreSQL Row Level Security',
    rlsBody:
      'جميع البيانات في sb_profiles و sb_user_product_access و sb_subscriptions معزولة حسب auth.uid().',
    copySql: 'نسخ كود SQL',
    copiedSql: 'تم النسخ',
    tablesTitle: 'جداول Supabase المتصلة',
  },
  admin: {
    title: 'لوحة الإدارة وصلاحيات المنتجات',
    subtitle: 'منح أو إلغاء صلاحيات منتجات Satria Business Co. عبر نقاط نهاية خادم آمنة.',
    governanceNotice:
      'متاح فقط للمسؤولين المصرح لهم في SB_ADMIN_EMAILS. يتم تنفيذ جميع العمليات على الخادم مع بقاء سياسات Row Level Security مفعلة.',
    grantSectionTitle: 'منح صلاحية منتج',
    grantSectionDesc: 'تفويض مستخدم SB ID مسجل للوصول إلى رمز منتج محدد.',
    userEmailLabel: 'البريد الإلكتروني للمستخدم المسجل',
    userEmailPlaceholder: 'member@satriabusiness.co',
    productCodeLabel: 'رمز المنتج',
    productCodePlaceholder: 'sb-business-hub',
    roleLabel: 'الدور',
    ssoEnabledLabel: 'تفعيل الدخول الموحد SSO',
    grantButton: 'منح صلاحية المنتج',
    granting: 'جارٍ التنفيذ...',
    grantSuccess: 'تم منح صلاحية المنتج بنجاح.',
    revokeSuccess: 'تم إلغاء صلاحية المنتج.',
    registryTitle: 'سجل صلاحيات المنتجات',
    registryDesc: 'سجلات التفويض في public.sb_user_product_access.',
    searchPlaceholder: 'تصفية حسب البريد أو رمز المنتج أو الحالة...',
    refreshButton: 'تحديث',
    colUserEmail: 'البريد الإلكتروني',
    colProductCode: 'رمز المنتج',
    colAccessStatus: 'حالة الوصول',
    colGrantedDate: 'تاريخ المنح',
    colActions: 'الإجراءات',
    revokeButton: 'إلغاء',
    regrantButton: 'تفعيل',
    emptyState: 'لا توجد سجلات صلاحيات منتجات في public.sb_user_product_access بعد.',
    filterEmptyState: 'لا توجد سجلات مطابقة لبحثك.',
  },
};

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  en,
  id,
  es,
  fr,
  de,
  zh,
  ar,
};

export function getLanguageMeta(lang: SupportedLanguage): LanguageOption {
  return LANGUAGE_OPTIONS.find((item) => item.code === lang) ?? LANGUAGE_OPTIONS[0];
}

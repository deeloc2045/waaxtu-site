import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, UserCheck, Database, Building2, RefreshCw, Smartphone, Key, Lock, LogIn, LogOut, AlertCircle, CheckCircle2, Eye, EyeOff, Mail, Users, Megaphone, BarChart3, Film, Sparkles, Newspaper, Trash2 } from 'lucide-react';
import { tonssbase, ADMIN_UID, ADMIN_EMAIL, PROJECT_NAME, ApkReleaseInfo, subscribeToApkInfo, updateApkReleaseInfo, SiteStats, subscribeToSiteStats, getAdminAccessToken, isSuperAdminUser } from '../lib/tonssbase';
import { useToast } from '../contexts/ToastContext';
import { AdminAdsManager } from './AdminAdsManager';
import { AdminSeoManager } from './AdminSeoManager';
import { AdminBlogManager } from './AdminBlogManager';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface HostRegistration {
  id: string;
  fullName: string;
  phone: string;
  neighborhood: string;
  propertyType: string;
  payoutWallet: string;
  boostOption: boolean;
  status: string;
  createdAt?: any;
}

interface NewsletterSubscriber {
  id: string;
  email: string;
  language?: string;
  source?: string;
  subscribedAt?: any;
}

interface PartnershipContact {
  id: string;
  name: string;
  company?: string;
  phone: string;
  email: string;
  message: string;
  source?: string;
  submittedAt?: any;
}

export const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose }) => {
  // Authentication state - always start unauthenticated when modal opens
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState(''); // Honeypot anti-bot
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [lockedUntil, setLockedUntil] = useState<number>(0);
  const [mfaRequired, setMfaRequired] = useState<boolean>(false);
  const [mfaFactorId, setMfaFactorId] = useState<string>('');
  const [mfaCode, setMfaCode] = useState<string>('');

  // Tabs state
  const [activeTab, setActiveTab] = useState<'account' | 'hosts' | 'apk' | 'ads' | 'newsletter' | 'contacts' | 'seo' | 'blog'>('account');
  const [hosts, setHosts] = useState<HostRegistration[]>([]);
  const [loadingHosts, setLoadingHosts] = useState(true);

  // Newsletter
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loadingSubscribers, setLoadingSubscribers] = useState(true);

  // Contacts
  const [contacts, setContacts] = useState<PartnershipContact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [deletingContactId, setDeletingContactId] = useState<string | null>(null);

  const handleDeleteContact = async (id: string, name: string) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer la demande de partenariat de "${name}" ?`)) {
      return;
    }
    setDeletingContactId(id);
    try {
      if (!tonssbase) throw new Error('TonssBase non configuré');
      const { error } = await tonssbase.from('partnership_contacts').delete().eq('id', id);
      if (error) throw error;
      setContacts((prev) => prev.filter((c) => c.id !== id));
      toast('Demande de partenariat supprimée avec succès');
    } catch (err) {
      console.error('Error deleting partnership contact:', err);
      toast('Erreur lors de la suppression de la demande');
    } finally {
      setDeletingContactId(null);
    }
  };

  // Stats
  const [siteStats, setSiteStats] = useState<SiteStats | null>(null);

  // APK management
  const [apkInfo, setApkInfo] = useState<ApkReleaseInfo | null>(null);
  const [adminVersion, setAdminVersion] = useState('');
  const [adminUrl, setAdminUrl] = useState('');
  const [adminSize, setAdminSize] = useState('');
  const [savingApk, setSavingApk] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const { toast } = useToast();

  // SMTP Service Status
  const [smtpStatus, setSmtpStatus] = useState<{ configured: boolean; connected?: boolean; message?: string; host?: string; port?: number; user?: string; from?: string; adminEmail?: string } | null>(null);
  const [checkingSmtp, setCheckingSmtp] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);

  const fetchSmtpStatus = async () => {
    setCheckingSmtp(true);
    try {
      const token = await getAdminAccessToken();
      const res = await fetch('/api/smtp-status', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      setSmtpStatus(data);
    } catch {
      setSmtpStatus({ configured: false, message: 'Serveur API indisponible' });
    } finally {
      setCheckingSmtp(false);
    }
  };

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    const targetEmail = smtpStatus?.adminEmail || 'contact@waaxtu-app.online';
    try {
      const token = await getAdminAccessToken();
      const res = await fetch('/api/test-smtp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ to: targetEmail }),
      });
      const data = await res.json();
      if (data.success) {
        toast(`Email de test SMTP envoyé à ${targetEmail} !`);
      } else {
        toast(data.message || 'Échec du test SMTP.');
      }
    } catch {
      toast('Erreur lors du test d\'envoi SMTP.');
    } finally {
      setTestingSmtp(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && activeTab === 'account') {
      fetchSmtpStatus();
    }
  }, [isAuthenticated, activeTab]);

  // Always reset authentication state when modal opens or closes
  useEffect(() => {
    if (!isOpen) {
      setIsAuthenticated(false);
      setPasswordInput('');
      setLoginError('');
      sessionStorage.removeItem('waaxtu_admin_auth');
    }
  }, [isOpen]);

  const handleClose = () => {
    setIsAuthenticated(false);
    setPasswordInput('');
    setLoginError('');
    sessionStorage.removeItem('waaxtu_admin_auth');
    onClose();
  };

  useEffect(() => {
    if (!isOpen || !isAuthenticated) return;

    let active = true;

    const fetchHosts = async () => {
      if (!tonssbase || !active) {
        setLoadingHosts(false);
        return;
      }
      const { data, error } = await tonssbase
        .from('host_registrations')
        .select('*')
        .order('created_at', { ascending: false });
      if (!active) return;
      if (error) {
        console.warn('TonssBase host list error:', error);
      } else {
        setHosts(
          (data || []).map((r: any) => ({
            id: r.id,
            fullName: r.full_name,
            phone: r.phone,
            neighborhood: r.neighborhood,
            propertyType: r.property_type,
            payoutWallet: r.payout_wallet,
            boostOption: r.boost_option,
            status: r.status,
            createdAt: r.created_at,
          }))
        );
      }
      setLoadingHosts(false);
    };

    const fetchSubscribers = async () => {
      if (!tonssbase || !active) {
        setLoadingSubscribers(false);
        return;
      }
      const { data, error } = await tonssbase
        .from('newsletter_subscribers')
        .select('*')
        .order('subscribed_at', { ascending: false });
      if (!active) return;
      if (error) {
        console.warn('TonssBase subscribers list error:', error);
      } else {
        setSubscribers(
          (data || []).map((r: any) => ({
            id: r.id,
            email: r.email,
            language: r.language,
            source: r.source,
            subscribedAt: r.subscribed_at,
          }))
        );
      }
      setLoadingSubscribers(false);
    };

    const fetchContacts = async () => {
      if (!tonssbase || !active) {
        setLoadingContacts(false);
        return;
      }
      const { data, error } = await tonssbase
        .from('partnership_contacts')
        .select('*')
        .order('submitted_at', { ascending: false });
      if (!active) return;
      if (error) {
        console.warn('TonssBase contacts list error:', error);
      } else {
        setContacts(
          (data || []).map((r: any) => ({
            id: r.id,
            name: r.name,
            company: r.company,
            phone: r.phone,
            email: r.email,
            message: r.message,
            source: r.source,
            submittedAt: r.submitted_at,
          }))
        );
      }
      setLoadingContacts(false);
    };

    fetchHosts();
    fetchSubscribers();
    fetchContacts();

    const adminChannel = tonssbase
      ? tonssbase
          .channel(`admin_modal_${Math.random().toString(36).slice(2, 8)}`)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'host_registrations' }, fetchHosts)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'newsletter_subscribers' }, fetchSubscribers)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'partnership_contacts' }, fetchContacts)
          .subscribe()
      : null;

    // Listen to APK info
    const unsubApk = subscribeToApkInfo((info) => {
      setApkInfo(info);
      setAdminVersion(info.version || '1.2.0');
      setAdminUrl(info.downloadUrl || '');
      setAdminSize(info.fileSize || '18.4 MB');
    });

    // Listen to site stats
    const unsubStats = subscribeToSiteStats((stats) => {
      setSiteStats(stats);
    });

    return () => {
      active = false;
      if (tonssbase && adminChannel) {
        tonssbase.removeChannel(adminChannel);
      }
      unsubApk();
      unsubStats();
    };
  }, [isOpen, isAuthenticated]);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (lockedUntil > Date.now()) {
      const mins = Math.ceil((lockedUntil - Date.now()) / 60000);
      setLoginError(`Accès temporairement bloqué (${mins} min restantes).`);
      return;
    }

    // Honeypot check: if a bot filled website_url, trap and lock immediately
    if (websiteUrl.trim().length > 0) {
      await fetch('/api/admin/auth-guard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ website_url: websiteUrl, email: emailInput.trim() }),
      }).catch(() => {});
      setLockedUntil(Date.now() + 15 * 60 * 1000);
      setLoginError('Accès bloqué.');
      return;
    }

    setLoggingIn(true);
    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanPass = passwordInput;

    if (!cleanEmail || !cleanPass) {
      setLoginError('Veuillez entrer votre email et votre mot de passe administrateur.');
      setLoggingIn(false);
      return;
    }

    // Pre-check server brute-force guard
    try {
      const guardRes = await fetch('/api/admin/auth-guard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'check', email: cleanEmail }),
      });
      if (guardRes.status === 429 || guardRes.status === 403) {
        const guardData = await guardRes.json().catch(() => ({}));
        setLockedUntil(Date.now() + (guardData.remainingMinutes || 15) * 60 * 1000);
        setLoginError(guardData.message || 'Accès bloqué pendant 15 minutes.');
        setLoggingIn(false);
        return;
      }
    } catch {
      // Continue to TonssBase Auth if guard endpoint unreachable
    }

    if (cleanEmail !== ADMIN_EMAIL.toLowerCase()) {
      await fetch('/api/admin/auth-guard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'record_failure', email: cleanEmail }),
      }).catch(() => {});
      setLoginError('Email ou mot de passe incorrect.');
      setLoggingIn(false);
      return;
    }

    if (!tonssbase) {
      setLoginError('TonssBase n\'est pas configuré.');
      setLoggingIn(false);
      return;
    }

    try {
      const { data, error } = await tonssbase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPass,
      });

      if (error || !data.user || !isSuperAdminUser(data.user)) {
        if (data?.user) await tonssbase.auth.signOut().catch(() => {});
        const failRes = await fetch('/api/admin/auth-guard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'record_failure', email: cleanEmail }),
        }).catch(() => null);
        if (failRes && failRes.status === 429) {
          const failData = await failRes.json().catch(() => ({}));
          setLockedUntil(Date.now() + 15 * 60 * 1000);
          setLoginError(failData.message || 'Trop d\'échecs. Bloqué pendant 15 minutes.');
        } else {
          setLoginError('Email ou mot de passe incorrect.');
        }
        setLoggingIn(false);
        return;
      }

      // Check 2FA / MFA requirement if enrolled on TonssBase Auth
      const { data: mfaData } = await tonssbase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (mfaData && mfaData.nextLevel === 'aal2' && mfaData.currentLevel !== 'aal2') {
        const { data: factorsData } = await tonssbase.auth.mfa.listFactors();
        const totpFactor = factorsData?.totp?.[0];
        if (totpFactor) {
          setMfaFactorId(totpFactor.id);
          setMfaRequired(true);
          setLoggingIn(false);
          return;
        }
      }

      await fetch('/api/admin/auth-guard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'record_success', email: cleanEmail }),
      }).catch(() => {});

      setIsAuthenticated(true);
      setLoginError('');
    } catch (err: any) {
      console.error('TonssBase admin login error:', err);
      setLoginError('Erreur de connexion à TonssBase Auth.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tonssbase || !mfaFactorId || !mfaCode.trim()) return;
    setLoggingIn(true);
    setLoginError('');
    try {
      const { error } = await tonssbase.auth.mfa.challengeAndVerify({
        factorId: mfaFactorId,
        code: mfaCode.trim(),
      });
      if (error) {
        setLoginError('Code 2FA invalide.');
      } else {
        await fetch('/api/admin/auth-guard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'record_success', email: emailInput.trim().toLowerCase() }),
        }).catch(() => {});
        setMfaRequired(false);
        setMfaCode('');
        setIsAuthenticated(true);
      }
    } catch {
      setLoginError('Erreur lors de la vérification 2FA.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    setIsAuthenticated(false);
    setMfaRequired(false);
    setMfaCode('');
    setPasswordInput('');
    sessionStorage.removeItem('waaxtu_admin_auth');
    if (tonssbase) {
      await tonssbase.auth.signOut().catch(() => {});
    }
  };

  const handleUpdateApk = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingApk(true);
    setStatusMsg('');
    try {
      await updateApkReleaseInfo({
        version: adminVersion.trim(),
        downloadUrl: adminUrl.trim(),
        fileSize: adminSize.trim(),
        fileName: `Waaxtu_v${adminVersion.trim()}.apk`,
        releaseDate: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
      });
      setStatusMsg('✅ Version APK mise à jour avec succès dans TonssBase !');
      toast('Version APK mise à jour avec succès !');
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (e) {
      setStatusMsg('❌ Erreur de sauvegarde TonssBase.');
      toast('Erreur lors de la mise à jour de la version APK.', 'error');
    } finally {
      setSavingApk(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className={`bg-white rounded-3xl ${activeTab === 'ads' || activeTab === 'seo' ? 'max-w-4xl' : 'max-w-2xl'} w-full p-6 sm:p-8 shadow-2xl relative border border-slate-200 text-slate-900 my-auto transition-all`}>
        
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors z-10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-12 h-12 rounded-2xl bg-purple-700 text-white flex items-center justify-center shadow-lg shadow-purple-700/20 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-extrabold font-['Cabinet_Grotesk'] text-slate-900">
                Espace Administrateur
              </h3>
              {isAuthenticated && (
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full border border-emerald-300">
                  Connecté (Super Admin)
                </span>
              )}
            </div>
          </div>

          {isAuthenticated && (
            <button
              onClick={handleLogout}
              className="text-xs font-bold text-rose-600 hover:text-rose-800 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl flex items-center gap-1 transition-colors cursor-pointer mr-8"
              title="Se déconnecter"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          )}
        </div>

        {/* LOGIN SCREEN WHEN NOT AUTHENTICATED */}
        {!isAuthenticated ? (
          <div className="py-6 space-y-6">
            <div className="bg-gradient-to-br from-purple-900 to-slate-900 text-white p-5 rounded-2xl shadow-lg border border-purple-500/20 space-y-2">
              <div className="flex items-center gap-2 text-xs font-black uppercase text-orange-400">
                <Lock className="w-4 h-4 text-orange-400" />
                <span>Connexion Sécurisée Administrateur</span>
              </div>
              <p className="text-xs text-slate-300">
                Veuillez vous authentifier pour accéder à la gestion des versions APK et des dossiers bailleurs.
              </p>
            </div>

            {mfaRequired ? (
              <form onSubmit={handleVerifyMfa} className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className="block font-bold text-slate-800">Code d'authentification 2FA (TOTP) :</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder="123456"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl py-3 px-3 text-center tracking-widest text-base font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                {loginError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loggingIn}
                  className="w-full bg-purple-700 hover:bg-purple-800 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Valider le code 2FA</span>
                </button>
              </form>
            ) : (
            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              {/* Honeypot anti-bot invisible */}
              <input
                type="text"
                name="website_url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ display: 'none' }}
              />
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-800">Email Administrateur :</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    disabled={lockedUntil > Date.now()}
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="contact@waaxtu-app.online"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl py-3 px-3 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600 disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-800">Mot de passe Administrateur :</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    disabled={lockedUntil > Date.now()}
                    placeholder="Tapez votre mot de passe..."
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl py-3 pl-3 pr-10 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600 disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-purple-600 focus:outline-none transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loggingIn || lockedUntil > Date.now()}
                  className="w-full bg-purple-700 hover:bg-purple-800 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loggingIn ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Vérification...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>Se Connecter à l'Espace Admin</span>
                    </>
                  )}
                </button>
              </div>
            </form>
            )}
          </div>
        ) : (
          /* AUTHENTICATED ADMIN PANEL */
          <>
            {/* Navigation Tabs */}
            <div className="flex flex-wrap gap-2 my-4 p-1 bg-slate-100 rounded-2xl">
              <button
                onClick={() => setActiveTab('account')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[100px] ${
                  activeTab === 'account' ? 'bg-white text-purple-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Compte</span>
              </button>
              <button
                onClick={() => setActiveTab('hosts')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[100px] ${
                  activeTab === 'hosts' ? 'bg-white text-purple-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Bailleurs ({hosts.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('apk')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[100px] ${
                  activeTab === 'apk' ? 'bg-white text-purple-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>AdminApp</span>
              </button>
              <button
                onClick={() => setActiveTab('ads')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[100px] ${
                  activeTab === 'ads' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Film className="w-3.5 h-3.5 text-orange-600" />
                <span>Pubs Hôtels</span>
              </button>
              <button
                onClick={() => setActiveTab('newsletter')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[100px] ${
                  activeTab === 'newsletter' ? 'bg-white text-purple-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Newsletter ({subscribers.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('contacts')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[100px] ${
                  activeTab === 'contacts' ? 'bg-white text-purple-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Megaphone className="w-3.5 h-3.5" />
                <span>Partenariats ({contacts.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('blog')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[110px] ${
                  activeTab === 'blog' ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Newspaper className="w-3.5 h-3.5 text-amber-200" />
                <span>Blog & Actualités</span>
              </button>
              <button
                onClick={() => setActiveTab('seo')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[100px] ${
                  activeTab === 'seo' ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Google AI SEO</span>
              </button>
            </div>

            {/* Tab 1: Account Info */}
            {activeTab === 'account' && (
              <div className="space-y-4 py-2">
                <div className="bg-gradient-to-br from-purple-950 to-slate-900 text-white p-5 rounded-2xl space-y-3 shadow-lg border border-purple-500/20">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
                      Profil Administrateur Configuré
                    </span>
                    <Lock className="w-4 h-4 text-purple-400" />
                  </div>
                  
                  <div className="space-y-2 text-xs">
                    <div>
                      <div className="text-slate-400 font-medium">Email Administrateur :</div>
                      <div className="text-sm font-extrabold text-white">{emailInput || 'contact@waaxtu-app.online'}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 font-medium">Rôle & Privilèges :</div>
                      <div className="font-bold text-emerald-400">Super Admin (Droits complets)</div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-2">
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-purple-700" />
                    <span>Espace Administrateur Sécurisé</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    Ce compte administrateur a accès aux dossiers bailleurs et aux statistiques de téléchargement.
                  </p>
                </div>

                {/* SMTP Email Service Status */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-purple-700" />
                      <span>Service d'envoi d'emails (SMTP)</span>
                    </div>
                    <button
                      type="button"
                      onClick={fetchSmtpStatus}
                      disabled={checkingSmtp}
                      className="text-[11px] text-purple-700 hover:text-purple-900 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${checkingSmtp ? 'animate-spin' : ''}`} />
                      <span>Actualiser</span>
                    </button>
                  </div>

                  {smtpStatus ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${smtpStatus.configured && smtpStatus.connected ? 'bg-emerald-500 ring-2 ring-emerald-200' : smtpStatus.configured ? 'bg-amber-500' : 'bg-slate-400'}`}></span>
                        <span className="font-semibold text-slate-800">
                          {smtpStatus.configured && smtpStatus.connected
                            ? `Opérationnel (${smtpStatus.host}:${smtpStatus.port})`
                            : smtpStatus.configured
                            ? `Configuré (${smtpStatus.host})`
                            : 'En attente des paramètres SMTP (.env)'}
                        </span>
                      </div>

                      <p className="text-slate-500 leading-relaxed text-[11px]">
                        {smtpStatus.configured
                          ? `Notifications envoyées depuis ${smtpStatus.from || smtpStatus.user} vers ${smtpStatus.adminEmail || emailInput || 'contact@waaxtu-app.online'}.`
                          : 'Configurez SMTP_HOST, SMTP_PORT, SMTP_USER et SMTP_PASS dans les paramètres de l\'application pour activer l\'envoi automatique.'}
                      </p>

                      <button
                        type="button"
                        onClick={handleTestSmtp}
                        disabled={testingSmtp || !smtpStatus.configured}
                        className="w-full py-2 px-3 bg-purple-100 hover:bg-purple-200 disabled:opacity-50 text-purple-900 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {testingSmtp ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Envoi du test en cours...</span>
                          </>
                        ) : (
                          <>
                            <Mail className="w-3.5 h-3.5" />
                            <span>Envoyer un email de test à {smtpStatus.adminEmail || 'contact@waaxtu-app.online'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="text-slate-500">Vérification de la configuration SMTP...</div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: Host Applications */}
            {activeTab === 'hosts' && (
              <div className="space-y-3 py-2">
                <h4 className="text-xs font-black uppercase text-purple-800 tracking-wider">
                  Candidatures Bailleurs Reçues en Temps Réel
                </h4>

                {loadingHosts ? (
                  <div className="p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
                    <span>Chargement en cours...</span>
                  </div>
                ) : hosts.length === 0 ? (
                  <div className="p-6 bg-slate-50 rounded-2xl text-center text-xs text-slate-500 border border-slate-200">
                    Aucun dossier bailleur soumis pour le moment. Les nouvelles candidatures apparaîtront automatiquement ici.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {hosts.map((h) => (
                      <div key={h.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-black text-slate-900 text-sm">{h.fullName}</span>
                          <span className="px-2 py-0.5 bg-purple-100 text-purple-900 font-bold text-[10px] rounded-md">
                            +221 {h.phone}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-600 font-medium">
                          <span>📍 Quartier: <strong>{h.neighborhood}</strong></span>
                          <span>💳 Wallet: <strong>{h.payoutWallet}</strong></span>
                          {h.boostOption && (
                            <span className="px-2 py-0.5 bg-orange-100 text-orange-800 text-[10px] font-extrabold rounded-md">
                              ⚡ Option Boost Active
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: AdminApp & APK Management */}
            {activeTab === 'apk' && (
              <div className="space-y-4 py-2 text-xs">
                {/* Real-time Statistics Cards */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex flex-col justify-between">
                    <div className="flex items-center justify-between text-slate-500 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider">Visites Site</span>
                      <BarChart3 className="w-3.5 h-3.5 text-blue-600" />
                    </div>
                    <div className="text-lg font-black text-slate-900">{siteStats?.totalVisits || 0}</div>
                    <span className="text-[9px] text-slate-400 font-medium">Chargements totaux</span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex flex-col justify-between">
                    <div className="flex items-center justify-between text-slate-500 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider">Visiteurs</span>
                      <Users className="w-3.5 h-3.5 text-purple-600" />
                    </div>
                    <div className="text-lg font-black text-purple-700">{siteStats?.uniqueVisitors || 0}</div>
                    <span className="text-[9px] text-slate-400 font-medium">Utilisateurs uniques</span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex flex-col justify-between">
                    <div className="flex items-center justify-between text-slate-500 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider">Téléchargements</span>
                      <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <div className="text-lg font-black text-emerald-600">{apkInfo?.totalDownloads || 1420}</div>
                    <span className="text-[9px] text-slate-400 font-medium">Installs APK</span>
                  </div>
                </div>

                <form onSubmit={handleUpdateApk} className="space-y-3">
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-2xl text-purple-900 font-semibold">
                    Configuration & Distribution de l'APK officiel.
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-800 mb-1">Version APK</label>
                      <input
                        type="text"
                        value={adminVersion}
                        onChange={(e) => setAdminVersion(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-800 mb-1">Taille du Fichier</label>
                      <input
                        type="text"
                        value={adminSize}
                        onChange={(e) => setAdminSize(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 mb-1">URL Directe Téléchargement APK</label>
                    <input
                      type="url"
                      value={adminUrl}
                      onChange={(e) => setAdminUrl(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono text-xs text-slate-900"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingApk}
                    className="w-full bg-purple-700 hover:bg-purple-800 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    {savingApk ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Key className="w-4 h-4" />}
                    <span>Enregistrer les modifications</span>
                  </button>

                  {statusMsg && (
                    <p className="font-bold text-purple-900 text-center">{statusMsg}</p>
                  )}
                </form>
              </div>
            )}

            {/* Tab 4: Newsletter */}
            {activeTab === 'newsletter' && (
              <div className="space-y-3 py-2">
                <h4 className="text-xs font-black uppercase text-purple-800 tracking-wider">
                  Abonnés Newsletter ({subscribers.length})
                </h4>

                {loadingSubscribers ? (
                  <div className="p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
                    <span>Chargement en cours...</span>
                  </div>
                ) : subscribers.length === 0 ? (
                  <div className="p-6 bg-slate-50 rounded-2xl text-center text-xs text-slate-500 border border-slate-200">
                    Aucun abonné pour le moment.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {subscribers.map((s) => (
                      <div key={s.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900">{s.email}</span>
                        <div className="flex gap-2">
                          {s.language && (
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-900 font-bold text-[10px] rounded-md uppercase">
                              {s.language}
                            </span>
                          )}
                          {s.subscribedAt && (
                            <span className="text-slate-500 font-medium">
                              {s.subscribedAt?.toDate ? new Date(s.subscribedAt.toDate()).toLocaleDateString() : 'N/A'}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 5: Contacts */}
            {activeTab === 'contacts' && (
              <div className="space-y-3 py-2">
                <h4 className="text-xs font-black uppercase text-purple-800 tracking-wider">
                  Demandes de Partenariat ({contacts.length})
                </h4>

                {loadingContacts ? (
                  <div className="p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
                    <span>Chargement en cours...</span>
                  </div>
                ) : contacts.length === 0 ? (
                  <div className="p-6 bg-slate-50 rounded-2xl text-center text-xs text-slate-500 border border-slate-200">
                    Aucune demande de contact reçue.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {contacts.map((c) => (
                      <div key={c.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-black text-slate-900 text-sm block">{c.name}</span>
                            {c.company && <span className="font-bold text-slate-600 block">{c.company}</span>}
                          </div>
                          <div className="flex items-center gap-3">
                            {c.submittedAt && (
                              <span className="text-slate-500 font-medium whitespace-nowrap text-[11px]">
                                {c.submittedAt?.toDate ? new Date(c.submittedAt.toDate()).toLocaleDateString() : 'N/A'}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteContact(c.id, c.name)}
                              disabled={deletingContactId === c.id}
                              className="px-2.5 py-1 bg-red-100 hover:bg-red-200 text-red-700 hover:text-red-800 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 border border-red-200 shadow-2xs"
                              title="Supprimer cette demande de partenariat"
                            >
                              {deletingContactId === c.id ? (
                                <RefreshCw className="w-3 h-3 animate-spin" />
                              ) : (
                                <Trash2 className="w-3 h-3" />
                              )}
                              <span>Supprimer</span>
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-slate-600 font-medium">
                          <a href={`mailto:${c.email}`} className="text-purple-600 hover:underline">✉️ {c.email}</a>
                          <a href={`tel:${c.phone}`} className="text-purple-600 hover:underline">📞 +221 {c.phone}</a>
                        </div>
                        <div className="pt-2 mt-2 border-t border-slate-200">
                          <p className="text-slate-700 italic">"{c.message}"</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 6: Hotel Ads Management */}
            {activeTab === 'ads' && (
              <AdminAdsManager />
            )}

            {/* Tab 7: Google AI SEO Generator & Indexing */}
            {activeTab === 'seo' && (
              <AdminSeoManager />
            )}

            {/* Tab 8: Blog, Actualités & Image Upload */}
            {activeTab === 'blog' && (
              <AdminBlogManager />
            )}
          </>
        )}

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-end text-[11px] text-slate-500">
          <button
            onClick={handleClose}
            className="text-slate-700 hover:text-slate-900 font-bold cursor-pointer"
          >
            Fermer
          </button>
        </div>

      </div>
    </div>
  );
};

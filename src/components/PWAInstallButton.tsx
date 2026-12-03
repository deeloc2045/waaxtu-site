import React, { useState } from 'react';
import { Smartphone, Download, Share, PlusSquare, X, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  className?: string;
  variant?: 'header' | 'modal' | 'banner';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  variant = 'modal',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [installedSuccess, setInstalledSuccess] = useState(false);

  // If already installed as PWA on home screen, hide
  if (isInstalled) {
    if (variant === 'modal') {
      return (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Application Waaxtu déjà installée sur votre appareil !</span>
        </div>
      );
    }
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (success) {
        setInstalledSuccess(true);
      }
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      setShowIOSGuide(true);
    }
  };

  if (variant === 'header') {
    return (
      <>
        <button
          onClick={handleInstallClick}
          aria-label="Installer l'application Waaxtu sur votre téléphone"
          className={`bg-orange-500 hover:bg-orange-600 text-white px-3.5 py-2 rounded-xl font-bold text-xs shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition-all hover:scale-[1.02] cursor-pointer ${className}`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Installer l'App</span>
        </button>

        {/* iOS / General Install Guide Modal */}
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-fade-in">
            <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-slate-900 relative">
              <button
                onClick={() => setShowIOSGuide(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center space-y-2 mb-5">
                <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center bg-orange-500 text-white shadow-md shadow-orange-500/30">
                  <Smartphone className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black font-['Cabinet_Grotesk'] text-slate-900">
                  Installer Waaxtu sur votre téléphone
                </h3>
                <p className="text-xs text-slate-500">
                  Accès instantané sans téléchargement lourd depuis le store.
                </p>
              </div>

              <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-orange-100 text-orange-600 font-bold flex items-center justify-center shrink-0">
                    1
                  </div>
                  <p className="leading-snug">
                    {isIOS ? (
                      <>
                        Sur Safari, touchez le bouton <strong>Partager</strong>{' '}
                        <Share className="inline w-3.5 h-3.5 text-blue-600" /> dans la barre inférieure.
                      </>
                    ) : (
                      <>
                        Ouvrez le menu de votre navigateur (les <strong>trois points</strong> en haut à droite).
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-orange-100 text-orange-600 font-bold flex items-center justify-center shrink-0">
                    2
                  </div>
                  <p className="leading-snug">
                    Faites défiler et sélectionnez{' '}
                    <strong>« Sur l'écran d'accueil »</strong>{' '}
                    <PlusSquare className="inline w-3.5 h-3.5 text-orange-600" /> ou{' '}
                    <strong>« Installer l'application »</strong>.
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-lg bg-orange-100 text-orange-600 font-bold flex items-center justify-center shrink-0">
                    3
                  </div>
                  <p className="leading-snug">
                    Validez en appuyant sur <strong>Ajouter</strong>. L'icône Waaxtu apparaîtra sur votre écran d'accueil !
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Modal variant (inside DownloadModal)
  return (
    <div className={`space-y-3 ${className}`}>
      {installedSuccess ? (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Application installée avec succès sur votre écran d'accueil !</span>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-4 rounded-2xl shadow-lg shadow-orange-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-black/20 rounded-md text-[10px] font-black uppercase tracking-wider">
              <Smartphone className="w-3 h-3" />
              <span>Application Web Progressive (PWA)</span>
            </div>
            <h4 className="font-extrabold text-sm text-white">
              Installation Directe sur Smartphone (Android & iOS)
            </h4>
            <p className="text-[11px] text-orange-100 leading-snug">
              Installez Waaxtu en 1 seconde sur votre écran d'accueil sans occuper d'espace de stockage.
            </p>
          </div>

          <button
            onClick={handleInstallClick}
            className="w-full sm:w-auto shrink-0 bg-white hover:bg-orange-50 active:scale-95 text-orange-600 font-black py-2.5 px-4 rounded-xl text-xs shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isInstallable ? "Installer l'App (1 clic)" : "Guide d'installation mobile"}</span>
          </button>
        </div>
      )}

      {/* Guide modal if popup needed */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-slate-900 relative">
            <button
              onClick={() => setShowIOSGuide(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2 mb-5">
              <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center bg-orange-500 text-white shadow-md shadow-orange-500/30">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black font-['Cabinet_Grotesk'] text-slate-900">
                Installation directe Waaxtu
              </h3>
              <p className="text-xs text-slate-500">
                {isIOS ? 'Instructions pour iPhone / iPad Safari' : 'Instructions pour Android / Chrome'}
              </p>
            </div>

            <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-orange-100 text-orange-600 font-bold flex items-center justify-center shrink-0">
                  1
                </div>
                <p className="leading-snug">
                  {isIOS ? (
                    <>
                      Sur Safari, appuyez sur l'icône <strong>Partager</strong>{' '}
                      <Share className="inline w-3.5 h-3.5 text-blue-600" /> dans la barre d'action.
                    </>
                  ) : (
                    <>
                      Appuyez sur le menu du navigateur (les <strong>trois points</strong> en haut à droite).
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-orange-100 text-orange-600 font-bold flex items-center justify-center shrink-0">
                  2
                </div>
                <p className="leading-snug">
                  Sélectionnez <strong>« Sur l'écran d'accueil »</strong>{' '}
                  <PlusSquare className="inline w-3.5 h-3.5 text-orange-600" /> ou <strong>« Installer l'application »</strong>.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-lg bg-orange-100 text-orange-600 font-bold flex items-center justify-center shrink-0">
                  3
                </div>
                <p className="leading-snug">
                  Confirmez avec <strong>Ajouter</strong>. L'application est installée directement sur votre téléphone !
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

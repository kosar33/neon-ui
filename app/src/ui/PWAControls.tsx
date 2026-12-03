/** PWA-интеграция:
 *  - Кнопка установки приложения (Chromium beforeinstallprompt + пошаговая инструкция для iOS Safari);
 *  - Автоматически скрывается в режиме standalone (если уже установлено);
 *  - Ненавязчивый индикатор офлайн-режима + баннер «Доступна новая версия — обновить» для Service Worker. */
import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return isOnline;
}

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        className={compact ? 'btn btn-sm btn-primary whitespace-nowrap' : 'btn btn-primary btn-sm whitespace-nowrap'}
        onClick={install}
      >
        Установить офлайн-приложение
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        className={compact ? 'btn btn-sm whitespace-nowrap' : 'btn btn-sm whitespace-nowrap'}
        onClick={() => setShowGuide(true)}
      >
        {isIOS ? 'Установить на iPhone / iPad' : 'Как установить офлайн'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0, 0, 0, 0.65)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Установка офлайн-приложения"
        >
          <div className="card w-full max-w-sm space-y-3">
            <h3 className="lab-h3 text-base">
              {isIOS ? 'Установка на iPhone / iPad' : 'Установка приложения для офлайн-учёбы'}
            </h3>
            {isIOS ? (
              <ol className="m-0 pl-5 space-y-1.5 text-sm" style={{ color: 'var(--ink-soft)' }}>
                <li>Открой страницу в <strong>Safari</strong>.</li>
                <li>Нажми кнопку <strong>«Поделиться»</strong> на нижней панели.</li>
                <li>Выбери пункт <strong>«На экран „Домой“»</strong> и нажми «Добавить».</li>
              </ol>
            ) : (
              <ol className="m-0 pl-5 space-y-1.5 text-sm" style={{ color: 'var(--ink-soft)' }}>
                <li>В Chrome / Edge нажми значок установки в адресной строке (или меню ⋮ → «Установить приложение»).</li>
                <li>Все формулы, лаборатории и прогресс кешируются локально и работают без интернета.</li>
              </ol>
            )}
            <button type="button" className="btn btn-primary w-full" onClick={() => setShowGuide(false)}>
              Понятно
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** Офлайн-индикатор и баннер обновления Service Worker. */
export function PWAStatusOverlays({
  needRefresh,
  onApplyUpdate,
  onDismissUpdate,
}: {
  needRefresh: boolean;
  onApplyUpdate: () => void;
  onDismissUpdate: () => void;
}) {
  const isOnline = useOnlineStatus();

  return (
    <>
      {!isOnline && (
        <div
          className="no-print fixed bottom-4 left-4 z-50 card-tint-co text-xs font-semibold shadow-lg"
          role="status"
          aria-live="polite"
        >
          Офлайн-режим · Работает из локального кеша
        </div>
      )}

      {needRefresh && (
        <div
          className="no-print fixed bottom-4 right-4 z-50 undo-bar max-w-sm"
          role="status"
          aria-live="polite"
        >
          <span>Доступна новая версия тренажёра.</span>
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-sm btn-primary" onClick={onApplyUpdate}>
              Обновить
            </button>
            <button type="button" className="btn btn-sm btn-ghost" onClick={onDismissUpdate} aria-label="Скрыть">
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { fetchState, goOnline, extend, goOffline, subscribe, updateWithdrawal } from './api';
import { registerAndSubscribe, extractSubscriptionKeys } from './pushSubscription';
import type { AgentState, PageState, ToastState } from './types';
import TopBar from './components/TopBar';
import LoadingSpinner from './components/LoadingSpinner';
import InvalidCard from './components/InvalidCard';
import DisabledCard from './components/DisabledCard';
import StatusZone from './components/StatusZone';
import WithdrawalSettings from './components/WithdrawalSettings';
import AgentNoticePopup from './components/AgentNoticePopup';
import NoticeBoard from './components/NoticeBoard';
import AlertsZone from './components/AlertsZone';
import Toast from './components/Toast';
import BottomSheetModal from './components/BottomSheetModal';

const isIE = typeof window !== 'undefined' && /MSIE|Trident\//.test(navigator.userAgent);

export default function AgentApp({ token }: { token: string }) {
  const [loading, setLoading] = useState(true);
  const [invalid, setInvalid] = useState(false);
  const [serverState, setServerState] = useState<AgentState | null>(null);
  const [disabledAgent, setDisabledAgent] = useState<{
    display_number: number;
    telegram_username: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [offlineModalOpen, setOfflineModalOpen] = useState(false);
  const [noticeSignal, setNoticeSignal] = useState(0);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  // --- Derived page state (single source of truth) ---
  const pageState = useMemo<PageState>(() => {
    if (loading) return 'loading';
    if (invalid) return 'invalid';
    if (disabledAgent) return 'disabled';
    if (serverState) return serverState.status.is_live ? 'live' : 'offline';
    return 'loading';
  }, [loading, invalid, disabledAgent, serverState]);

  const boardNotices = useMemo(
    () => (serverState?.notices ?? []).filter((notice) => notice.agent_display_mode === 'board'),
    [serverState?.notices],
  );
  // Notices from an older API keep their existing popup presentation.
  const popupNotices = useMemo(
    () => (serverState?.notices ?? []).filter((notice) => notice.agent_display_mode !== 'board'),
    [serverState?.notices],
  );

  // --- Initial fetch ---
  useEffect(() => {
    fetchState(token)
      .then((data) => {
        if ('status' in data) {
          setServerState(data);
        } else {
          setDisabledAgent({
            display_number: data.agent.display_number,
            telegram_username: data.agent.telegram_username,
          });
        }
        setLoading(false);
      })
      .catch(() => {
        // TODO Phase E: distinguish 404 from network errors, add retry UI for recoverable failures
        setInvalid(true);
        setLoading(false);
      });
  }, [token]);

  // --- Multi-browser sync: periodic re-fetch + focus re-fetch ---
  const isProcessingRef = useRef(false);
  useEffect(() => {
    isProcessingRef.current = isProcessing;
  }, [isProcessing]);

  useEffect(() => {
    if (pageState !== 'live' && pageState !== 'offline') return;

    const refresh = () => {
      if (isProcessingRef.current) return;
      fetchState(token)
        .then((data) => {
          if ('status' in data) setServerState(data);
        })
        .catch(() => {});
    };

    const interval = setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', refresh);
    };
  }, [pageState, token]);

  // --- Web Push subscription ---
  useEffect(() => {
    if (permission !== 'granted') return;

    // Note: We don't proactively detect when permission is REVOKED
    // (Notification.permission goes back to 'denied'). The backend's
    // E6 NotificationDispatcher will receive 410 Gone on the next push
    // attempt and mark the subscription inactive then. This is acceptable
    // because the user's revocation is a one-way action they took
    // intentionally.

    const vapidKey = window.__VAPID_PUBLIC_KEY__;
    if (!vapidKey) return;

    void (async () => {
      const subscription = await registerAndSubscribe(vapidKey);
      if (!subscription) return;

      const keys = extractSubscriptionKeys(subscription);
      try {
        await subscribe(token, { ...keys, user_agent: navigator.userAgent });
      } catch (error) {
        console.error('[push] Failed to send subscription to backend:', error);
      }
    })();
  }, [permission, token]);

  // --- Action handlers ---
  const handleGoOnline = useCallback(
    async (durationMinutes: number) => {
      if (isProcessing) return;
      setIsProcessing(true);
      try {
        const data = await goOnline(token, durationMinutes);
        setServerState(data);
        showToast('You are now live', 'success', '✓');
      } catch {
        showToast('Failed to go online', 'warning', '⚠️');
      } finally {
        setIsProcessing(false);
      }
    },
    [token, isProcessing],
  );

  const handleExtend = useCallback(
    async (durationMinutes: number) => {
      if (isProcessing) return;
      setIsProcessing(true);
      try {
        const data = await extend(token, durationMinutes);
        setServerState(data);
        showToast('Time extended', 'success', '⚡');
      } catch {
        showToast('Failed to extend', 'warning', '⚠️');
      } finally {
        setIsProcessing(false);
      }
    },
    [token, isProcessing],
  );

  const handleGoOffline = useCallback(async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    try {
      const data = await goOffline(token);
      setServerState(data);
      showToast('You are now offline', 'warning', '⚠️');
    } catch {
      showToast('Failed to go offline', 'warning', '⚠️');
    } finally {
      setIsProcessing(false);
    }
  }, [token, isProcessing]);

  const handleUpdateWithdrawal = useCallback(
    async (accepts: boolean, max: number | null) => {
      if (isProcessing) return;
      setIsProcessing(true);
      try {
        const data = await updateWithdrawal(token, {
          accepts_withdrawals: accepts,
          withdrawal_max: max,
        });
        setServerState(data);
        showToast('Withdrawal settings saved', 'success', '✓');
      } catch {
        showToast('Failed to save settings', 'warning', '⚠️');
      } finally {
        setIsProcessing(false);
      }
    },
    [token, isProcessing],
  );

  // --- Timer expiry: re-fetch to get accurate metrics/activity ---
  const handleTimerExpired = useCallback(() => {
    fetchState(token).then((data) => {
      if ('status' in data) {
        setServerState(data);
      }
    });
    showToast('Your session has ended', 'warning', '⚠️');
  }, [token]);

  // --- Toast ---
  function showToast(message: string, type: ToastState['type'], icon: string) {
    setToast({ message, type, icon });
    setTimeout(() => setToast(null), 2400);
  }

  // --- Render ---
  if (isIE) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'system-ui' }}>
        <h2>Browser not supported</h2>
        <p>Please use Chrome, Edge, Firefox, or Safari.</p>
      </div>
    );
  }

  return (
    <div className="wrap o2">
      {(pageState === 'live' || pageState === 'offline') && serverState && (
        <TopBar
          displayNumber={serverState.agent.display_number}
          isLive={serverState.status.is_live}
          noticeCount={popupNotices.length}
          onNoticesClick={() => setNoticeSignal((value) => value + 1)}
          showBellAlert={permission === 'default'}
          onBellClick={
            permission === 'default'
              ? () => Notification.requestPermission().then((p) => setPermission(p))
              : undefined
          }
        />
      )}
      {pageState === 'loading' && <LoadingSpinner />}
      {pageState === 'invalid' && <InvalidCard />}
      {pageState === 'disabled' && disabledAgent && (
        <>
          <TopBar displayNumber={disabledAgent.display_number} isLive={false} />
          <DisabledCard
            displayNumber={disabledAgent.display_number}
            telegramUsername={disabledAgent.telegram_username}
          />
        </>
      )}
      {(pageState === 'live' || pageState === 'offline') && serverState && (
        <>
          <NoticeBoard notices={boardNotices} />
          <StatusZone
            state={serverState}
            onSelectDuration={serverState.status.is_live ? handleExtend : handleGoOnline}
            onGoOffline={() => setOfflineModalOpen(true)}
            onTimerExpired={handleTimerExpired}
            isProcessing={isProcessing}
          />
          {serverState.withdrawal && (
            <WithdrawalSettings
              settings={serverState.withdrawal}
              isProcessing={isProcessing}
              onSave={handleUpdateWithdrawal}
            />
          )}
          <AlertsZone
            permission={permission}
            onEnable={() => Notification.requestPermission().then((p) => setPermission(p))}
          />
          <div className="ag-footer">
            Need help? <b>Contact admin</b>
            <span className="tok">Token: &bull;&bull;&bull;&bull;&bull;&bull;{serverState.token_suffix}</span>
          </div>
        </>
      )}
      {popupNotices.length > 0 && (
        <AgentNoticePopup notices={popupNotices} openSignal={noticeSignal} />
      )}
      <BottomSheetModal
        open={offlineModalOpen}
        onClose={() => setOfflineModalOpen(false)}
        onConfirm={() => {
          setOfflineModalOpen(false);
          handleGoOffline();
        }}
        title="Go offline now?"
        description="Players will stop seeing you in the live list. You can come back online any time."
        cancelLabel="Stay live"
        confirmLabel="Yes, go offline"
      />
      {toast && <Toast {...toast} />}
    </div>
  );
}

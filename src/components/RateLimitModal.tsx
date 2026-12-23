import React from 'react';
import { AlertTriangle, ArrowRight, X, Sparkles, ShieldAlert, Timer, RotateCcw, Loader2 } from 'lucide-react';

interface RateLimitModalProps {
  isOpen: boolean;
  currentModel: string;
  suggestedModel: string;
  isRetrying?: boolean;
  retryFailedMessage?: string | null;
  onConfirmSwitch: (chosenModel: string) => void;
  onWaitAndRetry: () => void;
  onDecline: () => void;
  onDismiss: () => void;
}

const formatModelName = (modelId: string): string => {
  if (modelId === 'gemini-2.5-pro') return 'Gemini 2.5 Pro';
  if (modelId === 'gemini-2.5-flash') return 'Gemini 2.5 Flash';
  if (modelId === 'gemini-2.0-flash') return 'Gemini 2.0 Flash';
  if (modelId === 'gemini-3.8-flash') return 'Gemini 2.5 Pro';
  if (modelId === 'gpt-4o') return 'GPT-4o';
  if (modelId === 'claude-opus-4-5') return 'Claude Opus 5.5';
  return modelId;
};

const RETRY_WAIT_SECONDS = 60;

export const RateLimitModal: React.FC<RateLimitModalProps> = ({
  isOpen,
  currentModel,
  suggestedModel,
  isRetrying = false,
  retryFailedMessage = null,
  onConfirmSwitch,
  onWaitAndRetry,
  onDecline,
  onDismiss,
}) => {
  const [selectedAlternative, setSelectedAlternative] = React.useState<string>(suggestedModel || 'gemini-2.5-flash');
  const [waitCountdown, setWaitCountdown] = React.useState<number | null>(null);
  const countdownRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  React.useEffect(() => {
    if (suggestedModel) {
      setSelectedAlternative(suggestedModel);
    }
  }, [suggestedModel]);

  // Reset countdown when modal opens/closes
  React.useEffect(() => {
    if (!isOpen) {
      setWaitCountdown(null);
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
    }
  }, [isOpen]);

  // Countdown timer logic
  React.useEffect(() => {
    if (waitCountdown === null) return;
    if (waitCountdown <= 0) {
      // Timer reached zero — auto retry
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
      setWaitCountdown(null);
      onWaitAndRetry();
      return;
    }
  }, [waitCountdown, onWaitAndRetry]);

  const startWaitCountdown = () => {
    setWaitCountdown(RETRY_WAIT_SECONDS);
    if (countdownRef.current) clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setWaitCountdown(prev => {
        if (prev === null || prev <= 1) {
          if (countdownRef.current) clearInterval(countdownRef.current);
          countdownRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const cancelWaitCountdown = () => {
    setWaitCountdown(null);
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  };

  // Cleanup interval on unmount
  React.useEffect(() => {
    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const currentFormatted = formatModelName(currentModel);
  const isWaiting = waitCountdown !== null && waitCountdown > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-slate-900 border border-amber-500/30 rounded-2xl shadow-2xl shadow-amber-500/10 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/60 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
              isWaiting
                ? 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
            }`}>
              {isWaiting ? <Timer size={20} className="animate-pulse" /> : <AlertTriangle size={20} />}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                {isWaiting ? 'Waiting for Rate Limit Reset' : 'Rate Limit Reached'}
              </h3>
              <p className={`text-[11px] font-medium ${isWaiting ? 'text-blue-400/90' : 'text-amber-400/90'}`}>
                {isWaiting
                  ? `Retrying in ${waitCountdown}s...`
                  : `${currentFormatted} quota exceeded`
                }
              </p>
            </div>
          </div>
          <button
            onClick={() => { cancelWaitCountdown(); onDismiss(); }}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            title="Dismiss"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {retryFailedMessage && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2.5">
              <AlertTriangle size={16} className="text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-amber-300 text-xs">Quota not yet reset on Google API</p>
                <p className="text-[11px] text-amber-300/80 leading-relaxed">
                  Google reported: <span className="font-mono text-amber-200 text-[10px]">{retryFailedMessage}</span>. Rolling quota resets take 30–60s. Wait for the timer below or switch to <strong className="text-white">{formatModelName(selectedAlternative)}</strong> for zero wait.
                </p>
              </div>
            </div>
          )}

          {isRetrying && (
            <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-200 text-xs flex items-center gap-2.5">
              <Loader2 size={16} className="animate-spin text-blue-400 shrink-0" />
              <span>Contacting Google Gemini API to test if {currentFormatted} quota has reset...</span>
            </div>
          )}

          {isWaiting ? (
            /* ── Waiting / Countdown View ── */
            <>
              <p className="text-xs text-slate-300 leading-relaxed">
                The rate limit for <strong className="text-white">{currentFormatted}</strong> typically resets
                within 1–2 minutes. The app will automatically retry your request when the timer completes.
              </p>

              {/* Countdown progress bar */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <RotateCcw size={12} className="animate-spin" style={{ animationDuration: '3s' }} />
                    Auto-retry countdown
                  </span>
                  <span className="font-mono font-bold text-blue-400">{waitCountdown}s</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-1000 ease-linear"
                    style={{ width: `${((RETRY_WAIT_SECONDS - (waitCountdown || 0)) / RETRY_WAIT_SECONDS) * 100}%` }}
                  />
                </div>
              </div>

              <div className="flex items-start gap-2 text-[11px] text-slate-400 bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
                <ShieldAlert size={15} className="text-blue-400 shrink-0 mt-0.5" />
                <span>
                  You can cancel anytime. Your canvas and existing artwork remain untouched.
                </span>
              </div>
            </>
          ) : (
            /* ── Normal Rate Limit View ── */
            <>
              <p className="text-xs text-slate-300 leading-relaxed">
                You have hit the hourly/minute rate limit for <strong className="text-white">{currentFormatted}</strong>.
                Rather than silently falling back to a lower-quality model that creates simple shapes, you can choose how to proceed:
              </p>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Available Alternative:</span>
                  <span className="font-semibold text-indigo-400">Switch Model</span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  {[
                    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', desc: 'Fast, lower rate limits' },
                    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', desc: 'High intelligence reasoning' },
                  ].filter(m => m.id !== currentModel).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedAlternative(m.id)}
                      className={`p-2.5 rounded-xl border text-left transition ${
                        selectedAlternative === m.id
                          ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <span className="text-xs font-bold text-slate-100 block">{m.name}</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">{m.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Wait & Retry option */}
              <div className="p-3.5 rounded-xl bg-blue-950/30 border border-blue-500/20 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Timer size={12} className="text-blue-400" />
                    Or wait for reset:
                  </span>
                  <span className="font-semibold text-blue-400">~1 minute</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Rate limits typically reset within 1–2 minutes. Click "Wait & Retry" to start a countdown that will automatically retry with <strong className="text-slate-400">{currentFormatted}</strong>.
                </p>
              </div>

              <div className="flex items-start gap-2 text-[11px] text-slate-400 bg-slate-950/40 p-3 rounded-xl border border-slate-800/60">
                <ShieldAlert size={15} className="text-indigo-400 shrink-0 mt-0.5" />
                <span>
                  If you decline, generation will be canceled without degrading your canvas, keeping all existing artwork intact.
                </span>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between gap-2">
          {isWaiting ? (
            /* ── Waiting footer: just a cancel button + retry now button ── */
            <>
              <button
                disabled={isRetrying}
                onClick={() => { cancelWaitCountdown(); onDecline(); }}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-xl transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={isRetrying}
                onClick={() => { cancelWaitCountdown(); onWaitAndRetry(); }}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-600/20 transition disabled:opacity-50"
              >
                {isRetrying ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Retrying...</span>
                  </>
                ) : (
                  <>
                    <span>Retry Now</span>
                    <RotateCcw size={13} />
                  </>
                )}
              </button>
            </>
          ) : (
            /* ── Normal footer: Cancel / Retry Now / Wait & Retry / Switch ── */
            <>
              <button
                disabled={isRetrying}
                onClick={onDecline}
                className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-xl transition disabled:opacity-50"
              >
                Cancel
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isRetrying}
                  onClick={onWaitAndRetry}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 rounded-xl transition disabled:opacity-50"
                >
                  {isRetrying ? (
                    <>
                      <Loader2 size={13} className="animate-spin text-blue-400" />
                      <span>Retrying...</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw size={13} />
                      <span>Retry Now</span>
                    </>
                  )}
                </button>
                <button
                  disabled={isRetrying}
                  onClick={startWaitCountdown}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl transition disabled:opacity-50"
                >
                  <Timer size={13} />
                  <span>Wait 60s</span>
                </button>
                <button
                  disabled={isRetrying}
                  onClick={() => onConfirmSwitch(selectedAlternative)}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/20 transition disabled:opacity-50"
                >
                  <span>Switch to {formatModelName(selectedAlternative)}</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

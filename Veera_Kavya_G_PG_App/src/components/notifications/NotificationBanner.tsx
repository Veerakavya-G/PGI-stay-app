import React from 'react';
import { Bell, ChevronRight, X } from 'lucide-react';
import { PGNotification } from '../../types/pg';

interface NotificationBannerProps {
  notification: PGNotification | null;
  onOpenNotification: (n: PGNotification) => void;
  onDismiss: () => void;
}

export const NotificationBanner: React.FC<NotificationBannerProps> = ({
  notification,
  onOpenNotification,
  onDismiss,
}) => {
  if (!notification) return null;

  return (
    <div className="fixed top-16 right-4 left-4 sm:left-auto sm:w-[400px] z-50">
      <div className="rounded-2xl bg-[#142218] dark:bg-[#1E4D2B] text-white border border-white/15 shadow-2xl p-4 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#D97706] text-white flex items-center justify-center shrink-0">
          <Bell className="w-4 h-4" />
        </div>
        <button
          type="button"
          onClick={() => onOpenNotification(notification)}
          className="flex-1 text-left min-w-0 space-y-0.5"
        >
          <p className="text-xs font-semibold text-[#F59E0B]">{notification.title}</p>
          <p className="text-xs text-white/95 leading-snug">{notification.message}</p>
          {notification.pgId && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/80 pt-1">
              Tap to open PG details <ChevronRight className="w-3 h-3" />
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

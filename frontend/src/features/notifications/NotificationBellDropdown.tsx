import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { notificationService } from '../../services/notificationService';
import { Notification, NotificationType } from '../../types/notifications';
import {
  Bell,
  CheckCheck,
  AlertTriangle,
  CheckSquare,
  DollarSign,
  FileText,
  TrendingUp,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { Spinner } from '../../components/ui/Spinner';

export const NotificationBellDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 1. Fetch Notification Stats & List
  const { data: stats, refetch: refetchStats } = useQuery({
    queryKey: ['notification-stats'],
    queryFn: () => notificationService.getStats(),
    refetchInterval: 15000, // Poll every 15s
  });

  const { data: notifications = [], isLoading, refetch: refetchNotifs } = useQuery({
    queryKey: ['notifications-list'],
    queryFn: () => notificationService.listNotifications(undefined, 25),
    enabled: isOpen,
  });

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    await notificationService.markAllAsRead();
    refetchStats();
    refetchNotifs();
  };

  const handleItemClick = async (n: Notification) => {
    if (!n.is_read) {
      await notificationService.markAsRead(n.id);
      refetchStats();
      refetchNotifs();
    }
  };

  const handleScanSlas = async () => {
    setIsScanning(true);
    try {
      await notificationService.generateSlaAlerts();
      refetchStats();
      refetchNotifs();
    } finally {
      setIsScanning(false);
    }
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'SLA_WARNING':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      case 'TASK_DUE':
        return <CheckSquare className="w-4 h-4 text-amber-400" />;
      case 'PAYMENT_RECEIVED':
        return <DollarSign className="w-4 h-4 text-emerald-400" />;
      case 'QUOTE_ACCEPTED':
        return <FileText className="w-4 h-4 text-cyan-400" />;
      case 'DEAL_STAGE_CHANGED':
        return <TrendingUp className="w-4 h-4 text-purple-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-brand-400" />;
    }
  };

  const unreadCount = stats?.unread_count || 0;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
        title="Notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-lg animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl z-50 overflow-hidden flex flex-col max-h-[500px]">
          {/* Header */}
          <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-brand-500/20 text-brand-300 text-[10px] font-semibold border border-brand-500/30">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleScanSlas}
                disabled={isScanning}
                className="text-[11px] text-slate-400 hover:text-cyan-400 flex items-center gap-1 transition disabled:opacity-50"
                title="Scan for SLA breaches and overdue accounts"
              >
                <RefreshCw className={`w-3 h-3 ${isScanning ? 'animate-spin' : ''}`} />
                Scan SLAs
              </button>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-[11px] text-slate-400 hover:text-brand-400 flex items-center gap-1 transition"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark All
                </button>
              )}
            </div>
          </div>

          {/* List */}
          <div className="overflow-y-auto divide-y divide-slate-800/60 flex-1">
            {isLoading ? (
              <div className="py-12 flex justify-center">
                <Spinner size="md" className="text-brand-400" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 space-y-1.5">
                <Bell className="w-6 h-6 mx-auto text-slate-600" />
                <p>You're all caught up!</p>
                <p className="text-[10px] text-slate-600">No new notifications</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleItemClick(n)}
                  className={`p-3 transition cursor-pointer hover:bg-slate-800/40 flex items-start gap-3 ${
                    !n.is_read ? 'bg-brand-950/10' : ''
                  }`}
                >
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 shrink-0 mt-0.5">
                    {getNotificationIcon(n.notification_type)}
                  </div>

                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <h4
                        className={`text-xs font-semibold truncate ${
                          !n.is_read ? 'text-white' : 'text-slate-300'
                        }`}
                      >
                        {n.title}
                      </h4>
                      {!n.is_read && (
                        <div className="w-2 h-2 rounded-full bg-brand-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                      {n.message}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {new Date(n.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

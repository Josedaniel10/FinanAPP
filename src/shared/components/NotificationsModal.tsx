import React from 'react';
import { DSBottomSheet, DSButton } from '../../design-system';
import {
  Bell,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  X,
} from 'lucide-react';
import { useCurrency } from '../hooks/useCurrency';

export interface NotificationItem {
  id: string;
  type: 'WARNING' | 'DANGER' | 'SUCCESS' | 'INFO';
  title: string;
  message: string;
  time: string;
}

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  items?: NotificationItem[];
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  items,
}) => {
  const { preferredCurrency } = useCurrency();

  // Default intelligent notifications if none provided
  const notificationList: NotificationItem[] = items && items.length > 0 ? items : [
    {
      id: 'notif-1',
      type: 'SUCCESS',
      title: 'Sistema Conectado y Sincronizado',
      message: `Tus cuentas y transacciones están sincronizadas en tiempo real con MongoDB Atlas en ${preferredCurrency}.`,
      time: 'Hace un momento',
    },
    {
      id: 'notif-2',
      type: 'INFO',
      title: 'Moneda Predeterminada Activa',
      message: `Todos los cálculos y reportes analíticos están consolidados en ${preferredCurrency}.`,
      time: 'Hoy',
    },
  ];

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'DANGER':
        return <AlertOctagon className="w-4 h-4 text-rose-600" />;
      case 'WARNING':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'SUCCESS':
        return <CheckCircle2 className="w-4 h-4 text-[#3F6212]" />;
      default:
        return <Sparkles className="w-4 h-4 text-[#11181C]" />;
    }
  };

  const getBg = (type: NotificationItem['type']) => {
    switch (type) {
      case 'DANGER':
        return 'bg-rose-50 border-rose-200';
      case 'WARNING':
        return 'bg-amber-50 border-amber-200';
      case 'SUCCESS':
        return 'bg-[#ECFCCB] border-[#A3F732]/60';
      default:
        return 'bg-[#F6F8F7] border-[#EAEDEB]';
    }
  };

  return (
    <DSBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      maxHeight="90"
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#ECFCCB] text-[#3F6212] flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <span className="text-base font-extrabold text-[#11181C] block leading-tight">
              Notificaciones y alertas
            </span>
            <span className="text-[11px] text-[#687076] font-normal block">
              Actividad financiera y alertas preventivas
            </span>
          </div>
        </div>
      }
      footer={
        <DSButton type="button" variant="outline" size="md" fullWidth onClick={onClose}>
          Entendido
        </DSButton>
      }
    >
      <div className="space-y-3">
        {notificationList.map((notif) => (
          <div
            key={notif.id}
            className={`p-4 rounded-2xl border ${getBg(notif.type)} flex items-start gap-3`}
          >
            <div className="mt-0.5 shrink-0">{getIcon(notif.type)}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#11181C] truncate">
                  {notif.title}
                </p>
                <span className="text-[10px] text-[#9BA1A6] shrink-0">
                  {notif.time}
                </span>
              </div>
              <p className="text-[11px] text-[#687076] leading-relaxed mt-1">
                {notif.message}
              </p>
            </div>
          </div>
        ))}
      </div>
    </DSBottomSheet>
  );
};

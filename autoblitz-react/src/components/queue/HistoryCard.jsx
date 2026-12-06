import { Clock } from 'lucide-react';
import { useTranslation } from '../../context/I18nContext';

import { formatDateLabel, formatTime, formatWait } from '../../utils/formatters';

/**
 * HistoryCard — single completed queue session card shown in the driver's History tab.
 *
 * Props:
 *   entry — { driverId, joinTime, leaveTime, status }
 */
export default function HistoryCard({ entry }) {
  const { t } = useTranslation();
  const { joinTime, leaveTime, status } = entry;
  const isAdminRemoved = status === 'Completed (Removed by Admin)';
  const waitStr = formatWait(new Date(leaveTime).getTime() - new Date(joinTime).getTime());

  return (
    <div className="db-history-card">
      <div className="db-history-date">{formatDateLabel(joinTime)}</div>

      <div className="db-history-times">
        <div className="db-history-time-row">
          <Clock size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <span className="db-history-time-label">{t('joined')}</span>
          <span className="db-history-time-val">{formatTime(joinTime)}</span>
        </div>
        <div className="db-history-time-row">
          <Clock size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <span className="db-history-time-label">{t('left')}</span>
          <span className="db-history-time-val">{formatTime(leaveTime)}</span>
        </div>
      </div>

      <div className="db-history-footer">
        <div className="db-history-wait">
          ⏱ {t('waited')} <strong>{waitStr}</strong>
        </div>
        <span className={`db-history-badge ${isAdminRemoved ? 'admin' : 'driver'}`}>
          {isAdminRemoved ? `🛠 ${t('completedRemovedAdmin')}` : `✅ ${t('completedDriverLeft')}`}
        </span>
      </div>
    </div>
  );
}

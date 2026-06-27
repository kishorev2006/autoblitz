import { Car, MapPin } from 'lucide-react';
import { useTranslation } from '../../context/I18nContext';

/**
 * MyQueueStatus — shows the logged-in driver's personal queue status.
 * This component is ONLY about the logged-in driver, not the whole queue.
 *
 * Props:
 *   inQueue      — boolean
 *   queuePos     — 0-based index (-1 if not in queue)
 *   totalInQueue — total number of drivers in queue
 *   driversAhead — number of drivers ahead
 *   estWaitMins  — estimated wait in minutes
 */
export default function MyQueueStatus({ inQueue, queuePos, totalInQueue, driversAhead, estWaitMins }) {
  const { t } = useTranslation();

  return (
    <div className={`db-queue-card ${inQueue ? 'in-queue' : 'not-in-queue'}`}>
      <div className="db-queue-card-title">
        <Car size={18} style={{ marginRight: 8 }} />
        {t('myQueueStatus')}
      </div>

      {inQueue ? (
        <>
          <div className="db-queue-stats">
            <div className="db-queue-stat">
              <div className="db-queue-stat-value">#{queuePos + 1}</div>
              <div className="db-queue-stat-label">{t('position')}</div>
            </div>
            <div className="db-queue-stat-divider" />
            <div className="db-queue-stat">
              <div className="db-queue-stat-value">{driversAhead}</div>
              <div className="db-queue-stat-label">{t('ahead')}</div>
            </div>
            <div className="db-queue-stat-divider" />
            <div className="db-queue-stat">
              <div className="db-queue-stat-value">{totalInQueue}</div>
              <div className="db-queue-stat-label">{t('total')}</div>
            </div>
            <div className="db-queue-stat-divider" />
            <div className="db-queue-stat">
              <div className="db-queue-stat-value">{estWaitMins > 0 ? `${estWaitMins}${t('mins')}` : t('now')}</div>
              <div className="db-queue-stat-label">{t('estWait')}</div>
            </div>
          </div>

          {queuePos === 0 && (
            <div className="db-alert db-alert-green">
              🎉 {t('pleaseStayNear')}
            </div>
          )}
          {queuePos === 1 && (
            <div className="db-alert db-alert-amber">
              ⚠️ You are second in the queue. Please be ready.
            </div>
          )}
        </>
      ) : (
        <div className="db-queue-empty-state">
          <MapPin size={36} style={{ opacity: 0.4, marginBottom: 8 }} />
          <div className="db-queue-empty-text">{t('notInQueue').split('.')[0]}</div>
          <div className="db-queue-empty-sub">{t('notInQueue').split('.')[1]}.</div>
        </div>
      )}
    </div>
  );
}

import { Users } from 'lucide-react';
import QueueRow from '../queue/QueueRow';
import { useTranslation } from '../../context/I18nContext';

/**
 * LiveQueueList — always shows all drivers currently in the queue.
 * Independent of the logged-in driver's own queue status.
 *
 * Props:
 *   queue           — array of { driverId, joinTime }
 *   drivers         — array of all driver records
 *   currentDriverId — id of the logged-in driver (for "You" highlighting)
 */
export default function LiveQueueList({ queue, drivers, currentDriverId }) {
  const { t } = useTranslation();

  return (
    <div className="db-card">
      <div className="db-card-header">
        <Users size={16} style={{ marginRight: 6 }} />
        <span>{t('driversInQueue')}</span>
        <span className="db-badge-count">{queue.length}</span>
      </div>

      {queue.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 0 8px', gap: 6 }}>
          <Users size={28} style={{ opacity: 0.25 }} />
          <p className="db-empty-msg" style={{ margin: 0 }}>{t('noDriversRightNow')}</p>
        </div>
      ) : (
        <div className="db-queue-list">
          {queue.map((q, i) => {
            const driver = drivers.find(d => d.id === q.driverId);
            if (!driver) return null;
            return (
              <QueueRow
                key={q.driverId}
                position={i}
                driver={driver}
                isMe={driver.id === currentDriverId}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

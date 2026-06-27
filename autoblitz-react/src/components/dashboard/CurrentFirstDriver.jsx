import { Car } from 'lucide-react';
import { useTranslation } from '../../context/I18nContext';

/**
 * CurrentFirstDriver — always-visible card showing Position #1 driver.
 *
 * Props:
 *   firstDriver     — driver object at position 1 (or null if queue empty)
 *   secondDriver    — driver object at position 2 (or null)
 *   currentDriverId — id of the logged-in driver (for "You" tagging)
 */
export default function CurrentFirstDriver({ firstDriver, secondDriver, currentDriverId }) {
  const { t } = useTranslation();

  return (
    <div className="cfd-card">
      <div className="cfd-header">
        <Car size={16} style={{ marginRight: 6, flexShrink: 0 }} />
        <span>{t('currentFirstDriver')}</span>
        <span className="cfd-live-dot">
          <span className="cfd-pulse" />
          LIVE
        </span>
      </div>

      {firstDriver ? (
        <div className="cfd-body">
          {/* #1 Driver */}
          <div className="cfd-driver-row">
            <div className="cfd-avatar">{firstDriver.name.charAt(0).toUpperCase()}</div>
            <div className="cfd-info">
              <div className="cfd-name">
                {firstDriver.name}
                {firstDriver.id === currentDriverId && (
                  <span className="db-you-tag" style={{ marginLeft: 6 }}>You</span>
                )}
              </div>
              <div className="cfd-auto">🚕 {firstDriver.auto}</div>
              <div className="cfd-pos-row">
                <span className="cfd-pos-badge">#1</span>
                <span className="cfd-status-green">🟢 {t('takingNextPassenger')}</span>
              </div>
            </div>
          </div>

          {/* #2 Driver preview */}
          {secondDriver && (
            <div className="cfd-next-row">
              <div className="cfd-next-avatar">{secondDriver.name.charAt(0).toUpperCase()}</div>
              <div className="cfd-next-info">
                <span className="cfd-next-label">🟡 {t('upNext')}</span>
                <span className="cfd-next-name">
                  {secondDriver.name}
                  {secondDriver.id === currentDriverId && (
                    <span style={{ color: '#D97706', fontWeight: 700 }}> (You)</span>
                  )}
                </span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="cfd-empty">
          <Car size={32} style={{ opacity: 0.25, marginBottom: 6 }} />
          <div className="cfd-empty-text">{t('noDriversInQueue')}</div>
        </div>
      )}
    </div>
  );
}

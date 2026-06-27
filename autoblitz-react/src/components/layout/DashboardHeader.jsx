import { LogOut, Car } from 'lucide-react';

/**
 * DashboardHeader — sticky top header showing driver info and logout button.
 *
 * Props:
 *   driver   — { name, auto }
 *   inQueue  — boolean (controls Online/Offline indicator)
 *   onLogout — fn() callback
 */
export default function DashboardHeader({ driver, inQueue, onLogout }) {
  return (
    <header className="db-header">
      <div className="db-header-avatar">
        {driver.name.charAt(0).toUpperCase()}
      </div>

      <div className="db-header-info">
        <div className="db-header-name">{driver.name}</div>
        <div className="db-header-auto">
          <Car size={12} style={{ marginRight: 4, flexShrink: 0 }} />
          {driver.auto}
        </div>
        <div className="db-header-status">
          <span className={`db-status-dot ${inQueue ? 'online' : 'offline'}`} />
          <span className="db-status-label">{inQueue ? 'In Queue' : 'Offline'}</span>
        </div>
      </div>

      <button className="db-logout-btn" onClick={onLogout} title="Logout">
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </header>
  );
}

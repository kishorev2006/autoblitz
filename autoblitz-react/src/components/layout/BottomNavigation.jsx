import { Home, ClipboardList, User, Map } from 'lucide-react';

/**
 * BottomNavigation — the 4-tab bottom nav bar for the Driver Dashboard.
 *
 * Props:
 *   activeTab   — 'home' | 'map' | 'history' | 'profile'
 *   onTabChange — fn(tab) callback
 */
export default function BottomNavigation({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'home',    label: 'Home',    Icon: Home },
    { id: 'map',     label: 'Map',     Icon: Map },
    { id: 'history', label: 'History', Icon: ClipboardList },
    { id: 'profile', label: 'Profile', Icon: User },
  ];

  return (
    <nav className="db-bottom-nav">
      {tabs.map(({ id, label, Icon }) => (
        <button
          key={id}
          className={`db-nav-item ${activeTab === id ? 'active' : ''}`}
          onClick={() => onTabChange(id)}
        >
          <Icon size={22} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

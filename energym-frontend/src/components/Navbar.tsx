import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { readCosmeticInventory } from '../features/cosmetics';
import { CosmeticAvatar } from './CosmeticAvatar';
import { CosmeticTitleBadge } from './CosmeticTitleBadge';
import styles from './Navbar.module.css';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/exercises', label: 'Übungen' },
  { to: '/workout', label: 'Workout' },
  { to: '/nutrition', label: 'Ernährung' },
  { to: '/progress', label: 'Fortschritt' },
  { to: '/leaderboard', label: 'Ranking' },
];

export function Navbar() {
  const { user, logout, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current) {
        return;
      }

      if (!menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const inventory = user ? readCosmeticInventory(user.id) : null;
  const equippedFrameId = user ? user.equippedFrameId ?? inventory?.equippedFrameId ?? null : null;
  const equippedTitleId = user ? user.equippedTitleId ?? inventory?.equippedTitleId ?? null : null;
  const equippedCrownId = user ? user.equippedCrownId ?? inventory?.equippedCrownId ?? null : null;

  useEffect(() => {
    if (!user) {
      return;
    }

    const needsSync =
      equippedFrameId !== (user.equippedFrameId ?? null) ||
      equippedTitleId !== (user.equippedTitleId ?? null) ||
      equippedCrownId !== (user.equippedCrownId ?? null);

    if (!needsSync) {
      return;
    }

    api.users
      .updateCosmetics({
        equippedFrameId,
        equippedTitleId,
        equippedCrownId,
      })
      .then(() => refreshUser())
      .catch(() => {});
  }, [
    equippedCrownId,
    equippedFrameId,
    equippedTitleId,
    refreshUser,
    user,
    user?.equippedCrownId,
    user?.equippedFrameId,
    user?.equippedTitleId,
  ]);

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          <img className={styles.brandLogo} src="/branding/energym-logo.png" alt="EnerGym Logo" />
          <span className={styles.brandText}>
            <strong>EnerGym</strong>
            <small>Train insane or stay the same</small>
          </span>
        </Link>

        <div className={styles.centerNav}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className={styles.actions}>
          <Link to="/workout" className={`btn btn-primary ${styles.workoutCta}`}>
            Workout starten
          </Link>

          <div className={styles.profileMini}>
            <CosmeticAvatar
              imageUrl={user.profile_image}
              name={user.username}
              size={42}
              frameId={equippedFrameId}
              crownId={equippedCrownId}
            />
            <span className={styles.profileMeta}>
              <span className={styles.profileLevel}>Level {user.level}</span>
              <span className={styles.profileName}>{user.username}</span>
              <CosmeticTitleBadge titleId={equippedTitleId} size="small" />
            </span>
          </div>

          <div ref={menuRef} className={styles.settingsWrap}>
            <button
              type="button"
              className={styles.settingsButton}
              aria-label="Einstellungen öffnen"
              onClick={() => setMenuOpen((current) => !current)}
            >
              <span className={styles.gearIcon}>⚙</span>
            </button>

            {menuOpen ? (
              <div className={styles.menu}>
                <div className={styles.menuHeader}>
                  <CosmeticAvatar
                    imageUrl={user.profile_image}
                    name={user.username}
                    size={42}
                    frameId={equippedFrameId}
                    crownId={equippedCrownId}
                  />
                  <div>
                    <strong>{user.username}</strong>
                    <p>{user.email}</p>
                  </div>
                </div>

                <button
                  type="button"
                  className={styles.menuItem}
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/settings');
                  }}
                >
                  Profil & Einstellungen
                </button>
                <button type="button" className={styles.menuItem} onClick={toggleTheme}>
                  {theme === 'dark' ? 'Light Mode aktivieren' : 'Dark Mode aktivieren'}
                </button>
                <button
                  type="button"
                  className={styles.menuItem}
                  onClick={() => {
                    setMenuOpen(false);
                    handleLogout();
                  }}
                >
                  Ausloggen
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </nav>
  );
}

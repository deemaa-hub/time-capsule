import { useState, useRef, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { logOut } from '../utils/authService';
import './Navbar.css';

// Must match the breakpoint in Navbar.css (max-width: 1024px)
const DESKTOP_QUERY = '(min-width: 1025px)';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/create', label: 'Create' },
  { to: '/capsules', label: 'My Capsules' },
];

const desktopLinkClass = ({ isActive }) =>
  'navbar__link' + (isActive ? ' navbar__link--active' : '');

const drawerLinkClass = ({ isActive }) =>
  'drawer__link' + (isActive ? ' drawer__link--active' : '');

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const menuRef = useRef(null);

  // desktop dropdown: close on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // close everything on route change
  useEffect(() => {
    setIsMenuOpen(false);
    setIsDrawerOpen(false);
  }, [pathname]);

  // mobile drawer: lock page scroll + close on Escape
  useEffect(() => {
    if (!isDrawerOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setIsDrawerOpen(false);
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [isDrawerOpen]);

  // if the window grows past the mobile/tablet breakpoint, close the drawer
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = (e) => e.matches && setIsDrawerOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Navigate to "/" FIRST, then sign out. If we signed out first, a protected
  // page (Settings, My Capsules, a capsule) would redirect to /login before
  // navigate('/') ran. This way the user is already on "/" (Landing) when
  // currentUser becomes null.
  const handleLogout = async () => {
    setIsMenuOpen(false);
    setIsDrawerOpen(false);
    navigate('/', { replace: true });
    await logOut();
  };

  const goToSettings = () => {
    setIsMenuOpen(false);
    navigate('/settings');
  };

  const initial = currentUser?.displayName?.[0]?.toUpperCase() || '?';

  return (
    <>
      <header className="navbar">
        <NavLink to="/" className="navbar__brand">
          <span className="navbar__seal" aria-hidden="true" />
          <span>Time Capsule</span>
        </NavLink>

        {currentUser && (
          <nav className="navbar__links">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={desktopLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}

        {!currentUser && (
          <div className="navbar__auth">
            {pathname !== '/login' && (
              <NavLink to="/login" className="navbar__auth-link">
                Log in
              </NavLink>
            )}
            {pathname !== '/signup' && (
              <NavLink to="/signup" className="navbar__auth-cta">
                Get started
              </NavLink>
            )}
          </div>
        )}

        {currentUser && (
          <div className="profile-menu" ref={menuRef}>
            <button
              className="profile-menu__avatar"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label="Open profile menu"
            >
              {initial}
            </button>

            {isMenuOpen && (
              <div className="profile-menu__dropdown">
                <div className="profile-menu__info">
                  <p className="profile-menu__name">
                    {currentUser.displayName || 'Unnamed'}
                  </p>
                  <p className="profile-menu__email">{currentUser.email}</p>
                </div>

                <button className="profile-menu__theme" onClick={goToSettings}>
                  <span>Settings</span>
                </button>

                <button className="profile-menu__theme" onClick={toggleTheme}>
                  <span>{theme === 'dusk' ? '☾ Dusk' : '☀ Daylight'}</span>
                  <span className="profile-menu__theme-switch">
                    {theme === 'dusk' ? 'Switch to Daylight' : 'Switch to Dusk'}
                  </span>
                </button>

                <button className="profile-menu__logout" onClick={handleLogout}>
                  Log out
                </button>
              </div>
            )}
          </div>
        )}

        {currentUser && (
          <button
            type="button"
            className={'navbar__burger' + (isDrawerOpen ? ' is-open' : '')}
            onClick={() => setIsDrawerOpen((o) => !o)}
            aria-label={isDrawerOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isDrawerOpen}
            aria-controls="mobile-drawer"
          >
            <span />
            <span />
            <span />
          </button>
        )}
      </header>

      {/* Drawer lives outside <header> so position:fixed isn't trapped by its backdrop-filter */}
      {currentUser && (
        <>
          <div
            className={'drawer-backdrop' + (isDrawerOpen ? ' is-open' : '')}
            onClick={() => setIsDrawerOpen(false)}
            aria-hidden="true"
          />

          <aside
            id="mobile-drawer"
            className={'drawer' + (isDrawerOpen ? ' is-open' : '')}
            aria-hidden={!isDrawerOpen}
          >
            <div className="drawer__top">
              <span className="drawer__title">Menu</span>
              <button
                type="button"
                className="drawer__close"
                onClick={() => setIsDrawerOpen(false)}
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            <div className="drawer__user">
              <div className="profile-menu__avatar drawer__avatar">{initial}</div>
              <div className="drawer__user-text">
                <p className="drawer__user-name">
                  {currentUser.displayName || 'Unnamed'}
                </p>
                <p className="drawer__user-email">{currentUser.email}</p>
              </div>
            </div>

            <nav className="drawer__nav">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={drawerLinkClass}
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink to="/settings" className={drawerLinkClass}>
                Settings
              </NavLink>
            </nav>

            <div className="drawer__footer">
              <button type="button" className="drawer__btn" onClick={toggleTheme}>
                {theme === 'dusk' ? '☀ Switch to Daylight' : '☾ Switch to Dusk'}
              </button>
              <button
                type="button"
                className="drawer__btn drawer__btn--danger"
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
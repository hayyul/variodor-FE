import { useEffect, useRef } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store';
import { CATEGORIES, PHONE_DISPLAY, PHONE_HREF } from '../config/site';

export default function Header() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const menuOpen = useStore((state) => state.menuOpen);
  const setMenuOpen = useStore((state) => state.setMenuOpen);
  const ref = useRef<HTMLElement>(null);

  const showNav = pathname !== '/admin';
  const current =
    pathname === '/'
      ? 'home'
      : pathname === '/catalog'
        ? params.get('cat') || 'interior'
        : null;
  const links = [
    { key: 'home', to: '/', label: t('footer.home') },
    ...[...CATEGORIES, 'contact' as const].map((key) => ({
      key,
      to: `/catalog?cat=${key}`,
      label: t(`catalog.categories.${key}`),
    })),
  ];

  const follow = (to: string) => {
    setMenuOpen(false);
    // Already on the home page: the link takes the visitor back to the door.
    if (to === '/' && pathname === '/') window.scrollTo(0, 0);
  };

  // The bar steps aside while scrolling down and returns on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const el = ref.current;
      const y = Math.max(0, window.scrollY);
      if (!el || Math.abs(y - last) < 6) return;
      const hidden = String(y > last && y > 120);
      const solid = String(y > 40);
      if (el.dataset.hidden !== hidden) el.dataset.hidden = hidden;
      if (el.dataset.solid !== solid) el.dataset.solid = solid;
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const desktop = window.matchMedia('(min-width: 900px)');
    const onDesktop = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onDesktop);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onDesktop);
    };
  }, [menuOpen]);

  return (
    <>
      <header ref={ref} className="site-header" data-menu={menuOpen}>
        <div className="shell flex items-center justify-between gap-6">
          <Link to="/" aria-label={t('nav.home')} onClick={() => follow('/')}>
            <img
              src="/logos/vario-logo.png"
              alt=""
              className="h-14 w-14 object-contain"
            />
          </Link>

          {showNav && (
            <>
              <nav className="site-nav">
                {links.map((link) => (
                  <Link
                    key={link.key}
                    to={link.to}
                    aria-current={current === link.key ? 'page' : undefined}
                    onClick={() => follow(link.to)}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <button
                type="button"
                className="menu-button"
                aria-expanded={menuOpen}
                aria-controls="site-menu"
                aria-label={t(menuOpen ? 'nav.close' : 'nav.open')}
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <span />
                <span />
              </button>
            </>
          )}
        </div>
      </header>

      {showNav && (
        <div id="site-menu" className="site-menu" data-open={menuOpen}>
          <nav className="font-display">
            {links.map((link) => (
              <Link
                key={link.key}
                to={link.to}
                aria-current={current === link.key ? 'page' : undefined}
                onClick={() => follow(link.to)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
        </div>
      )}
    </>
  );
}

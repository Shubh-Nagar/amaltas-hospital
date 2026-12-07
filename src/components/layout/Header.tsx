import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, CalendarPlus, Stethoscope, FlaskConical, HeartPulse } from 'lucide-react';
import { site } from '@/data/site';
import { MegaMenu } from '@/components/navigation/MegaMenu';
import { MobileMenu } from '@/components/navigation/MobileMenu';
import { SearchDialog } from '@/components/search/SearchDialog';
import { cn } from '@/lib/utils';

/** Patient tasks get buttons of their own, separate from the menu of information. */
const quickActions = [
  { label: 'Find a Doctor', to: '/doctors', icon: Stethoscope },
  { label: 'Diagnostics & Lab', to: '/services/diagnostics-pathology', icon: FlaskConical },
  { label: 'Health Packages', to: '/health-packages', icon: HeartPulse },
];

function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center" aria-label={`${site.name} — home`}>
      <img
        src="/images/brand/logo.png"
        alt={site.name}
        width={417}
        height={106}
        className="h-12 w-auto sm:h-16"
      />
    </Link>
  );
}

/** Thin strip above the header with secondary links. */
function UtilityBar() {
  return (
    <div className="hidden bg-brand-900 text-white/85 md:block">
      <div className="mx-auto flex max-w-[1600px] items-center justify-end gap-4 px-6 py-1.5 text-xs lg:px-8">
        <nav aria-label="Utility" className="flex items-center gap-4">
          <Link to="/patients" className="hover:text-white">Patient Guide</Link>
          <Link to="/academics" className="hover:text-white">Academics (AIMS)</Link>
        </nav>
      </div>
    </div>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { pathname } = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const [height, setHeight] = useState(0);

  /* The homepage hero runs under the header; the header itself stays solid. */
  const overlay = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Measured rather than hard-coded: the bar's height changes with breakpoint
     and the negative margin that pulls the hero underneath must match it. */
  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const iconBtn = 'inline-flex h-10 w-10 items-center justify-center rounded-full text-brand-800 transition-colors hover:bg-brand-50';

  return (
    <>
      <UtilityBar />

      <header
        ref={headerRef}
        style={overlay && height ? { marginBottom: -height } : undefined}
        className={cn(
          'sticky top-0 z-50 border-b border-line transition-[background-color,box-shadow] duration-300',
          scrolled ? 'bg-surface/95 shadow-header backdrop-blur' : 'bg-surface',
        )}
      >
        {/* Tier 1 — logo and patient actions */}
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Logo />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden items-center gap-2 lg:flex">
              {quickActions.map(({ label, to, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-brand-700/20 px-4 py-2 text-sm font-medium text-brand-800 transition-colors hover:border-brand-700/40 hover:bg-brand-50"
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {label}
                </Link>
              ))}
            </div>

            <Link
              to="/patients/appointment"
              className="hidden items-center gap-2 whitespace-nowrap rounded-full bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800 sm:inline-flex"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden />
              Book Appointment
            </Link>

            <button onClick={() => setSearchOpen(true)} className={iconBtn} aria-label="Search">
              <Search className="h-5 w-5" aria-hidden />
            </button>

            <button onClick={() => setMenuOpen(true)} className={cn(iconBtn, 'lg:hidden')} aria-label="Open menu">
              <Menu className="h-6 w-6" aria-hidden />
            </button>
          </div>
        </div>

        {/* Tier 2 — information menu (desktop) */}
        <div className="hidden border-t border-line lg:block">
          <div className="mx-auto flex max-w-[1600px] justify-center px-6 py-1 lg:px-8">
            <MegaMenu tone="dark" />
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

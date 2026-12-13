import { Menu, X } from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';
import { useState } from 'react';

export type PageRoute =
  | 'home'
  | 'vehicles'
  | 'honda'
  | 'tvs'
  | 'hero'
  | 'finance'
  | 'services'
  | 'about'
  | 'contact'
  | 'admin'
  | 'detail';

interface NavbarProps {
  activeRoute: PageRoute;
  shopName: string;
  onNavigate: (route: PageRoute) => void;
  onOpenTestRide: () => void;
}

const PRIMARY_NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: 'vehicles', label: 'Vehicles' },
  { route: 'finance', label: 'Finance & Offers' },
  { route: 'services', label: 'Services' },
  { route: 'about', label: 'About Us' },
  { route: 'contact', label: 'Contact' },
  { route: 'admin', label: 'Admin' },
];

export function Navbar({
  activeRoute,
  shopName,
  onNavigate,
  onOpenTestRide,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  const isVehiclesActive =
    activeRoute === 'vehicles' ||
    activeRoute === 'honda' ||
    activeRoute === 'tvs' ||
    activeRoute === 'hero' ||
    activeRoute === 'detail';

  const handleLinkClick = (route: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#2A2621] bg-[#09090A]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="group flex shrink-0 items-center gap-2.5 text-left whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFCEB4]"
        >
          <svg
            viewBox="0 0 28 28"
            className="h-7 w-7 shrink-0 text-[#DFCEB4] transition-transform duration-300 ease-out group-hover:rotate-45"
            aria-hidden="true"
          >
            <circle cx="14" cy="14" r="11" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <circle cx="14" cy="14" r="3.5" fill="currentColor" />
            <path d="M14 3v6M14 19v6M3 14h6M19 14h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="font-display text-lg font-bold tracking-tight text-[#EFE4D2] whitespace-nowrap">
            {shopName}
          </span>
        </button>

        {/* Zone 2: Clean single-line text links */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active =
              item.route === 'vehicles' ? isVehiclesActive : activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DFCEB4] ${
                  active
                    ? 'font-semibold text-[#EFE4D2]'
                    : 'text-[#A89B87] hover:text-[#EFE4D2]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute right-0 -bottom-0.5 left-0 h-0.5 bg-[#DFCEB4]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Toggle */}
        <div className="flex shrink-0 items-center gap-3">
          <motion.button
            type="button"
            onClick={onOpenTestRide}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#DFCEB4] px-4 py-2 text-xs font-semibold text-[#09090A] transition-colors hover:bg-[#EADBC5] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFCEB4]"
          >
            Book Test Ride
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#38322A] text-[#EFE4D2] hover:bg-[#1B1916] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#2A2621] bg-[#11100E] px-4 py-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleLinkClick('home')}
              className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                activeRoute === 'home'
                  ? 'bg-[#221F1B] font-semibold text-[#DFCEB4]'
                  : 'text-[#C8B9A2]'
              }`}
            >
              Home
            </button>
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active =
                item.route === 'vehicles' ? isVehiclesActive : activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleLinkClick(item.route)}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                    active ? 'bg-[#221F1B] font-semibold text-[#DFCEB4]' : 'text-[#C8B9A2]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTestRide();
              }}
              className="mt-2 w-full rounded-lg bg-[#DFCEB4] px-4 py-2.5 text-center text-sm font-semibold text-[#09090A]"
            >
              Book Test Ride
            </button>
          </nav>
        </div>
      )}

      {/* GPU scroll progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="pointer-events-none absolute right-0 -bottom-px left-0 h-[2px] bg-[#DFCEB4]"
      />
    </header>
  );
}

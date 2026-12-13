import { ArrowRight, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { HERO_BANNER_IMAGE } from '../data/seedData';
import type { BrandName, ShopInfo, ShowroomOffer, Vehicle } from '../types/showroom';
import { buildWhatsAppUrl, formatINR } from '../utils/showroomLogic';
import type { PageRoute } from './Navbar';
import { VehicleVisual } from './VehicleVisual';

interface HomeViewProps {
  shopInfo: ShopInfo;
  vehicles: Vehicle[];
  offers: ShowroomOffer[];
  onNavigate: (route: PageRoute) => void;
  onSelectVehicle: (vehicleId: string) => void;
  onOpenTestRide: (vehicleId?: string) => void;
}

const BRAND_CARDS: {
  index: string;
  brand: BrandName;
  route: PageRoute;
  headline: string;
  modelsSummary: string;
}[] = [
  {
    index: '01',
    brand: 'Honda',
    route: 'honda',
    headline: 'Refined Everyday Mobility',
    modelsSummary: 'Activa 6G · Shine 125 · SP 125 · Dio',
  },
  {
    index: '02',
    brand: 'TVS',
    route: 'tvs',
    headline: 'Race DNA & Smart Scooters',
    modelsSummary: 'Apache RTR 160 4V · Raider 125 · Jupiter 125',
  },
  {
    index: '03',
    brand: 'Hero',
    route: 'hero',
    headline: 'Trusted Mileage & Value',
    modelsSummary: 'Splendor+ XTEC · HF Deluxe · Pleasure+',
  },
];

const SHOWROOM_PILLARS = [
  {
    title: 'Verified Delhi Pricing',
    detail: 'Transparent ex-showroom & RTO breakdown',
  },
  {
    title: 'Same-Day Finance',
    detail: 'Low down payment schemes from ₹9,999',
  },
  {
    title: 'Instant Bike Exchange',
    detail: 'Fair spot valuation toward your new ride',
  },
  {
    title: 'Certified Care Bay',
    detail: 'Genuine spares & multi-brand servicing',
  },
];

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const SECTION_REVEAL = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 'some' as const },
  transition: { duration: 0.55, ease: LUXURY_EASE },
};

export function HomeView({
  shopInfo,
  vehicles,
  offers,
  onNavigate,
  onSelectVehicle,
  onOpenTestRide,
}: HomeViewProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroScrollProgress, [0, 1], ['0%', '10%']);
  const heroOverlayOpacity = useTransform(heroScrollProgress, [0, 0.9], [1, 0.84]);

  const popularVehicles = vehicles.filter((v) => v.popular).slice(0, 6);
  const activeOffers = offers.filter((o) => o.active).slice(0, 4);
  const scooterCount = vehicles.filter((v) => v.category === 'Scooter').length;

  return (
    <div className="bg-[#09090A] pb-20 text-[#EFE4D2]">
      {/* 1. Flagship Obsidian Showroom Hero */}
      <section ref={heroRef} className="overflow-hidden border-b border-[#2A2621] bg-[#09090A]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            {/* Left Copy & Trust Details */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, ease: LUXURY_EASE }}
                  className="text-xs font-semibold tracking-wide text-[#DFCEB4]"
                >
                  Authorized Honda · TVS · Hero Dealership
                </motion.p>
                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.06, ease: LUXURY_EASE }}
                  className="mt-3 font-display text-4xl leading-[1.08] font-bold tracking-tight text-[#EFE4D2] [text-wrap:balance] sm:text-5xl"
                >
                  {shopInfo.name}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.12, ease: LUXURY_EASE }}
                  className="mt-4 max-w-xl text-base leading-relaxed text-[#C8B9A2]"
                >
                  Experience verified ex-showroom pricing across India’s finest commuter
                  motorcycles, performance bikes, and family scooters. Tailored finance, spot
                  exchange, and certified workshop support under one roof.
                </motion.p>

                {/* Primary & Contact Actions */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.18, ease: LUXURY_EASE }}
                  className="mt-7 flex flex-wrap items-center gap-2.5"
                >
                  <motion.button
                    type="button"
                    onClick={() => onNavigate('vehicles')}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="group inline-flex items-center gap-1.5 rounded-lg bg-[#DFCEB4] px-4 py-2.5 text-xs font-semibold text-[#09090A] transition-colors hover:bg-[#EADBC5] whitespace-nowrap shrink-0"
                  >
                    Explore Vehicles
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </motion.button>

                  <motion.a
                    href={buildWhatsAppUrl(
                      shopInfo.whatsappNumber,
                      `Hello ${shopInfo.name}, I would like to enquire about two-wheeler prices and current showroom offers.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#4D4438] bg-[#161411] px-3.5 py-2.5 text-xs font-semibold text-[#EFE4D2] transition-colors hover:border-[#DFCEB4] hover:bg-[#1E1B17] whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#DFCEB4]" />
                    WhatsApp Enquiry
                  </motion.a>

                  <motion.a
                    href={`tel:${shopInfo.phone.replace(/\s+/g, '')}`}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#38322A] bg-transparent px-3.5 py-2.5 text-xs font-semibold text-[#DFCEB4] transition-colors hover:border-[#DFCEB4] hover:bg-[#161411] whitespace-nowrap shrink-0"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#DFCEB4]" />
                    Call Now
                  </motion.a>
                </motion.div>
              </div>

              {/* Showroom Address & Hours Bar */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.24, ease: LUXURY_EASE }}
                className="mt-8 border-t border-[#2A2621] pt-5"
              >
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#DFCEB4]" />
                  <div className="text-sm text-[#C8B9A2]">
                    <p className="font-semibold text-[#EFE4D2]">
                      {shopInfo.address}, {shopInfo.cityPin}
                    </p>
                    <p className="mt-1 text-xs text-[#9E907C]">
                      {shopInfo.openingHoursWeekday} · {shopInfo.openingHoursSunday}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[#DFCEB4] tabular-nums">
                      Showroom Desk: {shopInfo.phone}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right Showroom Banner Image with Scroll Parallax & Glass Sheen */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: LUXURY_EASE }}
              className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#2F2A24] bg-[#141311] shadow-2xl lg:col-span-7 lg:aspect-auto lg:min-h-[360px]"
            >
              <motion.img
                src={HERO_BANNER_IMAGE}
                alt={`${shopInfo.name} multi-brand two-wheeler showroom interior`}
                referrerPolicy="no-referrer"
                style={{ y: heroImageY }}
                className="h-full w-full scale-[1.06] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.09] lg:absolute lg:inset-0"
              />
              {/* Subtle one-shot showroom beige sheen pass */}
              <motion.div
                aria-hidden="true"
                initial={{ x: '-120%', opacity: 0.28 }}
                animate={{ x: '160%', opacity: 0 }}
                transition={{ duration: 1.25, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#DFCEB4]/30 to-transparent"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#09090A]/92 via-[#09090A]/30 to-transparent"
              />
              <motion.div
                style={{ opacity: heroOverlayOpacity }}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.25, ease: LUXURY_EASE }}
                className="absolute right-0 bottom-0 left-0 flex flex-wrap items-end justify-between gap-3 p-5 sm:p-6"
              >
                <div>
                  <p className="text-xs font-medium text-[#DFCEB4]">
                    Sales · Finance · Exchange · Service
                  </p>
                  <p className="mt-0.5 font-display text-base font-semibold text-[#EFE4D2] sm:text-lg">
                    {vehicles.length} Verified Models Ready for Test Ride
                  </p>
                </div>
                <motion.button
                  type="button"
                  onClick={() => onOpenTestRide()}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="rounded-lg bg-[#DFCEB4] px-4 py-2 text-xs font-semibold text-[#09090A] transition-colors hover:bg-[#EADBC5] whitespace-nowrap shrink-0"
                >
                  Schedule Test Ride
                </motion.button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Warm Beige Architectural Pillars Strip */}
      <section className="border-b border-[#C5B296] bg-[#DFCEB4] text-[#09090A]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#BFA98A]">
            {SHOWROOM_PILLARS.map((pillar, idx) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.4, delay: idx * 0.06, ease: LUXURY_EASE }}
                className="lg:px-6 first:lg:pl-0 last:lg:pr-0"
              >
                <p className="font-display text-sm font-bold text-[#09090A]">{pillar.title}</p>
                <p className="mt-0.5 text-xs text-[#383128]">{pillar.detail}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="space-y-20 pt-16">
        {/* 2. Brand Collections: Honda, TVS, Hero */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...SECTION_REVEAL}
            className="relative flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2621] pb-4"
          >
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#EFE4D2] sm:text-3xl">
                Shop by Brand &amp; Category
              </h2>
              <p className="mt-1 text-sm text-[#A89B87]">
                Authorized showroom inventory across Honda, TVS, and Hero motorcycles &amp;
                scooters.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('vehicles')}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#DFCEB4] hover:text-[#EFE4D2] whitespace-nowrap shrink-0"
            >
              All {scooterCount} Scooters &amp; {vehicles.length - scooterCount} Bikes
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            <motion.span
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.7, ease: LUXURY_EASE }}
              style={{ transformOrigin: '0% 50%' }}
              className="pointer-events-none absolute right-0 -bottom-px left-0 h-[1.5px] bg-gradient-to-r from-[#DFCEB4] via-[#594F42] to-transparent"
            />
          </motion.div>

          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-3">
            {BRAND_CARDS.map((item, idx) => {
              const brandVehicles = vehicles.filter((v) => v.brand === item.brand);
              const minPrice = brandVehicles.length
                ? Math.min(...brandVehicles.map((v) => v.exShowroomPrice))
                : 0;

              return (
                <motion.div
                  key={item.brand}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.5, delay: idx * 0.08, ease: LUXURY_EASE }}
                  whileHover={{ y: -4 }}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#2C2721] bg-[#151412] p-6 transition-colors duration-200 hover:border-[#DFCEB4]/50 hover:bg-[#191714]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-0 left-0 h-0.5 origin-left scale-x-0 bg-[#DFCEB4] transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-xs font-medium text-[#A89B87]">
                          {item.index}.
                        </span>
                        <h3 className="font-display text-2xl font-bold text-[#EFE4D2]">
                          {item.brand}
                        </h3>
                      </div>
                      <span className="font-mono text-xs font-medium text-[#A89B87] tabular-nums">
                        {brandVehicles.length} Models
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-medium text-[#DFCEB4]">{item.headline}</p>
                    <p className="mt-1 text-xs text-[#9E907C]">{item.modelsSummary}</p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#26221D] pt-4">
                    <div className="text-xs text-[#9E907C]">
                      Starts from{' '}
                      <span className="font-mono text-sm font-semibold text-[#EFE4D2] tabular-nums">
                        {minPrice > 0 ? formatINR(minPrice) : '—'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.route)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#3E372E] bg-[#1D1B17] px-3 py-1.5 text-xs font-semibold text-[#DFCEB4] transition-colors group-hover:border-[#DFCEB4] group-hover:bg-[#DFCEB4] group-hover:text-[#09090A] whitespace-nowrap shrink-0"
                    >
                      View {item.brand}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 3. Popular Bikes & Scooters (Obsidian Espresso Gallery Band) */}
        <section className="border-y border-[#2A2621] bg-[#11100E] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              {...SECTION_REVEAL}
              className="relative flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2621] pb-4"
            >
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#EFE4D2] sm:text-3xl">
                  Popular Bikes &amp; Scooters
                </h2>
                <p className="mt-1 text-sm text-[#A89B87]">
                  Showroom-verified ex-showroom pricing with immediate test ride slots.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('vehicles')}
                className="text-sm font-semibold text-[#DFCEB4] underline-offset-4 hover:text-[#EFE4D2] hover:underline whitespace-nowrap shrink-0"
              >
                Browse Full Catalog
              </button>
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.7, ease: LUXURY_EASE }}
                style={{ transformOrigin: '0% 50%' }}
                className="pointer-events-none absolute right-0 -bottom-px left-0 h-[1.5px] bg-gradient-to-r from-[#DFCEB4] via-[#594F42] to-transparent"
              />
            </motion.div>

            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {popularVehicles.map((vehicle, idx) => (
                <motion.article
                  key={vehicle.id}
                  initial={{ opacity: 0, y: 26, scale: 0.985 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.5,
                    delay: (idx % 3) * 0.07,
                    ease: LUXURY_EASE,
                  }}
                  whileHover={{ y: -4 }}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#2C2721] bg-[#161512] transition-colors duration-200 hover:border-[#DFCEB4]/50"
                >
                  <div>
                    <VehicleVisual vehicle={vehicle} className="aspect-[4/3] w-full" />
                    <div className="p-5">
                      <div className="flex items-center gap-2 text-xs text-[#9E907C]">
                        <span className="font-semibold text-[#DFCEB4]">{vehicle.brand}</span>
                        <span aria-hidden="true">·</span>
                        <span>{vehicle.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{vehicle.specs.engineCc}</span>
                      </div>

                      <h3 className="mt-1.5 font-display text-lg font-bold text-[#EFE4D2]">
                        {vehicle.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#B5A792]">
                        {vehicle.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-[#26221D] bg-[#12110F] px-5 py-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-medium text-[#9E907C]">
                          Ex-showroom {vehicle.priceVerified ? '(Verified)' : ''}
                        </p>
                        <p className="font-mono text-lg font-bold text-[#EFE4D2] tabular-nums">
                          {formatINR(vehicle.exShowroomPrice)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <motion.button
                          type="button"
                          onClick={() => onOpenTestRide(vehicle.id)}
                          whileTap={{ scale: 0.96 }}
                          className="rounded-lg border border-[#3E372E] bg-[#1A1815] px-3 py-1.5 text-xs font-semibold text-[#DFCEB4] transition-colors hover:border-[#DFCEB4] hover:bg-[#24211C] whitespace-nowrap shrink-0"
                        >
                          Test Ride
                        </motion.button>
                        <motion.button
                          type="button"
                          onClick={() => onSelectVehicle(vehicle.id)}
                          whileTap={{ scale: 0.96 }}
                          className="rounded-lg bg-[#DFCEB4] px-3 py-1.5 text-xs font-semibold text-[#09090A] transition-colors hover:bg-[#EADBC5] whitespace-nowrap shrink-0"
                        >
                          View Details
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Latest Verified Showroom Offers (Black & Beige Showcase Panel) */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...SECTION_REVEAL}
            className="rounded-2xl border border-[#2F2A23] bg-[#151412] p-6 text-[#EFE4D2] sm:p-10"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2621] pb-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#DFCEB4]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Verified Showroom Offers &amp; Finance Deals</span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#EFE4D2] sm:text-3xl">
                  Latest Festive &amp; EMI Schemes
                </h2>
              </div>
              <motion.button
                type="button"
                onClick={() => onNavigate('finance')}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="group inline-flex items-center gap-1.5 rounded-lg bg-[#DFCEB4] px-4 py-2.5 text-xs font-semibold text-[#09090A] transition-colors hover:bg-[#EADBC5] whitespace-nowrap shrink-0"
              >
                Calculate EMI &amp; View All Deals
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </motion.button>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
              {activeOffers.map((offer, idx) => (
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.45, delay: idx * 0.08, ease: LUXURY_EASE }}
                  whileHover={{ y: -2 }}
                  className="flex flex-col justify-between rounded-xl border border-[#2D2822] bg-[#1C1A16] p-5 transition-colors duration-200 hover:border-[#DFCEB4]/50 hover:bg-[#211E1A]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#DFCEB4]">
                        {offer.offerType} · {offer.brand}
                      </span>
                      <span className="font-mono text-[#9E907C]">
                        Valid till {offer.validUntil}
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-display text-lg font-bold text-[#EFE4D2]">
                      {offer.title}
                    </h3>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#DFCEB4]">
                      {offer.discountBadge}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#B5A792]">
                      {offer.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#2A2621] pt-3">
                    <span className="text-[11px] font-medium text-[#9E907C]">
                      {offer.verifiedByShowroom
                        ? 'Verified by Shree Shyam Motors'
                        : 'Pending showroom confirmation'}
                    </span>
                    <a
                      href={buildWhatsAppUrl(
                        shopInfo.whatsappNumber,
                        `Hi ${shopInfo.name}, please share details about the "${offer.title}" (${offer.discountBadge}) offer.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#DFCEB4] underline-offset-4 hover:text-[#EFE4D2] hover:underline whitespace-nowrap shrink-0"
                    >
                      Enquire on WhatsApp
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
}

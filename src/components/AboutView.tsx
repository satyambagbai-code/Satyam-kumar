import { Award, CheckCircle2, MapPin, ShieldCheck, Wrench } from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/seedData';
import type { ShopInfo } from '../types/showroom';
import type { PageRoute } from './Navbar';

interface AboutViewProps {
  shopInfo: ShopInfo;
  vehicleCount: number;
  onNavigate: (route: PageRoute) => void;
}

export function AboutView({ shopInfo, vehicleCount, onNavigate }: AboutViewProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-semibold tracking-wide text-[#DFCEB4]">
            About Our Dealership
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#EFE4D2] [text-wrap:balance] sm:text-4xl">
            {shopInfo.legalName}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#C8B9A2]">
            Located in Inderpuri, New Delhi, {shopInfo.name} is an
            authorized multi-brand two-wheeler showroom bringing Honda, TVS, and Hero motorcycles
            and scooters together under one transparent roof.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#A89B87]">
            Every ex-showroom price, finance interest rate, and festive scheme on our website is
            verified by our showroom management team before publishing—ensuring zero hidden charges
            when you walk in for delivery.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('vehicles')}
              className="rounded-lg bg-[#DFCEB4] px-5 py-2.5 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5]"
            >
              Browse {vehicleCount} Models
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="rounded-lg border border-[#38322A] bg-[#151412] px-5 py-2.5 text-xs font-semibold text-[#DFCEB4] hover:border-[#DFCEB4]"
            >
              Visit Showroom
            </button>
          </div>
        </div>

        <div className="relative min-h-[260px] overflow-hidden rounded-2xl border border-[#2C2721] bg-[#151412] lg:col-span-6">
          <img
            src={HERO_BANNER_IMAGE}
            alt={`${shopInfo.name} dealership floor`}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Dealership Standards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-[#2C2721] bg-[#151412] p-6">
          <ShieldCheck className="h-6 w-6 text-[#DFCEB4]" />
          <h2 className="mt-4 font-display text-lg font-bold text-[#EFE4D2]">
            Verified Showroom Pricing
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#A89B87]">
            Ex-showroom prices, RTO slabs, insurance quotes, and festive discounts are updated
            directly by our showroom desk with clear effective dates.
          </p>
        </div>

        <div className="rounded-2xl border border-[#2C2721] bg-[#151412] p-6">
          <Award className="h-6 w-6 text-[#DFCEB4]" />
          <h2 className="mt-4 font-display text-lg font-bold text-[#EFE4D2]">
            Same-Day Finance &amp; Exchange
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#A89B87]">
            On-spot old bike valuation plus low-down-payment loans from leading banks and NBFCs for
            salaried and self-employed buyers.
          </p>
        </div>

        <div className="rounded-2xl border border-[#2C2721] bg-[#151412] p-6">
          <Wrench className="h-6 w-6 text-[#DFCEB4]" />
          <h2 className="mt-4 font-display text-lg font-bold text-[#EFE4D2]">
            Certified Service &amp; OEM Spares
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#A89B87]">
            Full 6-bay service workshop stocking genuine Honda, TVS, and Hero spares, tyres,
            batteries, and cashless insurance repair support.
          </p>
        </div>
      </div>

      {/* Address & Credentials Summary */}
      <div className="rounded-2xl border border-[#2C2721] bg-[#151412] p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-[#EFE4D2]">
              <MapPin className="h-4 w-4 text-[#DFCEB4]" />
              <span>Showroom &amp; Workshop Address</span>
            </div>
            <p className="mt-2 text-sm text-[#DFCEB4]">
              {shopInfo.address}, {shopInfo.cityPin}
            </p>
            <p className="mt-1 text-xs text-[#9E907C]">
              {shopInfo.openingHoursWeekday} · {shopInfo.openingHoursSunday}
            </p>
          </div>

          <ul className="space-y-2 text-xs text-[#C8B9A2]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#DFCEB4]" />
              <span>{shopInfo.gstVerifiedNote}</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#DFCEB4]" />
              <span>Instant HSRP number plate &amp; RC documentation desk</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#DFCEB4]" />
              <span>Direct WhatsApp &amp; phone helpline: {shopInfo.phone}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

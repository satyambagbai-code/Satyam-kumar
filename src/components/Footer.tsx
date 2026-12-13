import type { ShopInfo } from '../types/showroom';
import type { PageRoute } from './Navbar';

interface FooterProps {
  shopInfo: ShopInfo;
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ shopInfo, onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#2A2621] bg-[#09090A] text-[#C8B9A2]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-[#EFE4D2]">
              {shopInfo.name}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#A89B87]">
              {shopInfo.address}, {shopInfo.cityPin}
            </p>
            <p className="mt-2 font-mono text-xs font-semibold text-[#DFCEB4] tabular-nums">
              {shopInfo.phone}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wide text-[#EFE4D2]">Collections</p>
            <ul className="mt-3 space-y-2 text-xs text-[#A89B87]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('vehicles')}
                  className="transition-colors hover:text-[#DFCEB4]"
                >
                  All Vehicles
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('honda')}
                  className="transition-colors hover:text-[#DFCEB4]"
                >
                  Honda Collection
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tvs')}
                  className="transition-colors hover:text-[#DFCEB4]"
                >
                  TVS Collection
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('hero')}
                  className="transition-colors hover:text-[#DFCEB4]"
                >
                  Hero Collection
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wide text-[#EFE4D2]">Showroom &amp; Care</p>
            <ul className="mt-3 space-y-2 text-xs text-[#A89B87]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('finance')}
                  className="transition-colors hover:text-[#DFCEB4]"
                >
                  Finance &amp; Offers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="transition-colors hover:text-[#DFCEB4]"
                >
                  Customer Services
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="transition-colors hover:text-[#DFCEB4]"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="transition-colors hover:text-[#DFCEB4]"
                >
                  Contact &amp; Location
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wide text-[#EFE4D2]">Showroom Hours</p>
            <p className="mt-3 text-xs text-[#A89B87]">{shopInfo.openingHoursWeekday}</p>
            <p className="mt-1 text-xs text-[#A89B87]">{shopInfo.openingHoursSunday}</p>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="mt-4 inline-flex items-center rounded-lg border border-[#38322A] bg-[#151412] px-3 py-1.5 text-xs font-semibold text-[#DFCEB4] transition-colors hover:border-[#DFCEB4] hover:bg-[#1E1C18]"
            >
              Owner Admin Console
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#24201C] pt-6 text-xs text-[#8C806F]">
          <p>© {new Date().getFullYear()} {shopInfo.legalName} All rights reserved.</p>
          <p>{shopInfo.gstVerifiedNote}</p>
        </div>
      </div>
    </footer>
  );
}

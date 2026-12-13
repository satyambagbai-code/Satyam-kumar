import { Search } from 'lucide-react';
import { useState } from 'react';
import type { BrandName, Vehicle, VehicleCategory } from '../types/showroom';
import { filterVehicles, formatINR } from '../utils/showroomLogic';
import type { PageRoute } from './Navbar';
import { VehicleVisual } from './VehicleVisual';

interface VehicleCatalogViewProps {
  vehicles: Vehicle[];
  initialBrand: BrandName | 'All';
  initialCategory?: VehicleCategory | 'All';
  onNavigate: (route: PageRoute) => void;
  onSelectVehicle: (vehicleId: string) => void;
  onOpenTestRide: (vehicleId: string) => void;
}

export function VehicleCatalogView({
  vehicles,
  initialBrand,
  initialCategory = 'All',
  onNavigate,
  onSelectVehicle,
  onOpenTestRide,
}: VehicleCatalogViewProps) {
  const [brandFilter, setBrandFilter] = useState<BrandName | 'All'>(initialBrand);
  const [categoryFilter, setCategoryFilter] = useState<VehicleCategory | 'All'>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);

  // Sync brand if route switched directly between Honda / TVS / Hero / Vehicles
  const [lastPropBrand, setLastPropBrand] = useState(initialBrand);
  if (initialBrand !== lastPropBrand) {
    setLastPropBrand(initialBrand);
    setBrandFilter(initialBrand);
  }

  const filtered = filterVehicles(vehicles, {
    brand: brandFilter,
    category: categoryFilter,
    searchQuery,
    maxPrice,
  });

  const handleTabBrand = (brand: BrandName | 'All', route: PageRoute) => {
    setBrandFilter(brand);
    setCategoryFilter('All');
    onNavigate(route);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Title */}
      <div className="border-b border-[#2A2621] pb-6">
        <p className="text-xs font-semibold tracking-wide text-[#DFCEB4]">
          Showroom Vehicle Collection
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#EFE4D2] sm:text-4xl">
          {brandFilter === 'All'
            ? categoryFilter === 'Scooter'
              ? 'All Scooters (Honda & TVS)'
              : 'All Bikes & Scooters'
            : `${brandFilter} Two-Wheelers`}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#A89B87]">
          Select any model to inspect complete technical specifications, variants, colour finishes,
          verified ex-showroom pricing, and on-road cost breakdown.
        </p>
      </div>

      {/* Interactive Filter Toolbar */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand & Scooters Segmented Tabs */}
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg border border-[#2C2721] bg-[#151412] p-1"
          role="tablist"
          aria-label="Filter by brand or category"
        >
          <button
            type="button"
            onClick={() => handleTabBrand('All', 'vehicles')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              brandFilter === 'All' && categoryFilter === 'All'
                ? 'bg-[#DFCEB4] text-[#09090A]'
                : 'text-[#B5A792] hover:text-[#EFE4D2]'
            }`}
          >
            All Vehicles
          </button>
          <button
            type="button"
            onClick={() => handleTabBrand('Honda', 'honda')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              brandFilter === 'Honda'
                ? 'bg-[#DFCEB4] text-[#09090A]'
                : 'text-[#B5A792] hover:text-[#EFE4D2]'
            }`}
          >
            Honda
          </button>
          <button
            type="button"
            onClick={() => handleTabBrand('TVS', 'tvs')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              brandFilter === 'TVS'
                ? 'bg-[#DFCEB4] text-[#09090A]'
                : 'text-[#B5A792] hover:text-[#EFE4D2]'
            }`}
          >
            TVS
          </button>
          <button
            type="button"
            onClick={() => handleTabBrand('Hero', 'hero')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              brandFilter === 'Hero'
                ? 'bg-[#DFCEB4] text-[#09090A]'
                : 'text-[#B5A792] hover:text-[#EFE4D2]'
            }`}
          >
            Hero
          </button>
          <button
            type="button"
            onClick={() => {
              setBrandFilter('All');
              setCategoryFilter('Scooter');
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              categoryFilter === 'Scooter' && brandFilter === 'All'
                ? 'bg-[#DFCEB4] text-[#09090A]'
                : 'text-[#B5A792] hover:text-[#EFE4D2]'
            }`}
          >
            All Scooters
          </button>
          <button
            type="button"
            onClick={() => {
              setBrandFilter('All');
              setCategoryFilter('Bike');
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              categoryFilter === 'Bike' && brandFilter === 'All'
                ? 'bg-[#DFCEB4] text-[#09090A]'
                : 'text-[#B5A792] hover:text-[#EFE4D2]'
            }`}
          >
            All Bikes
          </button>
        </div>

        {/* Search + Budget */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9E907C]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Activa, Apache, Splendor..."
              aria-label="Search two-wheelers"
              className="w-full rounded-lg border border-[#332E27] bg-[#151412] py-2 pr-3 pl-9 text-xs text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
            />
          </div>

          <select
            value={maxPrice ?? ''}
            onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : null)}
            aria-label="Filter by maximum ex-showroom price"
            className="rounded-lg border border-[#332E27] bg-[#151412] px-3 py-2 text-xs font-medium text-[#EFE4D2] focus:border-[#DFCEB4] focus:outline-none"
          >
            <option value="">All Budgets</option>
            <option value="85000">Under ₹85,000</option>
            <option value="100000">Under ₹1,00,000</option>
            <option value="150000">Under ₹1,50,000</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <p className="mt-4 font-mono text-xs text-[#9E907C] tabular-nums">
        Showing {filtered.length} of {vehicles.length} showroom models
      </p>

      {/* Catalog Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#2C2721] bg-[#151412] p-12 text-center">
          <h2 className="font-display text-lg font-bold text-[#EFE4D2]">
            No matching models found
          </h2>
          <p className="mt-1 text-sm text-[#A89B87]">
            Try clearing your search term or expanding the budget filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setBrandFilter('All');
              setCategoryFilter('All');
              setSearchQuery('');
              setMaxPrice(null);
            }}
            className="mt-4 rounded-lg bg-[#DFCEB4] px-4 py-2 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5]"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vehicle) => (
            <article
              key={vehicle.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#2C2721] bg-[#151412] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DFCEB4]/50"
            >
              <div>
                <VehicleVisual vehicle={vehicle} className="aspect-[4/3] w-full" />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#9E907C]">
                    <div>
                      <span className="font-semibold text-[#DFCEB4]">{vehicle.brand}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{vehicle.category}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="font-mono">{vehicle.specs.engineCc}</span>
                    </div>
                    <span className="text-[11px] font-medium text-[#C8B9A2]">
                      {vehicle.inStock ? 'In Stock' : 'On Order'}
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-xl font-bold text-[#EFE4D2]">
                    {vehicle.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#B5A792]">
                    {vehicle.tagline}
                  </p>

                  {/* Color Swatches Preview */}
                  <div className="mt-3 flex items-center gap-1.5">
                    {vehicle.colors.slice(0, 5).map((c) => (
                      <span
                        key={c.name}
                        title={c.name}
                        className="h-3.5 w-3.5 rounded-full border border-[#4D4438]"
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                    <span className="ml-1 text-[11px] text-[#9E907C]">
                      {vehicle.variants.length} Variants · {vehicle.colors.length} Colours
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#26221D] bg-[#12110F] px-5 py-4">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-[#9E907C]">
                      Ex-showroom {vehicle.priceVerified ? 'Verified' : ''}
                    </p>
                    <p className="font-mono text-lg font-bold text-[#EFE4D2] tabular-nums">
                      {formatINR(vehicle.exShowroomPrice)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenTestRide(vehicle.id)}
                      className="rounded-lg border border-[#3E372E] bg-[#1A1815] px-3 py-1.5 text-xs font-semibold text-[#DFCEB4] hover:border-[#DFCEB4] hover:bg-[#24211C] whitespace-nowrap shrink-0"
                    >
                      Test Ride
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectVehicle(vehicle.id)}
                      className="rounded-lg bg-[#DFCEB4] px-3 py-1.5 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5] whitespace-nowrap shrink-0"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

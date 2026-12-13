import {
  BadgePercent,
  Bike,
  CalendarCheck2,
  Edit3,
  MessageSquare,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import { STUDIO_IMAGE_GALLERY } from '../data/seedData';
import type {
  BrandName,
  CustomerEnquiry,
  EnquiryStatus,
  OfferType,
  ShowroomOffer,
  TestRideRequest,
  TestRideStatus,
  Vehicle,
  VehicleCategory,
} from '../types/showroom';
import { formatINR } from '../utils/showroomLogic';
import { VehicleVisual } from './VehicleVisual';

interface AdminDashboardViewProps {
  vehicles: Vehicle[];
  offers: ShowroomOffer[];
  enquiries: CustomerEnquiry[];
  testRides: TestRideRequest[];
  onVehiclesChange: (vehicles: Vehicle[]) => void;
  onOffersChange: (offers: ShowroomOffer[]) => void;
  onEnquiriesChange: (enquiries: CustomerEnquiry[]) => void;
  onTestRidesChange: (testRides: TestRideRequest[]) => void;
}

type AdminTab = 'vehicles' | 'offers' | 'enquiries' | 'test-rides';

export function AdminDashboardView({
  vehicles,
  offers,
  enquiries,
  testRides,
  onVehiclesChange,
  onOffersChange,
  onEnquiriesChange,
  onTestRidesChange,
}: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('vehicles');
  const [feedback, setFeedback] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Add / Edit Vehicle state
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [showAddVehicle, setShowAddVehicle] = useState(false);

  const [vBrand, setVBrand] = useState<BrandName>('Honda');
  const [vName, setVName] = useState('');
  const [vCategory, setVCategory] = useState<VehicleCategory>('Bike');
  const [vPrice, setVPrice] = useState('85000');
  const [vEngine, setVEngine] = useState('124 cc');
  const [vPower, setVPower] = useState('10.8 PS');
  const [vMileage, setVMileage] = useState('58 kmpl');
  const [vTagline, setVTagline] = useState('');
  const [vPhotoUrl, setVPhotoUrl] = useState(STUDIO_IMAGE_GALLERY[1].url);
  const [vPriceVerified, setVPriceVerified] = useState(true);
  const [vPopular, setVPopular] = useState(true);
  const [savingVehicle, setSavingVehicle] = useState(false);

  // Add Offer state
  const [oTitle, setOTitle] = useState('');
  const [oBrand, setOBrand] = useState<BrandName | 'All Brands'>('All Brands');
  const [oType, setOType] = useState<OfferType>('Festive');
  const [oBadge, setOBadge] = useState('');
  const [oDesc, setODesc] = useState('');
  const [oValidUntil, setOValidUntil] = useState('31 Dec 2026');
  const [oVerified, setOVerified] = useState(true);
  const [savingOffer, setSavingOffer] = useState(false);

  const openCreateVehicle = () => {
    setEditingVehicle(null);
    setVBrand('Honda');
    setVName('');
    setVCategory('Bike');
    setVPrice('85000');
    setVEngine('124 cc');
    setVPower('10.8 PS');
    setVMileage('58 kmpl');
    setVTagline('');
    setVPhotoUrl(STUDIO_IMAGE_GALLERY[1].url);
    setVPriceVerified(true);
    setVPopular(true);
    setShowAddVehicle(true);
    setErrorMsg('');
  };

  const openEditVehicle = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setVBrand(vehicle.brand);
    setVName(vehicle.name);
    setVCategory(vehicle.category);
    setVPrice(String(vehicle.exShowroomPrice));
    setVEngine(vehicle.specs.engineCc);
    setVPower(vehicle.specs.maxPower);
    setVMileage(vehicle.specs.mileage);
    setVTagline(vehicle.tagline);
    setVPhotoUrl(vehicle.photos[0] || '');
    setVPriceVerified(vehicle.priceVerified);
    setVPopular(vehicle.popular);
    setShowAddVehicle(true);
    setErrorMsg('');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Image file must be under 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setVPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFeedback('');

    const parsedPrice = Number(vPrice);
    if (!vName.trim() || !Number.isFinite(parsedPrice) || parsedPrice < 20000) {
      setErrorMsg('Please enter a valid model name and ex-showroom price (₹20,000+).');
      return;
    }

    setSavingVehicle(true);
    try {
      const payload = {
        brand: vBrand,
        name: vName.trim(),
        category: vCategory,
        exShowroomPrice: Math.round(parsedPrice),
        priceVerified: vPriceVerified,
        popular: vPopular,
        tagline:
          vTagline.trim() ||
          `${vBrand} ${vName.trim()} — Authorized showroom delivery with instant finance.`,
        photos: vPhotoUrl.trim() ? [vPhotoUrl.trim()] : [],
        silhouette: vCategory === 'Scooter' ? 'scooter' : 'commuter',
        specs: {
          engineCc: vEngine.trim() || '110 cc',
          maxPower: vPower.trim() || '8.0 PS',
          mileage: vMileage.trim() || '55 kmpl',
          transmission: vCategory === 'Scooter' ? 'CVT Automatic' : '5-Speed Manual',
          fuelCapacity: vCategory === 'Scooter' ? '5.3 L' : '10.5 L',
          kerbWeight: vCategory === 'Scooter' ? '106 kg' : '114 kg',
        },
      };

      if (editingVehicle) {
        const res = await fetch(`/api/vehicles/${editingVehicle.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to update vehicle.');
        const updated = (await res.json()) as Vehicle;
        onVehiclesChange(vehicles.map((item) => (item.id === updated.id ? updated : item)));
        setFeedback(`Updated ${updated.brand} ${updated.name} (${formatINR(updated.exShowroomPrice)}).`);
      } else {
        const res = await fetch('/api/vehicles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to add vehicle.');
        const created = (await res.json()) as Vehicle;
        onVehiclesChange([created, ...vehicles]);
        setFeedback(`Added ${created.brand} ${created.name} to the showroom catalog.`);
      }
      setShowAddVehicle(false);
      setEditingVehicle(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save vehicle.');
    } finally {
      setSavingVehicle(false);
    }
  };

  const handleDeleteVehicle = async (vehicle: Vehicle) => {
    setErrorMsg('');
    setFeedback('');
    try {
      const res = await fetch(`/api/vehicles/${vehicle.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete vehicle.');
      onVehiclesChange(vehicles.filter((v) => v.id !== vehicle.id));
      setFeedback(`Removed ${vehicle.brand} ${vehicle.name} from catalog.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleAddOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFeedback('');
    if (!oTitle.trim() || !oBadge.trim() || !oDesc.trim()) {
      setErrorMsg('Please fill in offer title, discount highlight, and description.');
      return;
    }

    setSavingOffer(true);
    try {
      const res = await fetch('/api/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: oTitle.trim(),
          brand: oBrand,
          offerType: oType,
          discountBadge: oBadge.trim(),
          description: oDesc.trim(),
          validUntil: oValidUntil.trim() || '31 Dec 2026',
          verifiedByShowroom: oVerified,
          active: true,
        }),
      });
      if (!res.ok) throw new Error('Failed to publish offer.');
      const created = (await res.json()) as ShowroomOffer;
      onOffersChange([created, ...offers]);
      setOTitle('');
      setOBadge('');
      setODesc('');
      setFeedback(`Published offer "${created.title}".`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add offer.');
    } finally {
      setSavingOffer(false);
    }
  };

  const handleToggleOffer = async (offer: ShowroomOffer) => {
    try {
      const res = await fetch(`/api/offers/${offer.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !offer.active }),
      });
      if (!res.ok) throw new Error('Failed to update offer.');
      const updated = (await res.json()) as ShowroomOffer;
      onOffersChange(offers.map((o) => (o.id === updated.id ? updated : o)));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDeleteOffer = async (offerId: string) => {
    try {
      const res = await fetch(`/api/offers/${offerId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to remove offer.');
      onOffersChange(offers.filter((o) => o.id !== offerId));
      setFeedback('Offer removed from showroom listings.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleUpdateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    try {
      const res = await fetch(`/api/enquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update enquiry status.');
      const updated = (await res.json()) as CustomerEnquiry;
      onEnquiriesChange(enquiries.map((e) => (e.id === updated.id ? updated : e)));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleUpdateTestRideStatus = async (id: string, status: TestRideStatus) => {
    try {
      const res = await fetch(`/api/test-rides/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update test ride status.');
      const updated = (await res.json()) as TestRideRequest;
      onTestRidesChange(testRides.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const activeOffersCount = offers.filter((o) => o.active).length;
  const openEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;
  const pendingRidesCount = testRides.filter((t) => t.status === 'Pending').length;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2621] pb-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#DFCEB4]">
            Showroom Owner Backend Console
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#EFE4D2]">
            Shree Shyam Motors Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#A89B87]">
            Manage bikes &amp; scooters, update photos and verified prices, publish offers, and
            track customer enquiries &amp; test rides.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveTab('vehicles');
            openCreateVehicle();
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-[#DFCEB4] px-4 py-2.5 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add New Bike / Scooter
        </button>
      </div>

      {/* 4 KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#2C2721] bg-[#151412] p-5">
          <p className="text-xs font-medium text-[#9E907C]">Showroom Vehicles</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#EFE4D2] tabular-nums">
            {vehicles.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#2C2721] bg-[#151412] p-5">
          <p className="text-xs font-medium text-[#9E907C]">Active Verified Offers</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#EFE4D2] tabular-nums">
            {activeOffersCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#2C2721] bg-[#151412] p-5">
          <p className="text-xs font-medium text-[#9E907C]">New Customer Enquiries</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#DFCEB4] tabular-nums">
            {openEnquiriesCount}
            <span className="ml-2 text-xs font-normal text-[#9E907C]">
              / {enquiries.length} total
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-[#2C2721] bg-[#151412] p-5">
          <p className="text-xs font-medium text-[#9E907C]">Pending Test Rides</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#DFCEB4] tabular-nums">
            {pendingRidesCount}
            <span className="ml-2 text-xs font-normal text-[#9E907C]">
              / {testRides.length} total
            </span>
          </p>
        </div>
      </div>

      {/* Feedback / Error Banners */}
      {feedback && (
        <div className="rounded-lg border border-[#4D4438] bg-[#1E1C18] px-4 py-3 text-xs font-semibold text-[#DFCEB4]">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg border border-rose-800/60 bg-rose-950/50 px-4 py-3 text-xs font-semibold text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Workspace Tabs */}
      <div
        className="flex flex-wrap gap-1 rounded-lg border border-[#2C2721] bg-[#151412] p-1"
        role="tablist"
        aria-label="Admin sections"
      >
        {[
          { id: 'vehicles' as const, label: `Vehicles (${vehicles.length})`, icon: Bike },
          { id: 'offers' as const, label: `Offers (${offers.length})`, icon: BadgePercent },
          { id: 'enquiries' as const, label: `Enquiries (${enquiries.length})`, icon: MessageSquare },
          {
            id: 'test-rides' as const,
            label: `Test Rides (${testRides.length})`,
            icon: CalendarCheck2,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#DFCEB4] text-[#09090A]'
                  : 'text-[#A89B87] hover:text-[#EFE4D2]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: VEHICLES MANAGEMENT */}
      {activeTab === 'vehicles' && (
        <div className="space-y-6">
          {showAddVehicle && (
            <form
              onSubmit={handleSaveVehicle}
              className="space-y-5 rounded-2xl border border-[#38322A] bg-[#151412] p-6"
            >
              <div className="flex items-center justify-between border-b border-[#2A2621] pb-3">
                <h2 className="font-display text-lg font-bold text-[#EFE4D2]">
                  {editingVehicle
                    ? `Edit ${editingVehicle.brand} ${editingVehicle.name}`
                    : 'Add New Bike or Scooter'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddVehicle(false);
                    setEditingVehicle(null);
                  }}
                  className="text-xs font-semibold text-[#9E907C] hover:text-[#EFE4D2]"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="adm-brand" className="block text-xs font-semibold text-[#DFCEB4]">
                    Brand
                  </label>
                  <select
                    id="adm-brand"
                    value={vBrand}
                    onChange={(e) => setVBrand(e.target.value as BrandName)}
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2]"
                  >
                    <option value="Honda">Honda</option>
                    <option value="TVS">TVS</option>
                    <option value="Hero">Hero</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="adm-name" className="block text-xs font-semibold text-[#DFCEB4]">
                    Model Name
                  </label>
                  <input
                    id="adm-name"
                    type="text"
                    value={vName}
                    onChange={(e) => setVName(e.target.value)}
                    placeholder="e.g. Hornet 2.0 or Xtreme 125R"
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160]"
                  />
                </div>

                <div>
                  <label htmlFor="adm-cat" className="block text-xs font-semibold text-[#DFCEB4]">
                    Category
                  </label>
                  <select
                    id="adm-cat"
                    value={vCategory}
                    onChange={(e) => setVCategory(e.target.value as VehicleCategory)}
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2]"
                  >
                    <option value="Bike">Bike</option>
                    <option value="Scooter">Scooter</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="adm-price" className="block text-xs font-semibold text-[#DFCEB4]">
                    Ex-Showroom Price (₹)
                  </label>
                  <input
                    id="adm-price"
                    type="number"
                    min={20000}
                    step={1}
                    value={vPrice}
                    onChange={(e) => setVPrice(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 font-mono text-sm text-[#EFE4D2]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="adm-cc" className="block text-xs font-semibold text-[#DFCEB4]">
                    Engine CC
                  </label>
                  <input
                    id="adm-cc"
                    type="text"
                    value={vEngine}
                    onChange={(e) => setVEngine(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2]"
                  />
                </div>
                <div>
                  <label htmlFor="adm-power" className="block text-xs font-semibold text-[#DFCEB4]">
                    Max Power
                  </label>
                  <input
                    id="adm-power"
                    type="text"
                    value={vPower}
                    onChange={(e) => setVPower(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2]"
                  />
                </div>
                <div>
                  <label htmlFor="adm-mileage" className="block text-xs font-semibold text-[#DFCEB4]">
                    Mileage
                  </label>
                  <input
                    id="adm-mileage"
                    type="text"
                    value={vMileage}
                    onChange={(e) => setVMileage(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="adm-tagline" className="block text-xs font-semibold text-[#DFCEB4]">
                  Showroom Tagline
                </label>
                <input
                  id="adm-tagline"
                  type="text"
                  value={vTagline}
                  onChange={(e) => setVTagline(e.target.value)}
                  placeholder="Short description shown on vehicle card"
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160]"
                />
              </div>

              {/* Photo Management */}
              <div className="grid grid-cols-1 gap-4 border-t border-[#2A2621] pt-4 lg:grid-cols-2">
                <div>
                  <label htmlFor="adm-photo" className="block text-xs font-semibold text-[#DFCEB4]">
                    Vehicle Photo URL (or select from Showroom Studio / Upload)
                  </label>
                  <input
                    id="adm-photo"
                    type="text"
                    value={vPhotoUrl}
                    onChange={(e) => setVPhotoUrl(e.target.value)}
                    placeholder="/src/assets/images/... or https://..."
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-xs text-[#EFE4D2]"
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-1.5 text-xs font-semibold text-[#DFCEB4] hover:border-[#DFCEB4]">
                      <Upload className="h-3.5 w-3.5" />
                      Upload Photo File
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setVPhotoUrl('')}
                      className="text-xs font-medium text-[#9E907C] hover:text-[#EFE4D2]"
                    >
                      Use Studio Vector Fallback
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#DFCEB4]">Quick Studio Photo Presets</p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {STUDIO_IMAGE_GALLERY.slice(0, 5).map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setVPhotoUrl(preset.url)}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          vPhotoUrl === preset.url
                            ? 'border-[#DFCEB4] bg-[#DFCEB4] text-[#09090A]'
                            : 'border-[#38322A] bg-[#1C1A16] text-[#C8B9A2] hover:border-[#DFCEB4]/60'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#2A2621] pt-4">
                <div className="flex flex-wrap items-center gap-6 text-xs text-[#C8B9A2]">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={vPriceVerified}
                      onChange={(e) => setVPriceVerified(e.target.checked)}
                      className="h-4 w-4 rounded border-[#4D4438] bg-[#1C1A16] accent-[#DFCEB4]"
                    />
                    Ex-Showroom Price Verified
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={vPopular}
                      onChange={(e) => setVPopular(e.target.checked)}
                      className="h-4 w-4 rounded border-[#4D4438] bg-[#1C1A16] accent-[#DFCEB4]"
                    />
                    Feature on Home Popular Section
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={savingVehicle}
                  className="rounded-lg bg-[#DFCEB4] px-5 py-2.5 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5] disabled:opacity-60"
                >
                  {savingVehicle
                    ? 'Saving...'
                    : editingVehicle
                      ? 'Save Vehicle Changes'
                      : 'Publish Vehicle to Showroom'}
                </button>
              </div>
            </form>
          )}

          {/* Inventory Table */}
          <div className="overflow-x-auto rounded-2xl border border-[#2C2721] bg-[#151412]">
            <table className="min-w-full divide-y divide-[#2A2621] text-left text-xs">
              <thead className="bg-[#1C1A16] font-semibold text-[#C8B9A2]">
                <tr>
                  <th className="px-4 py-3">Model</th>
                  <th className="px-4 py-3">Brand / Type</th>
                  <th className="px-4 py-3">Specs</th>
                  <th className="px-4 py-3 text-right">Ex-Showroom Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24201C]">
                {vehicles.map((vehicle) => (
                  <tr key={vehicle.id} className="hover:bg-[#1B1915]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <VehicleVisual
                          vehicle={vehicle}
                          className="h-12 w-16 shrink-0 rounded-md border border-[#2C2721]"
                        />
                        <div>
                          <p className="font-display text-sm font-bold text-[#EFE4D2]">
                            {vehicle.name}
                          </p>
                          <p className="text-[11px] text-[#9E907C]">
                            {vehicle.photos.length > 0 ? 'Photo attached' : 'Studio vector'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#C8B9A2]">
                      <span className="font-semibold text-[#DFCEB4]">{vehicle.brand}</span>
                      <span className="mx-1.5 text-[#6B5F4F]">·</span>
                      <span>{vehicle.category}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#A89B87]">
                      {vehicle.specs.engineCc} · {vehicle.specs.mileage}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm font-bold text-[#EFE4D2] tabular-nums">
                      {formatINR(vehicle.exShowroomPrice)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-semibold ${
                          vehicle.priceVerified ? 'text-[#DFCEB4]' : 'text-amber-400'
                        }`}
                      >
                        {vehicle.priceVerified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditVehicle(vehicle)}
                          aria-label={`Edit ${vehicle.brand} ${vehicle.name}`}
                          className="inline-flex items-center gap-1 rounded-md border border-[#38322A] bg-[#1C1A16] px-2.5 py-1.5 font-semibold text-[#DFCEB4] hover:border-[#DFCEB4]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit / Photo / Price
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteVehicle(vehicle)}
                          aria-label={`Delete ${vehicle.brand} ${vehicle.name}`}
                          className="inline-flex items-center rounded-md border border-[#38322A] p-1.5 text-[#9E907C] hover:border-rose-400/50 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: OFFERS MANAGEMENT */}
      {activeTab === 'offers' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddOffer}
            className="space-y-4 rounded-2xl border border-[#2C2721] bg-[#151412] p-6 lg:col-span-5"
          >
            <h2 className="font-display text-lg font-bold text-[#EFE4D2]">
              Publish New Showroom Offer
            </h2>
            <p className="text-xs text-[#9E907C]">
              Verify terms with showroom finance manager before publishing.
            </p>

            <div>
              <label htmlFor="off-title" className="block text-xs font-semibold text-[#DFCEB4]">
                Offer Title
              </label>
              <input
                id="off-title"
                type="text"
                value={oTitle}
                onChange={(e) => setOTitle(e.target.value)}
                placeholder="e.g. Monsoon Helmet & Cashback Deal"
                className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="off-brand" className="block text-xs font-semibold text-[#DFCEB4]">
                  Brand Scope
                </label>
                <select
                  id="off-brand"
                  value={oBrand}
                  onChange={(e) => setOBrand(e.target.value as BrandName | 'All Brands')}
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2]"
                >
                  <option value="All Brands">All Brands</option>
                  <option value="Honda">Honda</option>
                  <option value="TVS">TVS</option>
                  <option value="Hero">Hero</option>
                </select>
              </div>
              <div>
                <label htmlFor="off-type" className="block text-xs font-semibold text-[#DFCEB4]">
                  Offer Type
                </label>
                <select
                  id="off-type"
                  value={oType}
                  onChange={(e) => setOType(e.target.value as OfferType)}
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2]"
                >
                  <option value="Festive">Festive</option>
                  <option value="Finance">Finance</option>
                  <option value="Exchange">Exchange</option>
                  <option value="Service">Service</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="off-badge" className="block text-xs font-semibold text-[#DFCEB4]">
                  Discount Highlight
                </label>
                <input
                  id="off-badge"
                  type="text"
                  value={oBadge}
                  onChange={(e) => setOBadge(e.target.value)}
                  placeholder="e.g. Save ₹3,500"
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160]"
                />
              </div>
              <div>
                <label htmlFor="off-valid" className="block text-xs font-semibold text-[#DFCEB4]">
                  Valid Until
                </label>
                <input
                  id="off-valid"
                  type="text"
                  value={oValidUntil}
                  onChange={(e) => setOValidUntil(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="off-desc" className="block text-xs font-semibold text-[#DFCEB4]">
                Terms &amp; Description
              </label>
              <textarea
                id="off-desc"
                rows={3}
                value={oDesc}
                onChange={(e) => setODesc(e.target.value)}
                placeholder="Explain exact discount, down payment, or eligibility..."
                className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#C8B9A2]">
              <input
                type="checkbox"
                checked={oVerified}
                onChange={(e) => setOVerified(e.target.checked)}
                className="h-4 w-4 rounded border-[#4D4438] bg-[#1C1A16] accent-[#DFCEB4]"
              />
              Verified by Showroom Manager
            </label>

            <button
              type="submit"
              disabled={savingOffer}
              className="w-full rounded-lg bg-[#DFCEB4] px-4 py-2.5 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5] disabled:opacity-60"
            >
              {savingOffer ? 'Publishing...' : 'Add Offer'}
            </button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            {offers.length === 0 ? (
              <div className="rounded-2xl border border-[#2C2721] bg-[#151412] p-8 text-center text-sm text-[#A89B87]">
                No offers added yet. Use the form on the left to publish a showroom deal.
              </div>
            ) : (
              offers.map((offer) => (
                <div
                  key={offer.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#2C2721] bg-[#151412] p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[#DFCEB4]">
                        {offer.offerType} · {offer.brand}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#9E907C]">Till {offer.validUntil}</span>
                      {offer.verifiedByShowroom && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#DFCEB4]">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Verified
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-[#EFE4D2]">
                      {offer.title}
                    </h3>
                    <p className="font-mono text-xs font-semibold text-[#DFCEB4]">
                      {offer.discountBadge}
                    </p>
                    <p className="mt-1 text-xs text-[#A89B87]">{offer.description}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleOffer(offer)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        offer.active
                          ? 'border-[#DFCEB4]/50 bg-[#24201B] text-[#DFCEB4]'
                          : 'border-[#38322A] bg-[#1A1815] text-[#9E907C]'
                      }`}
                    >
                      {offer.active ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteOffer(offer.id)}
                      aria-label={`Remove offer ${offer.title}`}
                      className="rounded-lg border border-[#38322A] p-2 text-[#9E907C] hover:border-rose-400/50 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOMER ENQUIRIES */}
      {activeTab === 'enquiries' && (
        <div className="overflow-x-auto rounded-2xl border border-[#2C2721] bg-[#151412]">
          {enquiries.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#A89B87]">
              No customer enquiries recorded yet.
            </div>
          ) : (
            <table className="min-w-full divide-y divide-[#2A2621] text-left text-xs">
              <thead className="bg-[#1C1A16] font-semibold text-[#C8B9A2]">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Vehicle &amp; Message</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24201C]">
                {enquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-[#1B1915]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#EFE4D2]">{enq.customerName}</p>
                      <p className="font-mono text-[#C8B9A2]">{enq.phone}</p>
                      {enq.email && <p className="text-[11px] text-[#9E907C]">{enq.email}</p>}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#DFCEB4]">{enq.type}</td>
                    <td className="max-w-md px-4 py-3 text-[#C8B9A2]">
                      {enq.vehicleName && (
                        <p className="font-semibold text-[#EFE4D2]">
                          {enq.vehicleName} {enq.variantName ? `(${enq.variantName})` : ''}
                        </p>
                      )}
                      <p className="mt-0.5 text-[#A89B87]">{enq.message}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#9E907C]">
                      {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Update status for enquiry from ${enq.customerName}`}
                        value={enq.status}
                        onChange={(e) =>
                          handleUpdateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                        }
                        className="rounded-md border border-[#38322A] bg-[#1C1A16] px-2.5 py-1.5 text-xs font-semibold text-[#EFE4D2]"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 4: TEST RIDE REQUESTS */}
      {activeTab === 'test-rides' && (
        <div className="overflow-x-auto rounded-2xl border border-[#2C2721] bg-[#151412]">
          {testRides.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#A89B87]">
              No test ride requests scheduled yet.
            </div>
          ) : (
            <table className="min-w-full divide-y divide-[#2A2621] text-left text-xs">
              <thead className="bg-[#1C1A16] font-semibold text-[#C8B9A2]">
                <tr>
                  <th className="px-4 py-3">Rider</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Preferred Schedule</th>
                  <th className="px-4 py-3">Licence</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24201C]">
                {testRides.map((tr) => (
                  <tr key={tr.id} className="hover:bg-[#1B1915]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#EFE4D2]">{tr.customerName}</p>
                      <p className="font-mono text-[#C8B9A2]">{tr.phone}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#EFE4D2]">
                      {tr.brand} {tr.vehicleName}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono font-semibold text-[#DFCEB4]">{tr.preferredDate}</p>
                      <p className="text-[#9E907C]">{tr.preferredSlot}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={tr.hasLicense ? 'text-[#DFCEB4]' : 'text-amber-400'}>
                        {tr.hasLicense ? 'Valid DL Confirmed' : 'Check DL at Desk'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Update test ride status for ${tr.customerName}`}
                        value={tr.status}
                        onChange={(e) =>
                          handleUpdateTestRideStatus(tr.id, e.target.value as TestRideStatus)
                        }
                        className="rounded-md border border-[#38322A] bg-[#1C1A16] px-2.5 py-1.5 text-xs font-semibold text-[#EFE4D2]"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

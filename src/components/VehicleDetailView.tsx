import { ArrowLeft, CheckCircle2, MessageCircle, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { CustomerEnquiry, ShopInfo, Vehicle } from '../types/showroom';
import {
  buildWhatsAppUrl,
  calculateEMI,
  estimateOnRoadPrice,
  formatINR,
  validateCustomerForm,
} from '../utils/showroomLogic';
import { VehicleVisual } from './VehicleVisual';

interface VehicleDetailViewProps {
  vehicle: Vehicle;
  shopInfo: ShopInfo;
  onBack: () => void;
  onOpenTestRide: (vehicleId: string) => void;
  onEnquirySubmitted: (enquiry: CustomerEnquiry) => void;
}

export function VehicleDetailView({
  vehicle,
  shopInfo,
  onBack,
  onOpenTestRide,
  onEnquirySubmitted,
}: VehicleDetailViewProps) {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);

  // Inline On-Road Price Enquiry state
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedEnquiry, setSubmittedEnquiry] = useState<CustomerEnquiry | null>(null);

  const activeColor = vehicle.colors[selectedColorIdx] || vehicle.colors[0];
  const activeVariant = vehicle.variants[selectedVariantIdx] || vehicle.variants[0];
  const activePrice = activeVariant?.exShowroomPrice ?? vehicle.exShowroomPrice;
  const onRoad = estimateOnRoadPrice(activePrice, vehicle.category);
  const sampleEmi = calculateEMI({
    vehiclePrice: onRoad.estimatedOnRoad,
    downPayment: Math.round(onRoad.estimatedOnRoad * 0.2),
    annualInterestRate: 9.5,
    tenureMonths: 36,
  });

  const handleOnRoadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const check = validateCustomerForm({ customerName, phone, email });
    if (!check.valid) {
      setFormErrors(check.errors);
      return;
    }

    setFormErrors({});
    setSubmitting(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'On-Road Price',
          customerName,
          phone,
          email,
          vehicleId: vehicle.id,
          vehicleName: `${vehicle.brand} ${vehicle.name}`,
          variantName: `${activeVariant?.name || 'Standard'} (${activeColor?.name || 'Default'})`,
          message:
            notes.trim() ||
            `Requesting verified on-road quote for ${vehicle.brand} ${vehicle.name} ${activeVariant?.name || ''} in ${activeColor?.name || ''}.`,
        }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || 'Could not submit on-road enquiry.');
      }
      const created = (await response.json()) as CustomerEnquiry;
      setSubmittedEnquiry(created);
      onEnquirySubmitted(created);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#C8B9A2] hover:text-[#EFE4D2]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Vehicles
      </button>

      {/* Main Split: Sticky Gallery Left + Contiguous Purchase Module Right */}
      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Gallery */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[#2C2721] bg-[#151412]">
            <VehicleVisual
              vehicle={vehicle}
              photoIndex={selectedPhotoIdx}
              selectedColorHex={activeColor?.hex}
              className="aspect-[4/3] w-full"
            />
          </div>

          {/* Photo Thumbnails (when multiple photos exist) */}
          {vehicle.photos.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {vehicle.photos.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setSelectedPhotoIdx(idx)}
                  className={`h-16 w-24 overflow-hidden rounded-lg border transition-colors ${
                    selectedPhotoIdx === idx
                      ? 'border-[#DFCEB4] ring-2 ring-[#DFCEB4]/30'
                      : 'border-[#2C2721]'
                  }`}
                >
                  <img
                    src={url}
                    alt={`${vehicle.name} view ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Technical Specifications */}
          <div className="mt-8 rounded-2xl border border-[#2C2721] bg-[#151412] p-6">
            <h2 className="font-display text-xl font-bold text-[#EFE4D2]">
              Technical Specifications
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {[
                { label: 'Engine Displacement', value: vehicle.specs.engineCc },
                { label: 'Max Power', value: vehicle.specs.maxPower },
                { label: 'Claimed Mileage', value: vehicle.specs.mileage },
                { label: 'Transmission', value: vehicle.specs.transmission },
                { label: 'Fuel Tank', value: vehicle.specs.fuelCapacity },
                { label: 'Kerb Weight', value: vehicle.specs.kerbWeight },
              ].map((spec) => (
                <div key={spec.label} className="border-t border-[#26221D] pt-3">
                  <p className="text-xs text-[#9E907C]">{spec.label}</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#EFE4D2] tabular-nums">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-[#26221D] pt-5">
              <h3 className="text-sm font-semibold text-[#EFE4D2]">Key Showroom Highlights</h3>
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {vehicle.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-[#C8B9A2]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DFCEB4]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Contiguous Purchase & Enquiry Module */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#2C2721] bg-[#151412] p-6">
            <div className="flex items-center gap-2 text-xs text-[#9E907C]">
              <span className="font-semibold text-[#DFCEB4]">{vehicle.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{vehicle.category}</span>
              <span aria-hidden="true">·</span>
              <span>{vehicle.inStock ? 'Available at Showroom' : 'Booking Open'}</span>
            </div>

            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#EFE4D2]">
              {vehicle.brand} {vehicle.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#B5A792]">{vehicle.tagline}</p>

            {/* Verified Price Block */}
            <div className="mt-5 border-y border-[#26221D] py-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#9E907C]">
                  Ex-Showroom Price (Delhi)
                </span>
                {vehicle.priceVerified && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DFCEB4]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified {vehicle.verifiedDate}
                  </span>
                )}
              </div>
              <p className="mt-1 font-mono text-3xl font-bold text-[#EFE4D2] tabular-nums">
                {formatINR(activePrice)}
              </p>
              <p className="mt-1 text-xs text-[#9E907C]">
                Indicative EMI from{' '}
                <span className="font-mono font-semibold text-[#DFCEB4] tabular-nums">
                  {formatINR(sampleEmi.monthlyEmi)}/mo
                </span>{' '}
                (20% down payment, 36 mos)
              </p>
            </div>

            {/* Variants Selector */}
            <div className="mt-5">
              <p className="text-xs font-semibold text-[#DFCEB4]">
                Select Variant ({vehicle.variants.length})
              </p>
              <div className="mt-2 space-y-2">
                {vehicle.variants.map((variant, idx) => {
                  const isSelected = idx === selectedVariantIdx;
                  return (
                    <button
                      key={variant.name}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-[#DFCEB4] bg-[#221F1B]'
                          : 'border-[#2E2923] bg-[#1A1815] hover:border-[#4D4438]'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#EFE4D2]">{variant.name}</p>
                        <p className="text-[11px] text-[#9E907C]">{variant.braking}</p>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#DFCEB4] tabular-nums">
                        {formatINR(variant.exShowroomPrice)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Available Colours */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#DFCEB4]">Available Colours</span>
                <span className="font-medium text-[#C8B9A2]">{activeColor?.name}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {vehicle.colors.map((color, idx) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    aria-label={`Select colour ${color.name}`}
                    aria-pressed={idx === selectedColorIdx}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                      idx === selectedColorIdx
                        ? 'border-[#DFCEB4] bg-[#221F1B] font-semibold text-[#EFE4D2]'
                        : 'border-[#2E2923] bg-[#1A1815] text-[#A89B87] hover:border-[#4D4438]'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-[#594F42]"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span>{color.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Estimated On-Road Breakdown */}
            <div className="mt-5 rounded-xl border border-[#2C2721] bg-[#1C1A16] p-4">
              <p className="text-xs font-semibold text-[#DFCEB4]">
                Estimated On-Road Breakdown
              </p>
              <dl className="mt-2.5 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#9E907C]">Ex-Showroom</dt>
                  <dd className="font-mono font-medium text-[#EFE4D2] tabular-nums">
                    {formatINR(onRoad.exShowroom)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#9E907C]">RTO &amp; Registration (Est.)</dt>
                  <dd className="font-mono font-medium text-[#EFE4D2] tabular-nums">
                    {formatINR(onRoad.rtoAndRegistration)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#9E907C]">5-Yr Insurance (Est.)</dt>
                  <dd className="font-mono font-medium text-[#EFE4D2] tabular-nums">
                    {formatINR(onRoad.insuranceFiveYear)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#9E907C]">HSRP &amp; Standard Handling</dt>
                  <dd className="font-mono font-medium text-[#EFE4D2] tabular-nums">
                    {formatINR(onRoad.handlingAndHsrp)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#2E2923] pt-2 text-sm font-bold text-[#EFE4D2]">
                  <dt>Estimated On-Road</dt>
                  <dd className="font-mono text-[#DFCEB4] tabular-nums">
                    {formatINR(onRoad.estimatedOnRoad)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Primary CTAs */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onOpenTestRide(vehicle.id)}
                className="rounded-lg bg-[#DFCEB4] px-4 py-3 text-center text-xs font-semibold text-[#09090A] transition-colors hover:bg-[#EADBC5] whitespace-nowrap"
              >
                Book a Test Ride
              </button>
              <a
                href={buildWhatsAppUrl(
                  shopInfo.whatsappNumber,
                  `Hi ${shopInfo.name}, I want the exact on-road price and availability for ${vehicle.brand} ${vehicle.name} (${activeVariant?.name}, ${activeColor?.name}).`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#4D4438] bg-[#1C1A16] px-4 py-3 text-xs font-semibold text-[#EFE4D2] transition-colors hover:border-[#DFCEB4] hover:bg-[#25221D] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 text-[#DFCEB4]" />
                Enquire on WhatsApp
              </a>
            </div>
          </div>

          {/* On-Road Price Enquiry Form */}
          <div className="rounded-2xl border border-[#2C2721] bg-[#151412] p-6">
            <h2 className="font-display text-lg font-bold text-[#EFE4D2]">
              Request Exact On-Road Quote
            </h2>
            <p className="mt-1 text-xs text-[#A89B87]">
              Receive showroom-verified on-road pricing with active festive/exchange discounts.
            </p>

            {submittedEnquiry ? (
              <div className="mt-4 rounded-lg border border-[#4D4438] bg-[#1E1C18] p-4 text-xs text-[#DFCEB4]">
                <p className="font-semibold text-[#EFE4D2]">
                  Quote request submitted for {submittedEnquiry.vehicleName} ({submittedEnquiry.variantName}).
                </p>
                <p className="mt-1">
                  Our sales executive will contact {submittedEnquiry.phone} shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedEnquiry(null)}
                  className="mt-3 font-semibold text-[#EFE4D2] underline"
                >
                  Send another enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleOnRoadSubmit} className="mt-4 space-y-3">
                <div>
                  <label htmlFor="or-name" className="block text-xs font-semibold text-[#DFCEB4]">
                    Your Name
                  </label>
                  <input
                    id="or-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name"
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-xs text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                  />
                  {formErrors.customerName && (
                    <p className="mt-1 text-xs text-rose-400">{formErrors.customerName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="or-phone" className="block text-xs font-semibold text-[#DFCEB4]">
                      Mobile Number
                    </label>
                    <input
                      id="or-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit number"
                      className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-xs text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                    />
                    {formErrors.phone && (
                      <p className="mt-1 text-xs text-rose-400">{formErrors.phone}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="or-email" className="block text-xs font-semibold text-[#DFCEB4]">
                      Email (Optional)
                    </label>
                    <input
                      id="or-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-xs text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                    />
                    {formErrors.email && (
                      <p className="mt-1 text-xs text-rose-400">{formErrors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="or-notes" className="block text-xs font-semibold text-[#DFCEB4]">
                    Notes (Exchange / Finance / Delivery City)
                  </label>
                  <textarea
                    id="or-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional: Mention if you want EMI options or old bike exchange..."
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-xs text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                  />
                </div>

                {submitError && <p className="text-xs text-rose-400">{submitError}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg bg-[#DFCEB4] px-4 py-2.5 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5] disabled:opacity-60"
                >
                  {submitting ? 'Sending Request...' : 'Get On-Road Price Quote'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

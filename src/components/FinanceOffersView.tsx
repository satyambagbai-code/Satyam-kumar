import { BadgePercent, Calculator, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { CustomerEnquiry, ShopInfo, ShowroomOffer, Vehicle } from '../types/showroom';
import {
  buildWhatsAppUrl,
  calculateEMI,
  estimateOnRoadPrice,
  formatINR,
  validateCustomerForm,
} from '../utils/showroomLogic';

interface FinanceOffersViewProps {
  vehicles: Vehicle[];
  offers: ShowroomOffer[];
  shopInfo: ShopInfo;
  onEnquirySubmitted: (enquiry: CustomerEnquiry) => void;
}

export function FinanceOffersView({
  vehicles,
  offers,
  shopInfo,
  onEnquirySubmitted,
}: FinanceOffersViewProps) {
  const [selectedVehicleId, setSelectedVehicleId] = useState(vehicles[0]?.id || '');
  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];
  const onRoad = selectedVehicle
    ? estimateOnRoadPrice(selectedVehicle.exShowroomPrice, selectedVehicle.category)
    : null;

  const basePrice = onRoad?.estimatedOnRoad ?? 90000;
  const [downPayment, setDownPayment] = useState(18000);
  const [interestRate, setInterestRate] = useState(9.5);
  const [tenureMonths, setTenureMonths] = useState(24);

  const clampedDownPayment = Math.min(basePrice, Math.max(0, downPayment));
  const emi = calculateEMI({
    vehiclePrice: basePrice,
    downPayment: clampedDownPayment,
    annualInterestRate: interestRate,
    tenureMonths,
  });

  // Finance / Exchange Enquiry Form
  const [enquiryType, setEnquiryType] = useState<'Finance / EMI' | 'Vehicle Exchange'>('Finance / EMI');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [exchangeDetails, setExchangeDetails] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState<CustomerEnquiry | null>(null);

  const activeOffers = offers.filter((o) => o.active);

  const handleVehicleChange = (newId: string) => {
    setSelectedVehicleId(newId);
    const v = vehicles.find((item) => item.id === newId);
    if (v) {
      const est = estimateOnRoadPrice(v.exShowroomPrice, v.category);
      setDownPayment(Math.round(est.estimatedOnRoad * 0.2));
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const check = validateCustomerForm({ customerName, phone, email });
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: enquiryType,
          customerName,
          phone,
          email,
          vehicleId: selectedVehicle?.id,
          vehicleName: selectedVehicle ? `${selectedVehicle.brand} ${selectedVehicle.name}` : undefined,
          message:
            enquiryType === 'Finance / EMI'
              ? `EMI Enquiry: Down payment ${formatINR(clampedDownPayment)}, ${tenureMonths} months @ ${interestRate}% p.a. ${exchangeDetails}`.trim()
              : `Exchange Enquiry: ${exchangeDetails || 'Requesting free valuation for existing two-wheeler.'}`,
        }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || 'Could not submit enquiry.');
      }
      const created = (await response.json()) as CustomerEnquiry;
      setSubmitted(created);
      onEnquirySubmitted(created);
      setCustomerName('');
      setPhone('');
      setEmail('');
      setExchangeDetails('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-[#2A2621] pb-6">
        <p className="text-xs font-semibold tracking-wide text-[#DFCEB4]">
          Showroom Verified Finance &amp; Deals
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#EFE4D2] sm:text-4xl">
          Finance, EMI Plans &amp; Festive Offers
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#A89B87]">
          Every EMI rate, down payment slab, and festive discount published below is verified by
          Shree Shyam Motors before publication. Calculate your monthly installment or request an
          instant finance &amp; exchange quote.
        </p>
      </div>

      {/* EMI Calculator + Finance/Exchange Form */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Interactive EMI Calculator */}
        <section className="rounded-2xl border border-[#2C2721] bg-[#151412] p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center gap-2.5 border-b border-[#2A2621] pb-4">
            <Calculator className="h-5 w-5 text-[#DFCEB4]" />
            <h2 className="font-display text-xl font-bold text-[#EFE4D2]">
              EMI &amp; Down Payment Calculator
            </h2>
          </div>

          <div className="mt-6 space-y-6">
            <div>
              <label htmlFor="emi-vehicle" className="block text-xs font-semibold text-[#DFCEB4]">
                Choose Model (Calculated on Est. On-Road Price)
              </label>
              <select
                id="emi-vehicle"
                value={selectedVehicle?.id || ''}
                onChange={(e) => handleVehicleChange(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2.5 text-sm font-medium text-[#EFE4D2] focus:border-[#DFCEB4] focus:outline-none"
              >
                {vehicles.map((v) => {
                  const est = estimateOnRoadPrice(v.exShowroomPrice, v.category);
                  return (
                    <option key={v.id} value={v.id}>
                      {v.brand} {v.name} — Ex-Showroom {formatINR(v.exShowroomPrice)} (Est. On-Road{' '}
                      {formatINR(est.estimatedOnRoad)})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Down payment slider & input */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="emi-downpayment" className="font-semibold text-[#DFCEB4]">
                  Down Payment ({emi.downPaymentPercent}%)
                </label>
                <span className="font-mono text-sm font-bold text-[#EFE4D2] tabular-nums">
                  {formatINR(clampedDownPayment)}
                </span>
              </div>
              <input
                id="emi-downpayment"
                type="range"
                min={5000}
                max={Math.max(10000, Math.round(basePrice * 0.8))}
                step={1000}
                value={clampedDownPayment}
                onChange={(e) => setDownPayment(Number(e.target.value))}
                className="mt-2 w-full accent-[#DFCEB4]"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-[#9E907C] tabular-nums">
                <span>Min ₹5,000</span>
                <span>Est. On-Road {formatINR(basePrice)}</span>
              </div>
            </div>

            {/* Tenure & Interest Rate */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-[#DFCEB4]">Loan Tenure</p>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {[12, 24, 36, 48].map((months) => (
                    <button
                      key={months}
                      type="button"
                      onClick={() => setTenureMonths(months)}
                      className={`rounded-lg border py-2 font-mono text-xs font-semibold transition-colors ${
                        tenureMonths === months
                          ? 'border-[#DFCEB4] bg-[#DFCEB4] text-[#09090A]'
                          : 'border-[#38322A] bg-[#1C1A16] text-[#C8B9A2] hover:border-[#DFCEB4]/60'
                      }`}
                    >
                      {months}m
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="emi-rate" className="font-semibold text-[#DFCEB4]">
                    Interest Rate (% p.a.)
                  </label>
                  <span className="font-mono font-bold text-[#EFE4D2] tabular-nums">
                    {interestRate.toFixed(2)}%
                  </span>
                </div>
                <input
                  id="emi-rate"
                  type="range"
                  min={8.5}
                  max={14.5}
                  step={0.25}
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="mt-3 w-full accent-[#DFCEB4]"
                />
              </div>
            </div>

            {/* EMI Output Summary */}
            <div className="rounded-xl border border-[#2F2A23] bg-[#1C1A16] p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#2E2923] pb-4">
                <div>
                  <p className="text-xs font-medium text-[#9E907C]">Estimated Monthly EMI</p>
                  <p
                    data-testid="calculated-monthly-emi"
                    className="mt-1 font-mono text-3xl font-bold text-[#DFCEB4] tabular-nums"
                  >
                    {formatINR(emi.monthlyEmi)}
                    <span className="text-sm font-normal text-[#A89B87]"> / month</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#9E907C]">Tenure</p>
                  <p className="font-mono text-sm font-bold text-[#EFE4D2] tabular-nums">
                    {tenureMonths} Months
                  </p>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-3 gap-4 text-xs">
                <div>
                  <dt className="text-[#9E907C]">Loan Amount</dt>
                  <dd className="mt-1 font-mono text-sm font-bold text-[#EFE4D2] tabular-nums">
                    {formatINR(emi.loanAmount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#9E907C]">Total Interest</dt>
                  <dd className="mt-1 font-mono text-sm font-bold text-[#EFE4D2] tabular-nums">
                    {formatINR(emi.totalInterest)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#9E907C]">Total Payable</dt>
                  <dd className="mt-1 font-mono text-sm font-bold text-[#EFE4D2] tabular-nums">
                    {formatINR(emi.totalPayable)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Finance Availability & Docs */}
            <div className="grid grid-cols-1 gap-3 border-t border-[#2A2621] pt-4 text-xs text-[#C8B9A2] sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#DFCEB4]" />
                <span>Partner banks: HDFC, ICICI, Bajaj Finserv, TVS Credit, Hero FinCorp</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#DFCEB4]" />
                <span>Documents: Aadhaar, PAN Card, 2 photos &amp; last 3-month bank statement</span>
              </div>
            </div>
          </div>
        </section>

        {/* Right: EMI & Exchange Enquiry Form */}
        <section className="rounded-2xl border border-[#2C2721] bg-[#151412] p-6 sm:p-8 lg:col-span-5">
          <h2 className="font-display text-xl font-bold text-[#EFE4D2]">
            Finance &amp; Exchange Desk
          </h2>
          <p className="mt-1 text-xs text-[#A89B87]">
            Check instant loan eligibility or request a free same-day valuation for your old bike
            or scooter.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg border border-[#2E2923] bg-[#0F0E0C] p-1">
            {(['Finance / EMI', 'Vehicle Exchange'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setEnquiryType(tab)}
                className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                  enquiryType === tab
                    ? 'bg-[#DFCEB4] text-[#09090A]'
                    : 'text-[#A89B87] hover:text-[#EFE4D2]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {submitted ? (
            <div className="mt-6 rounded-lg border border-[#4D4438] bg-[#1C1A16] p-5 text-xs text-[#DFCEB4]">
              <p className="font-semibold text-[#EFE4D2]">
                {submitted.type} enquiry logged for {submitted.customerName}.
              </p>
              <p className="mt-1">
                Our finance desk will call {submitted.phone} with verified bank schemes.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(null)}
                className="mt-3 font-semibold text-[#EFE4D2] underline"
              >
                Submit another request
              </button>
            </div>
          ) : (
            <form onSubmit={handleEnquirySubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="fin-name" className="block text-xs font-semibold text-[#DFCEB4]">
                  Full Name
                </label>
                <input
                  id="fin-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs text-rose-400">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="fin-phone" className="block text-xs font-semibold text-[#DFCEB4]">
                  Mobile Number
                </label>
                <input
                  id="fin-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                />
                {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="fin-email" className="block text-xs font-semibold text-[#DFCEB4]">
                  Email (Optional)
                </label>
                <input
                  id="fin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="fin-notes" className="block text-xs font-semibold text-[#DFCEB4]">
                  {enquiryType === 'Finance / EMI'
                    ? 'Employment Type & Preferred Down Payment'
                    : 'Existing Vehicle Model, Year & Registration'}
                </label>
                <textarea
                  id="fin-notes"
                  rows={3}
                  value={exchangeDetails}
                  onChange={(e) => setExchangeDetails(e.target.value)}
                  placeholder={
                    enquiryType === 'Finance / EMI'
                      ? 'e.g. Salaried, looking for 24-month zero-processing EMI...'
                      : 'e.g. 2019 Honda Activa 5G, 28,000 km, DL registration...'
                  }
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                />
              </div>

              {submitError && <p className="text-xs text-rose-400">{submitError}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#DFCEB4] px-4 py-2.5 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5] disabled:opacity-60"
              >
                {submitting
                  ? 'Submitting...'
                  : enquiryType === 'Finance / EMI'
                    ? 'Request EMI Eligibility Check'
                    : 'Request Exchange Valuation'}
              </button>
            </form>
          )}
        </section>
      </div>

      {/* Verified Showroom Offers */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2A2621] pb-4">
          <div className="flex items-center gap-2.5">
            <BadgePercent className="h-5 w-5 text-[#DFCEB4]" />
            <h2 className="font-display text-2xl font-bold text-[#EFE4D2]">
              Current Showroom &amp; Festive Offers ({activeOffers.length})
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DFCEB4]">
            <ShieldCheck className="h-4 w-4" />
            All terms verified with showroom finance manager
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {activeOffers.map((offer) => (
            <div
              key={offer.id}
              className="flex flex-col justify-between rounded-2xl border border-[#2C2721] bg-[#151412] p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-[#DFCEB4]">
                    {offer.offerType} · {offer.brand}
                  </span>
                  <span className="font-mono text-[#9E907C]">Valid until {offer.validUntil}</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-[#EFE4D2]">
                  {offer.title}
                </h3>
                <p className="mt-1 font-mono text-sm font-bold text-[#DFCEB4]">
                  {offer.discountBadge}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#B5A792]">{offer.description}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#26221D] pt-4">
                <span className="text-xs font-medium text-[#9E907C]">
                  {offer.verifiedByShowroom
                    ? 'Showroom Verified Offer'
                    : 'Unverified Draft'}
                </span>
                <a
                  href={buildWhatsAppUrl(
                    shopInfo.whatsappNumber,
                    `Hello ${shopInfo.name}, I would like to claim the "${offer.title}" (${offer.discountBadge}) offer.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-[#DFCEB4] px-3.5 py-2 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5] whitespace-nowrap"
                >
                  Claim on WhatsApp
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

import {
  CalendarCheck2,
  Cog,
  Headphones,
  MessageCircle,
  Phone,
  RefreshCw,
  Shield,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import type { CustomerEnquiry, EnquiryType, ShopInfo, TestRideRequest, Vehicle } from '../types/showroom';
import { buildWhatsAppUrl, validateCustomerForm } from '../utils/showroomLogic';

interface ServicesViewProps {
  vehicles: Vehicle[];
  shopInfo: ShopInfo;
  onTestRideBooked: (created: TestRideRequest) => void;
  onEnquirySubmitted: (created: CustomerEnquiry) => void;
}

type ServiceTab =
  | 'Test Ride Booking'
  | 'Service Appointment'
  | 'Insurance Enquiry'
  | 'Vehicle Exchange'
  | 'Spare Parts Enquiry'
  | 'Customer Support';

const SERVICE_CARDS: {
  id: ServiceTab;
  title: string;
  summary: string;
  icon: typeof CalendarCheck2;
}[] = [
  {
    id: 'Test Ride Booking',
    title: 'Test Ride Booking',
    summary: 'Experience any Honda, TVS, or Hero bike or scooter on road with our showroom escort.',
    icon: CalendarCheck2,
  },
  {
    id: 'Service Appointment',
    title: 'Service Appointment',
    summary: 'Periodic maintenance, engine oil service, brake inspection, and express 90-min check.',
    icon: Wrench,
  },
  {
    id: 'Insurance Enquiry',
    title: 'Insurance Enquiry',
    summary: 'Zero-depreciation cashless renewal and instant policy transfer for all two-wheelers.',
    icon: Shield,
  },
  {
    id: 'Vehicle Exchange',
    title: 'Vehicle Exchange',
    summary: 'Free 20-minute inspection and instant spot bonus toward any new scooter or bike.',
    icon: RefreshCw,
  },
  {
    id: 'Spare Parts Enquiry',
    title: 'Spare Parts Enquiry',
    summary: '100% genuine OEM spares, tyres, batteries, and showroom-fitted accessories.',
    icon: Cog,
  },
  {
    id: 'Customer Support',
    title: 'Customer Support',
    summary: 'RC status, HSRP number plate fitting, warranty claims, and dedicated assistance.',
    icon: Headphones,
  },
];

const SERVICE_TO_ENQUIRY_TYPE: Record<Exclude<ServiceTab, 'Test Ride Booking'>, EnquiryType> = {
  'Service Appointment': 'Service Appointment',
  'Insurance Enquiry': 'Insurance',
  'Vehicle Exchange': 'Vehicle Exchange',
  'Spare Parts Enquiry': 'Spare Parts',
  'Customer Support': 'General Contact',
};

export function ServicesView({
  vehicles,
  shopInfo,
  onTestRideBooked,
  onEnquirySubmitted,
}: ServicesViewProps) {
  const [activeTab, setActiveTab] = useState<ServiceTab>('Test Ride Booking');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id || '');
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split('T')[0];
  });
  const [preferredSlot, setPreferredSlot] = useState('11:00 AM – 1:00 PM');
  const [details, setDetails] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmationMsg, setConfirmationMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setConfirmationMsg('');

    const check = validateCustomerForm({ customerName, phone, email });
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const selectedVehicle = vehicles.find((v) => v.id === vehicleId);
      if (activeTab === 'Test Ride Booking') {
        const res = await fetch('/api/test-rides', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerName,
            phone,
            vehicleId: selectedVehicle?.id || vehicleId,
            vehicleName: selectedVehicle?.name || 'Showroom Vehicle',
            brand: selectedVehicle?.brand || 'Honda',
            preferredDate,
            preferredSlot,
            hasLicense: true,
          }),
        });
        if (!res.ok) throw new Error('Could not schedule test ride.');
        const created = (await res.json()) as TestRideRequest;
        onTestRideBooked(created);
        setConfirmationMsg(
          `Test ride booked for ${created.brand} ${created.vehicleName} on ${created.preferredDate} (${created.preferredSlot}).`,
        );
      } else {
        const mappedType = SERVICE_TO_ENQUIRY_TYPE[activeTab];
        const res = await fetch('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: mappedType,
            customerName,
            phone,
            email,
            vehicleId: selectedVehicle?.id,
            vehicleName: selectedVehicle ? `${selectedVehicle.brand} ${selectedVehicle.name}` : undefined,
            preferredDate,
            message: details.trim() || `${activeTab} request submitted via Customer Services desk.`,
          }),
        });
        if (!res.ok) throw new Error('Could not submit service request.');
        const created = (await res.json()) as CustomerEnquiry;
        onEnquirySubmitted(created);
        setConfirmationMsg(
          `Your ${activeTab} request (#${created.id.slice(-5)}) has been received. Our team will reach out on ${created.phone}.`,
        );
      }
      setCustomerName('');
      setPhone('');
      setEmail('');
      setDetails('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#2A2621] pb-6">
        <p className="text-xs font-semibold tracking-wide text-[#DFCEB4]">
          After-Sales &amp; Ownership Care
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#EFE4D2] sm:text-4xl">
          Customer Services &amp; Workshop Desk
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#A89B87]">
          Select a service below to book a test ride, schedule maintenance, renew cashless
          insurance, request genuine spare parts, or evaluate your old two-wheeler.
        </p>
      </div>

      {/* 6 Service Selector Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICE_CARDS.map((card) => {
          const Icon = card.icon;
          const active = activeTab === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                setActiveTab(card.id);
                setConfirmationMsg('');
                setErrors({});
              }}
              className={`flex flex-col items-start rounded-2xl border p-5 text-left transition-colors ${
                active
                  ? 'border-[#DFCEB4] bg-[#211E1A] ring-1 ring-[#DFCEB4]/40'
                  : 'border-[#2C2721] bg-[#151412] hover:border-[#4D4438]'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'text-[#DFCEB4]' : 'text-[#A89B87]'}`} />
              <h2 className="mt-3 font-display text-lg font-bold text-[#EFE4D2]">{card.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#A89B87]">{card.summary}</p>
            </button>
          );
        })}
      </div>

      {/* Active Service Request Form */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#2C2721] bg-[#151412] p-6 sm:p-8 lg:col-span-8">
          <h2 className="font-display text-2xl font-bold text-[#EFE4D2]">{activeTab}</h2>
          <p className="mt-1 text-xs text-[#A89B87]">
            Submit your request below and our workshop/sales desk will confirm promptly.
          </p>

          {confirmationMsg && (
            <div className="mt-5 rounded-lg border border-[#4D4438] bg-[#1E1C18] p-4 text-sm font-medium text-[#DFCEB4]">
              {confirmationMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="srv-name" className="block text-xs font-semibold text-[#DFCEB4]">
                  Full Name
                </label>
                <input
                  id="srv-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs text-rose-400">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="srv-phone" className="block text-xs font-semibold text-[#DFCEB4]">
                  Mobile Number
                </label>
                <input
                  id="srv-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                />
                {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="srv-vehicle" className="block text-xs font-semibold text-[#DFCEB4]">
                  {activeTab === 'Test Ride Booking'
                    ? 'Vehicle to Test Ride'
                    : 'Relevant Brand / Model'}
                </label>
                <select
                  id="srv-vehicle"
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] focus:border-[#DFCEB4] focus:outline-none"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.brand} {v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="srv-date" className="block text-xs font-semibold text-[#DFCEB4]">
                  Preferred Date
                </label>
                <input
                  id="srv-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] focus:border-[#DFCEB4] focus:outline-none"
                />
              </div>
            </div>

            {activeTab === 'Test Ride Booking' ? (
              <div>
                <label htmlFor="srv-slot" className="block text-xs font-semibold text-[#DFCEB4]">
                  Preferred Time Slot
                </label>
                <select
                  id="srv-slot"
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] focus:border-[#DFCEB4] focus:outline-none"
                >
                  <option value="10:00 AM – 11:30 AM">10:00 AM – 11:30 AM</option>
                  <option value="11:00 AM – 1:00 PM">11:00 AM – 1:00 PM</option>
                  <option value="2:00 PM – 4:00 PM">2:00 PM – 4:00 PM</option>
                  <option value="4:00 PM – 6:00 PM">4:00 PM – 6:00 PM</option>
                </select>
              </div>
            ) : (
              <>
                <div>
                  <label htmlFor="srv-email" className="block text-xs font-semibold text-[#DFCEB4]">
                    Email (Optional)
                  </label>
                  <input
                    id="srv-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="srv-details" className="block text-xs font-semibold text-[#DFCEB4]">
                    Request Details (Registration No., Part Name, Policy Expiry, etc.)
                  </label>
                  <textarea
                    id="srv-details"
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Provide vehicle registration number, odometer reading, spare part name, or support query..."
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                  />
                </div>
              </>
            )}

            {submitError && <p className="text-xs font-medium text-rose-400">{submitError}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#DFCEB4] px-6 py-2.5 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5] disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : `Submit ${activeTab}`}
            </button>
          </form>
        </div>

        {/* Direct Support Desk */}
        <aside className="space-y-4 rounded-2xl border border-[#2C2721] bg-[#151412] p-6 lg:col-span-4">
          <h3 className="font-display text-lg font-bold text-[#EFE4D2]">Direct Helpline</h3>
          <p className="text-xs leading-relaxed text-[#A89B87]">
            Need urgent breakdown assistance, insurance renewal quotes, or spare part stock check?
            Reach our service bay directly.
          </p>

          <div className="space-y-3 border-t border-[#26221D] pt-4">
            <a
              href={`tel:${shopInfo.phone.replace(/\s+/g, '')}`}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#38322A] bg-[#1C1A16] px-4 py-2.5 text-xs font-semibold text-[#EFE4D2] hover:border-[#DFCEB4]"
            >
              <Phone className="h-4 w-4 text-[#DFCEB4]" />
              Call {shopInfo.phone}
            </a>

            <a
              href={buildWhatsAppUrl(
                shopInfo.whatsappNumber,
                `Hello ${shopInfo.name} Service Desk, I need help with ${activeTab}.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#DFCEB4] px-4 py-2.5 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Service Desk
            </a>
          </div>

          <div className="border-t border-[#26221D] pt-4 text-xs text-[#A89B87]">
            <p className="font-semibold text-[#EFE4D2]">Workshop Hours</p>
            <p className="mt-1">{shopInfo.openingHoursWeekday}</p>
            <p>{shopInfo.openingHoursSunday}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

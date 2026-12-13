import { CalendarCheck2, X } from 'lucide-react';
import { useState } from 'react';
import type { ShopInfo, TestRideRequest, Vehicle } from '../types/showroom';
import { buildWhatsAppUrl, validateCustomerForm } from '../utils/showroomLogic';

interface TestRideModalProps {
  open: boolean;
  initialVehicleId?: string;
  vehicles: Vehicle[];
  shopInfo: ShopInfo;
  onClose: () => void;
  onBooked: (created: TestRideRequest) => void;
}

export function TestRideModal({
  open,
  initialVehicleId,
  vehicles,
  shopInfo,
  onClose,
  onBooked,
}: TestRideModalProps) {
  const defaultVehicleId = initialVehicleId || vehicles[0]?.id || '';
  const [vehicleId, setVehicleId] = useState(defaultVehicleId);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split('T')[0];
  });
  const [preferredSlot, setPreferredSlot] = useState('11:00 AM – 1:00 PM');
  const [hasLicense, setHasLicense] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmed, setConfirmed] = useState<TestRideRequest | null>(null);

  if (!open) return null;

  const activeVehicleId = vehicles.some((v) => v.id === vehicleId)
    ? vehicleId
    : initialVehicleId || vehicles[0]?.id || '';
  const selectedVehicle = vehicles.find((v) => v.id === activeVehicleId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const check = validateCustomerForm({ customerName, phone });
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    if (!selectedVehicle) {
      setSubmitError('Please select a vehicle.');
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await fetch('/api/test-rides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          vehicleId: selectedVehicle.id,
          vehicleName: selectedVehicle.name,
          brand: selectedVehicle.brand,
          preferredDate,
          preferredSlot,
          hasLicense,
        }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || 'Could not schedule test ride.');
      }
      const created = (await response.json()) as TestRideRequest;
      setConfirmed(created);
      onBooked(created);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="test-ride-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#38322A] bg-[#151412] p-6 text-[#EFE4D2] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#2A2621] pb-4">
          <div>
            <h2 id="test-ride-modal-title" className="font-display text-xl font-bold text-[#EFE4D2]">
              Book a Showroom Test Ride
            </h2>
            <p className="mt-1 text-xs text-[#9E907C]">
              {shopInfo.name} · {shopInfo.address}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close test ride dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#9E907C] hover:bg-[#1E1C18] hover:text-[#EFE4D2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmed ? (
          <div className="py-6">
            <div className="flex items-center gap-3 text-[#DFCEB4]">
              <CalendarCheck2 className="h-6 w-6 shrink-0" />
              <h3 className="font-display text-lg font-semibold text-[#EFE4D2]">
                Test Ride Requested
              </h3>
            </div>
            <p className="mt-2 text-sm text-[#C8B9A2]">
              Your test ride for <strong>{confirmed.brand} {confirmed.vehicleName}</strong> on{' '}
              <span className="font-mono text-[#EFE4D2]">{confirmed.preferredDate}</span> ({confirmed.preferredSlot}) has been logged. Our showroom coordinator will call {confirmed.phone} to confirm.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={buildWhatsAppUrl(
                  shopInfo.whatsappNumber,
                  `Hi ${shopInfo.name}, I just booked a test ride for ${confirmed.brand} ${confirmed.vehicleName} on ${confirmed.preferredDate} (${confirmed.preferredSlot}). Name: ${confirmed.customerName}`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-[#DFCEB4] px-4 py-2 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5]"
              >
                Confirm via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  setConfirmed(null);
                  onClose();
                }}
                className="rounded-lg border border-[#38322A] px-4 py-2 text-xs font-semibold text-[#DFCEB4] hover:border-[#DFCEB4]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="tr-vehicle" className="block text-xs font-semibold text-[#DFCEB4]">
                Select Two-Wheeler
              </label>
              <select
                id="tr-vehicle"
                value={activeVehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] focus:border-[#DFCEB4] focus:outline-none"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.brand} {v.name} ({v.category})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="tr-name" className="block text-xs font-semibold text-[#DFCEB4]">
                  Full Name
                </label>
                <input
                  id="tr-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Rohit Sharma"
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs text-rose-400">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="tr-phone" className="block text-xs font-semibold text-[#DFCEB4]">
                  Mobile Number
                </label>
                <input
                  id="tr-phone"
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
                <label htmlFor="tr-date" className="block text-xs font-semibold text-[#DFCEB4]">
                  Preferred Date
                </label>
                <input
                  id="tr-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] focus:border-[#DFCEB4] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="tr-slot" className="block text-xs font-semibold text-[#DFCEB4]">
                  Time Slot
                </label>
                <select
                  id="tr-slot"
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] focus:border-[#DFCEB4] focus:outline-none"
                >
                  <option value="10:00 AM – 11:30 AM">10:00 AM – 11:30 AM</option>
                  <option value="11:00 AM – 1:00 PM">11:00 AM – 1:00 PM</option>
                  <option value="2:00 PM – 4:00 PM">2:00 PM – 4:00 PM</option>
                  <option value="4:00 PM – 6:00 PM">4:00 PM – 6:00 PM</option>
                  <option value="6:00 PM – 7:30 PM">6:00 PM – 7:30 PM</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-[#C8B9A2]">
              <input
                type="checkbox"
                checked={hasLicense}
                onChange={(e) => setHasLicense(e.target.checked)}
                className="h-4 w-4 rounded border-[#4D4438] bg-[#1C1A16] accent-[#DFCEB4]"
              />
              I hold a valid two-wheeler driving licence for the test ride.
            </label>

            {submitError && <p className="text-xs font-medium text-rose-400">{submitError}</p>}

            <div className="flex items-center justify-end gap-3 border-t border-[#2A2621] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#38322A] px-4 py-2 text-xs font-semibold text-[#C8B9A2] hover:border-[#DFCEB4] hover:text-[#EFE4D2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#DFCEB4] px-5 py-2 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5] disabled:opacity-60"
              >
                {submitting ? 'Scheduling...' : 'Confirm Test Ride'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

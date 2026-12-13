import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useState } from 'react';
import type { CustomerEnquiry, ShopInfo } from '../types/showroom';
import { buildWhatsAppUrl, validateCustomerForm } from '../utils/showroomLogic';

interface ContactViewProps {
  shopInfo: ShopInfo;
  onEnquirySubmitted: (enquiry: CustomerEnquiry) => void;
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

function ShowroomLocationMarker({ shopInfo }: { shopInfo: ShopInfo }) {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={shopInfo.coordinates}
        onClick={() => setInfoOpen((prev) => !prev)}
        title={shopInfo.name}
      >
        <Pin background="#09090A" borderColor="#DFCEB4" glyphColor="#DFCEB4" />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-zinc-900">
            <p className="font-display text-sm font-bold">{shopInfo.name}</p>
            <p className="mt-1 text-xs text-zinc-600">
              {shopInfo.address}, {shopInfo.cityPin}
            </p>
            <p className="mt-1 text-xs font-semibold text-zinc-800">{shopInfo.phone}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function ContactView({ shopInfo, onEnquirySubmitted }: ContactViewProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState<CustomerEnquiry | null>(null);

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${shopInfo.coordinates.lat},${shopInfo.coordinates.lng}`;

  const handleSubmit = async (e: React.FormEvent) => {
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
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'General Contact',
          customerName,
          phone,
          email,
          message: message.trim() || 'General showroom contact request.',
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || 'Could not send message.');
      }
      const created = (await res.json()) as CustomerEnquiry;
      setSubmitted(created);
      onEnquirySubmitted(created);
      setCustomerName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#2A2621] pb-6">
        <p className="text-xs font-semibold tracking-wide text-[#DFCEB4]">
          Visit or Reach Us
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#EFE4D2] sm:text-4xl">
          Showroom Location &amp; Contact
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#A89B87]">
          Drop by our Inderpuri, New Delhi showroom for a test ride, call our sales desk, or message
          us on WhatsApp.
        </p>
      </div>

      {/* Contact Details + Interactive Google Map */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Info Cards + Contact Form */}
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-4 rounded-2xl border border-[#2C2721] bg-[#151412] p-6">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#DFCEB4]" />
              <div>
                <h2 className="text-xs font-semibold text-[#9E907C]">Showroom Address</h2>
                <p className="mt-1 text-sm font-semibold text-[#EFE4D2]">{shopInfo.name}</p>
                <p className="text-sm text-[#C8B9A2]">
                  {shopInfo.address}, {shopInfo.cityPin}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-[#26221D] pt-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#DFCEB4]" />
              <div>
                <h2 className="text-xs font-semibold text-[#9E907C]">Opening Hours</h2>
                <p className="mt-1 text-sm text-[#C8B9A2]">{shopInfo.openingHoursWeekday}</p>
                <p className="text-sm text-[#C8B9A2]">{shopInfo.openingHoursSunday}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-[#26221D] pt-4">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#DFCEB4]" />
              <div>
                <h2 className="text-xs font-semibold text-[#9E907C]">Phone &amp; Email</h2>
                <a
                  href={`tel:${shopInfo.phone.replace(/\s+/g, '')}`}
                  className="mt-1 block font-mono text-sm font-bold text-[#EFE4D2] hover:text-[#DFCEB4]"
                >
                  {shopInfo.phone}
                </a>
                <a
                  href={`mailto:${shopInfo.email}`}
                  className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-[#A89B87] hover:text-[#DFCEB4]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {shopInfo.email}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-[#26221D] pt-4">
              <a
                href={buildWhatsAppUrl(
                  shopInfo.whatsappNumber,
                  `Hi ${shopInfo.name}, I would like directions / showroom assistance.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#DFCEB4] px-4 py-2.5 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Chat
              </a>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#38322A] bg-[#1C1A16] px-4 py-2.5 text-xs font-semibold text-[#DFCEB4] hover:border-[#DFCEB4] whitespace-nowrap"
              >
                Get Directions
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="rounded-2xl border border-[#2C2721] bg-[#151412] p-6">
            <h2 className="font-display text-lg font-bold text-[#EFE4D2]">Send us a Message</h2>
            {submitted ? (
              <div className="mt-4 rounded-lg border border-[#4D4438] bg-[#1C1A16] p-4 text-xs text-[#DFCEB4]">
                <p className="font-semibold text-[#EFE4D2]">
                  Thank you, {submitted.customerName}.
                </p>
                <p className="mt-1">
                  Your message has been logged with our showroom desk. We will reply on{' '}
                  {submitted.phone}.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="mt-2 font-semibold text-[#EFE4D2] underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <div>
                  <label htmlFor="cnt-name" className="block text-xs font-semibold text-[#DFCEB4]">
                    Your Name
                  </label>
                  <input
                    id="cnt-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name"
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-rose-400">{errors.customerName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cnt-phone" className="block text-xs font-semibold text-[#DFCEB4]">
                      Mobile Number
                    </label>
                    <input
                      id="cnt-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile"
                      className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
                  </div>
                  <div>
                    <label htmlFor="cnt-email" className="block text-xs font-semibold text-[#DFCEB4]">
                      Email (Optional)
                    </label>
                    <input
                      id="cnt-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                    />
                    {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="cnt-msg" className="block text-xs font-semibold text-[#DFCEB4]">
                    Enquiry Message
                  </label>
                  <textarea
                    id="cnt-msg"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can our showroom team help you?"
                    className="mt-1 w-full rounded-lg border border-[#38322A] bg-[#1C1A16] px-3 py-2 text-sm text-[#EFE4D2] placeholder-[#7D7160] focus:border-[#DFCEB4] focus:outline-none"
                  />
                </div>

                {submitError && <p className="text-xs text-rose-400">{submitError}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg bg-[#DFCEB4] px-4 py-2.5 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5] disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right: Interactive Google Map */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[#2C2721] bg-[#151412]">
            <div className="flex items-center justify-between border-b border-[#26221D] px-5 py-3.5">
              <div>
                <h2 className="font-display text-base font-bold text-[#EFE4D2]">
                  Showroom Map Location
                </h2>
                <p className="text-xs text-[#9E907C]">
                  {shopInfo.address}, {shopInfo.cityPin}
                </p>
              </div>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DFCEB4] hover:underline whitespace-nowrap"
              >
                Open in Google Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {MAPS_API_KEY ? (
              <div className="h-[480px] w-full">
                <APIProvider apiKey={MAPS_API_KEY} libraries={['marker']}>
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    defaultCenter={shopInfo.coordinates}
                    defaultZoom={15}
                    gestureHandling="cooperative"
                    disableDefaultUI={false}
                  >
                    <ShowroomLocationMarker shopInfo={shopInfo} />
                  </GoogleMap>
                </APIProvider>
              </div>
            ) : (
              <div className="flex h-[480px] flex-col items-center justify-center bg-[#1C1A16] p-8 text-center">
                <MapPin className="h-8 w-8 text-[#DFCEB4]" />
                <p className="mt-3 font-display text-lg font-bold text-[#EFE4D2]">
                  {shopInfo.name}
                </p>
                <p className="mt-1 max-w-md text-sm text-[#A89B87]">
                  {shopInfo.address}, {shopInfo.cityPin}
                </p>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#DFCEB4] px-4 py-2 text-xs font-semibold text-[#09090A] hover:bg-[#EADBC5]"
                >
                  Open Directions in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

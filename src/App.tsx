import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { AboutView } from './components/AboutView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { ContactView } from './components/ContactView';
import { FinanceOffersView } from './components/FinanceOffersView';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar, type PageRoute } from './components/Navbar';
import { ServicesView } from './components/ServicesView';
import { TestRideModal } from './components/TestRideModal';
import { VehicleCatalogView } from './components/VehicleCatalogView';
import { VehicleDetailView } from './components/VehicleDetailView';
import { INITIAL_SHOWROOM_DATA } from './data/seedData';
import type {
  CustomerEnquiry,
  ShopInfo,
  ShowroomOffer,
  TestRideRequest,
  Vehicle,
} from './types/showroom';

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    INITIAL_SHOWROOM_DATA.vehicles[0].id,
  );

  const [shopInfo, setShopInfo] = useState<ShopInfo>(INITIAL_SHOWROOM_DATA.shopInfo);
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_SHOWROOM_DATA.vehicles);
  const [offers, setOffers] = useState<ShowroomOffer[]>(INITIAL_SHOWROOM_DATA.offers);
  const [enquiries, setEnquiries] = useState<CustomerEnquiry[]>(INITIAL_SHOWROOM_DATA.enquiries);
  const [testRides, setTestRides] = useState<TestRideRequest[]>(INITIAL_SHOWROOM_DATA.testRides);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [testRideModalOpen, setTestRideModalOpen] = useState(false);
  const [testRideVehicleId, setTestRideVehicleId] = useState<string | undefined>(undefined);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Google Maps Demo Key quota exceeded listener
  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Load persisted showroom dataset from backend
  useEffect(() => {
    let cancelled = false;
    async function fetchAll() {
      try {
        const [showroomRes, enquiriesRes, testRidesRes] = await Promise.all([
          fetch('/api/showroom'),
          fetch('/api/enquiries'),
          fetch('/api/test-rides'),
        ]);
        if (!showroomRes.ok) {
          throw new Error('Could not load showroom catalog.');
        }
        const showroomData = (await showroomRes.json()) as {
          shopInfo: ShopInfo;
          vehicles: Vehicle[];
          offers: ShowroomOffer[];
        };
        if (cancelled) return;
        setShopInfo(showroomData.shopInfo);
        setVehicles(showroomData.vehicles);
        setOffers(showroomData.offers);

        if (enquiriesRes.ok) {
          const enqData = (await enquiriesRes.json()) as CustomerEnquiry[];
          if (!cancelled) setEnquiries(enqData);
        }
        if (testRidesRes.ok) {
          const trData = (await testRidesRes.json()) as TestRideRequest[];
          if (!cancelled) setTestRides(trData);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to reach showroom server.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const navigate = (nextRoute: PageRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectVehicle = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    navigate('detail');
  };

  const handleOpenTestRide = (vehicleId?: string) => {
    setTestRideVehicleId(vehicleId);
    setTestRideModalOpen(true);
  };

  const activeDetailVehicle =
    vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#09090A] text-[#EFE4D2]">
        {mapsQuotaExceeded && (
          <div className="sticky top-0 z-50 border-b border-[#4A3D2C] bg-[#1E1A15] px-4 py-2.5 text-center text-xs text-[#DFCEB4] shadow-sm md:text-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#EFE4D2] underline hover:text-[#DFCEB4]"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <Navbar
          activeRoute={route}
          shopName={shopInfo.name}
          onNavigate={navigate}
          onOpenTestRide={() => handleOpenTestRide()}
        />

        {loadError && (
          <div className="border-b border-[#4A3D2C] bg-[#1E1A15] px-4 py-2 text-center text-xs font-medium text-[#DFCEB4]">
            {loadError} Showing cached showroom catalog.
          </div>
        )}

        <main className="flex-1">
          {loading ? (
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="h-80 animate-pulse rounded-xl border border-[#2A2621] bg-[#151412]"
                  />
                ))}
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={route === 'detail' ? `detail-${selectedVehicleId}` : route}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                {route === 'home' && (
                  <HomeView
                    shopInfo={shopInfo}
                    vehicles={vehicles}
                    offers={offers}
                    onNavigate={navigate}
                    onSelectVehicle={handleSelectVehicle}
                    onOpenTestRide={handleOpenTestRide}
                  />
                )}

                {(route === 'vehicles' ||
                  route === 'honda' ||
                  route === 'tvs' ||
                  route === 'hero') && (
                  <VehicleCatalogView
                    vehicles={vehicles}
                    initialBrand={
                      route === 'honda'
                        ? 'Honda'
                        : route === 'tvs'
                          ? 'TVS'
                          : route === 'hero'
                            ? 'Hero'
                            : 'All'
                    }
                    onNavigate={navigate}
                    onSelectVehicle={handleSelectVehicle}
                    onOpenTestRide={handleOpenTestRide}
                  />
                )}

                {route === 'detail' && activeDetailVehicle && (
                  <VehicleDetailView
                    vehicle={activeDetailVehicle}
                    shopInfo={shopInfo}
                    onBack={() => navigate('vehicles')}
                    onOpenTestRide={(id) => handleOpenTestRide(id)}
                    onEnquirySubmitted={(created) => setEnquiries((prev) => [created, ...prev])}
                  />
                )}

                {route === 'finance' && (
                  <FinanceOffersView
                    vehicles={vehicles}
                    offers={offers}
                    shopInfo={shopInfo}
                    onEnquirySubmitted={(created) => setEnquiries((prev) => [created, ...prev])}
                  />
                )}

                {route === 'services' && (
                  <ServicesView
                    vehicles={vehicles}
                    shopInfo={shopInfo}
                    onTestRideBooked={(created) => setTestRides((prev) => [created, ...prev])}
                    onEnquirySubmitted={(created) => setEnquiries((prev) => [created, ...prev])}
                  />
                )}

                {route === 'about' && (
                  <AboutView
                    shopInfo={shopInfo}
                    vehicleCount={vehicles.length}
                    onNavigate={navigate}
                  />
                )}

                {route === 'contact' && (
                  <ContactView
                    shopInfo={shopInfo}
                    onEnquirySubmitted={(created) => setEnquiries((prev) => [created, ...prev])}
                  />
                )}

                {route === 'admin' && (
                  <AdminDashboardView
                    vehicles={vehicles}
                    offers={offers}
                    enquiries={enquiries}
                    testRides={testRides}
                    onVehiclesChange={setVehicles}
                    onOffersChange={setOffers}
                    onEnquiriesChange={setEnquiries}
                    onTestRidesChange={setTestRides}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        <Footer shopInfo={shopInfo} onNavigate={navigate} />

        {testRideModalOpen && (
          <TestRideModal
            open={testRideModalOpen}
            initialVehicleId={testRideVehicleId}
            vehicles={vehicles}
            shopInfo={shopInfo}
            onClose={() => setTestRideModalOpen(false)}
            onBooked={(created) => setTestRides((prev) => [created, ...prev])}
          />
        )}
      </div>
    </MotionConfig>
  );
}

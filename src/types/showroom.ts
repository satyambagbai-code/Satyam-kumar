export type BrandName = 'Honda' | 'TVS' | 'Hero';

export type VehicleCategory = 'Bike' | 'Scooter';

export type StudioSilhouette = 'scooter' | 'commuter' | 'sport';

export interface VehicleColor {
  name: string;
  hex: string;
}

export interface VehicleVariant {
  name: string;
  exShowroomPrice: number;
  braking: string;
}

export interface VehicleSpecs {
  engineCc: string;
  maxPower: string;
  mileage: string;
  transmission: string;
  fuelCapacity: string;
  kerbWeight: string;
}

export interface Vehicle {
  id: string;
  brand: BrandName;
  name: string;
  category: VehicleCategory;
  tagline: string;
  exShowroomPrice: number;
  priceVerified: boolean;
  verifiedDate: string;
  popular: boolean;
  inStock: boolean;
  photos: string[];
  silhouette: StudioSilhouette;
  colors: VehicleColor[];
  variants: VehicleVariant[];
  specs: VehicleSpecs;
  highlights: string[];
}

export type OfferType = 'Festive' | 'Finance' | 'Exchange' | 'Service';

export interface ShowroomOffer {
  id: string;
  title: string;
  brand: BrandName | 'All Brands';
  offerType: OfferType;
  discountBadge: string;
  description: string;
  validUntil: string;
  verifiedByShowroom: boolean;
  active: boolean;
}

export type EnquiryType =
  | 'On-Road Price'
  | 'Finance / EMI'
  | 'Insurance'
  | 'Vehicle Exchange'
  | 'Service Appointment'
  | 'Spare Parts'
  | 'General Contact';

export type EnquiryStatus = 'New' | 'Contacted' | 'Closed';

export interface CustomerEnquiry {
  id: string;
  type: EnquiryType;
  customerName: string;
  phone: string;
  email: string;
  vehicleId?: string;
  vehicleName?: string;
  variantName?: string;
  preferredDate?: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export type TestRideStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface TestRideRequest {
  id: string;
  customerName: string;
  phone: string;
  vehicleId: string;
  vehicleName: string;
  brand: BrandName;
  preferredDate: string;
  preferredSlot: string;
  hasLicense: boolean;
  status: TestRideStatus;
  createdAt: string;
}

export interface ShopInfo {
  name: string;
  legalName: string;
  address: string;
  cityPin: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  openingHoursWeekday: string;
  openingHoursSunday: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  gstVerifiedNote: string;
}

export interface ShowroomDataset {
  shopInfo: ShopInfo;
  vehicles: Vehicle[];
  offers: ShowroomOffer[];
  enquiries: CustomerEnquiry[];
  testRides: TestRideRequest[];
}

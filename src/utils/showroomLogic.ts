import type { BrandName, Vehicle, VehicleCategory } from '../types/showroom';

export interface EMICalculationInput {
  vehiclePrice: number;
  downPayment: number;
  annualInterestRate: number;
  tenureMonths: number;
}

export interface EMICalculationResult {
  loanAmount: number;
  monthlyEmi: number;
  totalInterest: number;
  totalPayable: number;
  downPaymentPercent: number;
}

export interface OnRoadBreakdown {
  exShowroom: number;
  rtoAndRegistration: number;
  insuranceFiveYear: number;
  handlingAndHsrp: number;
  estimatedOnRoad: number;
}

export interface VehicleFilterOptions {
  brand?: BrandName | 'All';
  category?: VehicleCategory | 'All';
  searchQuery?: string;
  maxPrice?: number | null;
}

export interface CustomerFormValidationInput {
  customerName: string;
  phone: string;
  email?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function calculateEMI(input: EMICalculationInput): EMICalculationResult {
  const price = Math.max(0, input.vehiclePrice);
  const down = Math.min(price, Math.max(0, input.downPayment));
  const loanAmount = Math.max(0, price - down);
  const tenure = Math.max(1, Math.round(input.tenureMonths));
  const rate = Math.max(0, input.annualInterestRate);

  if (loanAmount === 0) {
    return {
      loanAmount: 0,
      monthlyEmi: 0,
      totalInterest: 0,
      totalPayable: down,
      downPaymentPercent: price > 0 ? 100 : 0,
    };
  }

  let monthlyEmi = 0;
  if (rate === 0) {
    monthlyEmi = Math.round(loanAmount / tenure);
  } else {
    const monthlyRate = rate / 12 / 100;
    const factor = Math.pow(1 + monthlyRate, tenure);
    monthlyEmi = Math.round((loanAmount * monthlyRate * factor) / (factor - 1));
  }

  const totalLoanPayments = monthlyEmi * tenure;
  const totalInterest = Math.max(0, totalLoanPayments - loanAmount);
  const totalPayable = down + totalLoanPayments;
  const downPaymentPercent = price > 0 ? Math.round((down / price) * 100) : 0;

  return {
    loanAmount,
    monthlyEmi,
    totalInterest,
    totalPayable,
    downPaymentPercent,
  };
}

export function estimateOnRoadPrice(
  exShowroomPrice: number,
  category: VehicleCategory,
): OnRoadBreakdown {
  const base = Math.max(0, Math.round(exShowroomPrice));
  // Standard Indian two-wheeler RTO (~8% for scooters/commuters, ~9% above 1L)
  const rtoRate = base >= 100000 ? 0.09 : 0.08;
  const rtoAndRegistration = Math.round(base * rtoRate);
  const insuranceFiveYear = category === 'Scooter' ? Math.round(base * 0.068) : Math.round(base * 0.072);
  const handlingAndHsrp = 1850;
  const estimatedOnRoad = base + rtoAndRegistration + insuranceFiveYear + handlingAndHsrp;

  return {
    exShowroom: base,
    rtoAndRegistration,
    insuranceFiveYear,
    handlingAndHsrp,
    estimatedOnRoad,
  };
}

export function filterVehicles(
  vehicles: Vehicle[],
  options: VehicleFilterOptions,
): Vehicle[] {
  const query = (options.searchQuery ?? '').trim().toLowerCase();
  return vehicles.filter((v) => {
    if (options.brand && options.brand !== 'All' && v.brand !== options.brand) {
      return false;
    }
    if (options.category && options.category !== 'All' && v.category !== options.category) {
      return false;
    }
    if (options.maxPrice && options.maxPrice > 0 && v.exShowroomPrice > options.maxPrice) {
      return false;
    }
    if (query) {
      const searchable = `${v.brand} ${v.name} ${v.category} ${v.specs.engineCc} ${v.tagline}`.toLowerCase();
      if (!searchable.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = whatsappNumber.replace(/\D/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function validateCustomerForm(input: CustomerFormValidationInput): ValidationResult {
  const errors: Record<string, string> = {};
  const trimmedName = input.customerName.trim();
  const cleanPhone = input.phone.replace(/\D/g, '');

  if (trimmedName.length < 2) {
    errors.customerName = 'Please enter your full name (at least 2 characters).';
  }

  // Accept 10-digit Indian mobile starting 6-9, or with 91 prefix
  const tenDigit = cleanPhone.length === 12 && cleanPhone.startsWith('91')
    ? cleanPhone.slice(2)
    : cleanPhone;

  if (!/^[6-9]\d{9}$/.test(tenDigit)) {
    errors.phone = 'Please enter a valid 10-digit Indian mobile number.';
  }

  if (input.email && input.email.trim().length > 0) {
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim());
    if (!emailValid) {
      errors.email = 'Please enter a valid email address.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

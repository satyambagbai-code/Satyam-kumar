import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  calculateEMI,
  estimateOnRoadPrice,
  filterVehicles,
  formatINR,
  validateCustomerForm,
} from './showroomLogic';
import type { Vehicle } from '../types/showroom';

const sampleVehicles: Vehicle[] = [
  {
    id: 'honda-activa-6g',
    brand: 'Honda',
    name: 'Activa 6G',
    category: 'Scooter',
    tagline: 'Trusted family scooter',
    exShowroomPrice: 78684,
    priceVerified: true,
    verifiedDate: '2026-12-01',
    popular: true,
    inStock: true,
    photos: [],
    silhouette: 'scooter',
    colors: [{ name: 'Pearl White', hex: '#F4F4F5' }],
    variants: [{ name: 'STD', exShowroomPrice: 78684, braking: 'CBS Drum' }],
    specs: {
      engineCc: '109.51 cc',
      maxPower: '7.84 PS',
      mileage: '50 kmpl',
      transmission: 'CVT Automatic',
      fuelCapacity: '5.3 L',
      kerbWeight: '106 kg',
    },
    highlights: ['Silent ACG Start'],
  },
  {
    id: 'tvs-apache-160',
    brand: 'TVS',
    name: 'Apache RTR 160 4V',
    category: 'Bike',
    tagline: 'Race-tuned streetfighter',
    exShowroomPrice: 124870,
    priceVerified: true,
    verifiedDate: '2026-12-01',
    popular: true,
    inStock: true,
    photos: [],
    silhouette: 'sport',
    colors: [{ name: 'Racing Red', hex: '#DC2626' }],
    variants: [{ name: 'Dual Channel ABS', exShowroomPrice: 124870, braking: 'Dual Disc ABS' }],
    specs: {
      engineCc: '159.7 cc',
      maxPower: '17.55 PS',
      mileage: '45 kmpl',
      transmission: '5-Speed',
      fuelCapacity: '12 L',
      kerbWeight: '146 kg',
    },
    highlights: ['3 Ride Modes'],
  },
];

test('formatINR formats Indian currency grouping cleanly', () => {
  assert.equal(formatINR(78684), '₹78,684');
  assert.equal(formatINR(124870), '₹1,24,870');
});

test('calculateEMI computes accurate monthly installment and loan principal', () => {
  const res = calculateEMI({
    vehiclePrice: 100000,
    downPayment: 20000,
    annualInterestRate: 9.5,
    tenureMonths: 24,
  });

  assert.equal(res.loanAmount, 80000);
  assert.equal(res.downPaymentPercent, 20);
  assert.ok(res.monthlyEmi > 3600 && res.monthlyEmi < 3750);
  assert.equal(res.totalPayable, 20000 + res.monthlyEmi * 24);
});

test('calculateEMI handles zero down payment and zero interest gracefully', () => {
  const zeroInterest = calculateEMI({
    vehiclePrice: 72000,
    downPayment: 0,
    annualInterestRate: 0,
    tenureMonths: 12,
  });
  assert.equal(zeroInterest.monthlyEmi, 6000);
  assert.equal(zeroInterest.totalInterest, 0);

  const fullCash = calculateEMI({
    vehiclePrice: 80000,
    downPayment: 90000,
    annualInterestRate: 10,
    tenureMonths: 24,
  });
  assert.equal(fullCash.loanAmount, 0);
  assert.equal(fullCash.monthlyEmi, 0);
});

test('estimateOnRoadPrice includes RTO, insurance, and HSRP breakdown', () => {
  const breakdown = estimateOnRoadPrice(80000, 'Scooter');
  assert.equal(breakdown.exShowroom, 80000);
  assert.equal(breakdown.rtoAndRegistration, 6400);
  assert.equal(breakdown.handlingAndHsrp, 1850);
  assert.equal(
    breakdown.estimatedOnRoad,
    breakdown.exShowroom +
      breakdown.rtoAndRegistration +
      breakdown.insuranceFiveYear +
      breakdown.handlingAndHsrp,
  );
});

test('filterVehicles filters by brand, category, maxPrice, and search query', () => {
  assert.equal(filterVehicles(sampleVehicles, { brand: 'Honda' }).length, 1);
  assert.equal(filterVehicles(sampleVehicles, { category: 'Bike' }).length, 1);
  assert.equal(filterVehicles(sampleVehicles, { maxPrice: 85000 }).length, 1);
  assert.equal(filterVehicles(sampleVehicles, { searchQuery: 'apache' })[0].id, 'tvs-apache-160');
  assert.equal(filterVehicles(sampleVehicles, { searchQuery: 'splendor' }).length, 0);
});

test('buildWhatsAppUrl formats Indian numbers with 91 country prefix', () => {
  const url = buildWhatsAppUrl('9811427500', 'Enquiry for Honda Activa 6G');
  assert.ok(url.startsWith('https://wa.me/919811427500?text='));
  assert.ok(url.includes('Honda%20Activa%206G'));
});

test('validateCustomerForm enforces name, 10-digit mobile, and optional email format', () => {
  const invalid = validateCustomerForm({
    customerName: 'A',
    phone: '12345',
    email: 'not-an-email',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);

  const valid = validateCustomerForm({
    customerName: 'Rahul Sharma',
    phone: '+91 98114 27500',
    email: 'rahul@example.com',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

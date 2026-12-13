import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { INITIAL_SHOWROOM_DATA } from './src/data/seedData';
import type {
  CustomerEnquiry,
  EnquiryStatus,
  ShowroomDataset,
  ShowroomOffer,
  TestRideRequest,
  TestRideStatus,
  Vehicle,
} from './src/types/showroom';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'showroom.json');

function ensureStore(): ShowroomDataset {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_SHOWROOM_DATA, null, 2), 'utf8');
    return structuredClone(INITIAL_SHOWROOM_DATA);
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw) as ShowroomDataset;
  } catch {
    fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_SHOWROOM_DATA, null, 2), 'utf8');
    return structuredClone(INITIAL_SHOWROOM_DATA);
  }
}

function saveStore(data: ShowroomDataset): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function sanitizeId(prefix: string, label?: string): string {
  const slug = (label || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 32);
  const rand = Math.random().toString(36).slice(2, 7);
  return slug ? `${prefix}-${slug}-${rand}` : `${prefix}-${Date.now().toString(36)}-${rand}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Public Showroom Payload (Shop info, Vehicles, Offers)
  app.get('/api/showroom', (_req, res) => {
    const store = ensureStore();
    res.json({
      shopInfo: store.shopInfo,
      vehicles: store.vehicles,
      offers: store.offers,
    });
  });

  // Admin: Add new vehicle
  app.post('/api/vehicles', (req, res) => {
    const body = req.body as Partial<Vehicle>;
    if (!body.name || !body.brand || !body.category || typeof body.exShowroomPrice !== 'number') {
      res.status(400).json({ error: 'Missing required vehicle fields (brand, name, category, exShowroomPrice).' });
      return;
    }

    const store = ensureStore();
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newVehicle: Vehicle = {
      id: body.id || sanitizeId(body.brand.toLowerCase(), body.name),
      brand: body.brand,
      name: body.name.trim(),
      category: body.category,
      tagline: body.tagline?.trim() || `${body.brand} ${body.name.trim()} — Available at Shree Shyam Motors.`,
      exShowroomPrice: Math.round(body.exShowroomPrice),
      priceVerified: body.priceVerified ?? true,
      verifiedDate: body.verifiedDate || today,
      popular: Boolean(body.popular),
      inStock: body.inStock ?? true,
      photos: Array.isArray(body.photos) ? body.photos.filter(Boolean) : [],
      silhouette: body.silhouette || (body.category === 'Scooter' ? 'scooter' : 'commuter'),
      colors:
        Array.isArray(body.colors) && body.colors.length > 0
          ? body.colors
          : [{ name: 'Obsidian Black', hex: '#18181B' }],
      variants:
        Array.isArray(body.variants) && body.variants.length > 0
          ? body.variants
          : [
              {
                name: 'Standard',
                exShowroomPrice: Math.round(body.exShowroomPrice),
                braking: 'CBS / Standard',
              },
            ],
      specs: {
        engineCc: body.specs?.engineCc || '110 cc',
        maxPower: body.specs?.maxPower || '8.0 PS',
        mileage: body.specs?.mileage || '55 kmpl',
        transmission: body.specs?.transmission || (body.category === 'Scooter' ? 'CVT Automatic' : '5-Speed Manual'),
        fuelCapacity: body.specs?.fuelCapacity || '10 L',
        kerbWeight: body.specs?.kerbWeight || '112 kg',
      },
      highlights:
        Array.isArray(body.highlights) && body.highlights.length > 0
          ? body.highlights
          : ['Showroom verified ex-showroom pricing', 'Instant finance & test ride available'],
    };

    store.vehicles.unshift(newVehicle);
    saveStore(store);
    res.status(201).json(newVehicle);
  });

  // Admin: Update vehicle (price, photos, specs, stock, verified status)
  app.put('/api/vehicles/:id', (req, res) => {
    const { id } = req.params;
    const body = req.body as Partial<Vehicle>;
    const store = ensureStore();
    const index = store.vehicles.findIndex((v) => v.id === id);

    if (index === -1) {
      res.status(404).json({ error: 'Vehicle not found.' });
      return;
    }

    const existing = store.vehicles[index];
    const updated: Vehicle = {
      ...existing,
      ...body,
      id: existing.id,
      exShowroomPrice:
        typeof body.exShowroomPrice === 'number'
          ? Math.round(body.exShowroomPrice)
          : existing.exShowroomPrice,
      photos: Array.isArray(body.photos) ? body.photos.filter(Boolean) : existing.photos,
      colors: Array.isArray(body.colors) && body.colors.length > 0 ? body.colors : existing.colors,
      variants:
        Array.isArray(body.variants) && body.variants.length > 0 ? body.variants : existing.variants,
      specs: body.specs ? { ...existing.specs, ...body.specs } : existing.specs,
      verifiedDate:
        body.verifiedDate ||
        new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
    };

    store.vehicles[index] = updated;
    saveStore(store);
    res.json(updated);
  });

  // Admin: Delete vehicle
  app.delete('/api/vehicles/:id', (req, res) => {
    const { id } = req.params;
    const store = ensureStore();
    const next = store.vehicles.filter((v) => v.id !== id);
    if (next.length === store.vehicles.length) {
      res.status(404).json({ error: 'Vehicle not found.' });
      return;
    }
    store.vehicles = next;
    saveStore(store);
    res.json({ deleted: true, id });
  });

  // Admin: Add Offer
  app.post('/api/offers', (req, res) => {
    const body = req.body as Partial<ShowroomOffer>;
    if (!body.title || !body.description || !body.discountBadge) {
      res.status(400).json({ error: 'Offer title, badge, and description are required.' });
      return;
    }

    const store = ensureStore();
    const newOffer: ShowroomOffer = {
      id: sanitizeId('offer', body.title),
      title: body.title.trim(),
      brand: body.brand || 'All Brands',
      offerType: body.offerType || 'Festive',
      discountBadge: body.discountBadge.trim(),
      description: body.description.trim(),
      validUntil: body.validUntil?.trim() || '31 Dec 2026',
      verifiedByShowroom: body.verifiedByShowroom ?? true,
      active: body.active ?? true,
    };

    store.offers.unshift(newOffer);
    saveStore(store);
    res.status(201).json(newOffer);
  });

  // Admin: Toggle or update offer
  app.patch('/api/offers/:id', (req, res) => {
    const { id } = req.params;
    const body = req.body as Partial<ShowroomOffer>;
    const store = ensureStore();
    const index = store.offers.findIndex((o) => o.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Offer not found.' });
      return;
    }
    store.offers[index] = { ...store.offers[index], ...body, id };
    saveStore(store);
    res.json(store.offers[index]);
  });

  // Admin: Delete offer
  app.delete('/api/offers/:id', (req, res) => {
    const { id } = req.params;
    const store = ensureStore();
    const next = store.offers.filter((o) => o.id !== id);
    if (next.length === store.offers.length) {
      res.status(404).json({ error: 'Offer not found.' });
      return;
    }
    store.offers = next;
    saveStore(store);
    res.json({ deleted: true, id });
  });

  // Admin: List enquiries
  app.get('/api/enquiries', (_req, res) => {
    const store = ensureStore();
    res.json(store.enquiries);
  });

  // Customer: Submit enquiry
  app.post('/api/enquiries', (req, res) => {
    const body = req.body as Partial<CustomerEnquiry>;
    if (!body.customerName || !body.phone || !body.type) {
      res.status(400).json({ error: 'Name, mobile number, and enquiry type are required.' });
      return;
    }

    const store = ensureStore();
    const enquiry: CustomerEnquiry = {
      id: sanitizeId('enq'),
      type: body.type,
      customerName: body.customerName.trim(),
      phone: body.phone.trim(),
      email: (body.email || '').trim(),
      vehicleId: body.vehicleId,
      vehicleName: body.vehicleName,
      variantName: body.variantName,
      preferredDate: body.preferredDate,
      message: (body.message || '').trim(),
      status: 'New',
      createdAt: new Date().toISOString(),
    };

    store.enquiries.unshift(enquiry);
    saveStore(store);
    res.status(201).json(enquiry);
  });

  // Admin: Update enquiry status
  app.patch('/api/enquiries/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body as { status?: EnquiryStatus };
    const store = ensureStore();
    const item = store.enquiries.find((e) => e.id === id);
    if (!item || !status) {
      res.status(404).json({ error: 'Enquiry or valid status not found.' });
      return;
    }
    item.status = status;
    saveStore(store);
    res.json(item);
  });

  // Admin: List test rides
  app.get('/api/test-rides', (_req, res) => {
    const store = ensureStore();
    res.json(store.testRides);
  });

  // Customer: Book a test ride
  app.post('/api/test-rides', (req, res) => {
    const body = req.body as Partial<TestRideRequest>;
    if (!body.customerName || !body.phone || !body.vehicleId || !body.preferredDate) {
      res.status(400).json({ error: 'Name, phone, vehicle, and preferred date are required.' });
      return;
    }

    const store = ensureStore();
    const vehicle = store.vehicles.find((v) => v.id === body.vehicleId);
    const request: TestRideRequest = {
      id: sanitizeId('tr'),
      customerName: body.customerName.trim(),
      phone: body.phone.trim(),
      vehicleId: body.vehicleId,
      vehicleName: body.vehicleName || vehicle?.name || 'Showroom Vehicle',
      brand: body.brand || vehicle?.brand || 'Honda',
      preferredDate: body.preferredDate,
      preferredSlot: body.preferredSlot || '11:00 AM – 1:00 PM',
      hasLicense: body.hasLicense ?? true,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    store.testRides.unshift(request);
    saveStore(store);
    res.status(201).json(request);
  });

  // Admin: Update test ride status
  app.patch('/api/test-rides/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body as { status?: TestRideStatus };
    const store = ensureStore();
    const item = store.testRides.find((t) => t.id === id);
    if (!item || !status) {
      res.status(404).json({ error: 'Test ride request or valid status not found.' });
      return;
    }
    item.status = status;
    saveStore(store);
    res.json(item);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Shree Shyam Motors showroom server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

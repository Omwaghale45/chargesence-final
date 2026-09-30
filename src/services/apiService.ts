import axios from 'axios';
import { MOCK_DB } from '../data/mock-db';

const API_BASE = (typeof window !== 'undefined' && window.location.origin) ? `${window.location.origin}/api` : '/api';

export interface BookingPayload {
  id?: string;
  bookingId?: string;
  userId: string;
  stationId: string;
  stationName: string;
  operator?: string;
  area?: string;
  pincode?: string;
  chargerType?: string;
  portType?: string;
  startTime?: string | Date;
  endTime?: string | Date;
  timeSlot?: string;
  date?: string;
  totalPrice: number;
  estimatedCost?: number;
  energyKwh: number;
  vehicleModel?: string;
  batterySizeKwh?: number;
  chargerSpeedKw?: number;
  chargeRequirementPct?: number;
  otp?: string;
  isOffPeak?: boolean;
  status?: string;
}

export interface DriverSyncPayload {
  clerkId?: string;
  email: string;
  name: string;
  phone?: string;
  vehicleModel?: string;
  batteryCapacityKwh?: number;
  loginMethod?: 'CLERK' | 'EMAIL' | 'DEV_BYPASS';
}

export interface ManagerLoginPayload {
  username: string;
  password?: string;
}

export interface ProposalPayload {
  proposalId?: string;
  title: string;
  pincodeId?: string;
  substationNode: string;
  targetArea: string;
  proposedCapacityKw: number;
  chargerCount: number;
  chargerTypes?: string[];
  estimatedCostInr: number;
  estimatedRevenueInrPerMonth: number;
  annualV2gRevenueInr?: number;
  paybackMonths: number;
  fiveYearProfitInr: number;
  status?: string;
  priorityScore?: number;
  proposerName: string;
  proposerEmail?: string;
  proposerPhone?: string;
  solarIntegrationKw?: number;
  rationale?: string;
}

export interface PredictionTelemetryPayload {
  modelType: 'PINN_FORECAST' | 'RL_DQN_TARIFF' | 'GNN_SITING' | 'FEEDER_TELEMETRY' | 'V2G_ARBITRAGE';
  timestamp?: Date | string;
  dateStr?: string;
  hour?: number;
  feederId?: string;
  substationName?: string;
  temperatureC?: number;
  actualLoadKw?: number;
  baselineLoadKw?: number;
  pinnForecastKw?: number;
  standardDnnKw?: number;
  solarGenerationKw?: number;
  thermalCapacityKw?: number;
  physicsResidualLoss?: number;
  thermalViolationFlag?: boolean;
  baseTariffInr?: number;
  solarDiscountInr?: number;
  peakSurgeInr?: number;
  finalDynamicTariffInr?: number;
  evLoadShiftedKw?: number;
  gridStressIndex?: number;
  nodeRank?: number;
  gnnSitingScore?: number;
  degreeCentrality?: number;
  connectivityScore?: number;
  trafficDensityIndex?: number;
  metadata?: Record<string, any>;
}

// ── 1. Stations API ──
export async function getStations() {
  try {
    const res = await axios.get(`${API_BASE}/stations`, { timeout: 4000 });
    if (Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
  } catch (err) {
    console.info('Falling back to local station registry:', err);
  }
  return MOCK_DB.stations;
}

// ── 2. Bookings API (MongoDB Atlas) ──
export async function getBookings(userId?: string) {
  try {
    const url = userId ? `${API_BASE}/bookings?userId=${encodeURIComponent(userId)}` : `${API_BASE}/bookings`;
    const res = await axios.get(url, { timeout: 4000 });
    if (Array.isArray(res.data)) {
      return res.data;
    }
  } catch (err) {
    console.info('Using local bookings cache:', err);
  }
  try {
    const local = localStorage.getItem('chargesense_user_bookings');
    if (local) return JSON.parse(local);
  } catch (e) {
    console.warn(e);
  }
  return [];
}

export async function createBooking(payload: BookingPayload) {
  const normalizedBooking = {
    _id: `BK-MONGO-${Date.now().toString().slice(-4)}`,
    id: payload.bookingId || payload.id || `BK-IND-${Math.floor(1000 + Math.random() * 9000)}`,
    bookingId: payload.bookingId || payload.id || `BK-IND-${Math.floor(1000 + Math.random() * 9000)}`,
    ...payload,
    portType: payload.portType || payload.chargerType || 'CCS-2',
    chargerType: payload.chargerType || payload.portType || 'CCS-2',
    estimatedCost: payload.estimatedCost || payload.totalPrice,
    totalPrice: payload.totalPrice || payload.estimatedCost || 0,
    timeSlot: payload.timeSlot || '21:30 - 22:30',
    date: payload.date || 'Today, 28 Aug 2026',
    status: payload.status || 'CONFIRMED',
    createdAt: new Date().toISOString()
  };

  try {
    const res = await axios.post(`${API_BASE}/bookings`, normalizedBooking, { timeout: 5000 });
    if (res.data) {
      const serverBooking = {
        ...normalizedBooking,
        ...res.data,
        id: res.data.bookingId || res.data.id || normalizedBooking.id
      };
      saveToLocalBookings(serverBooking);
      return { success: true, data: serverBooking };
    }
  } catch (err: any) {
    console.warn('API sync fallback to local storage:', err.message);
  }

  saveToLocalBookings(normalizedBooking);
  return { success: true, data: normalizedBooking };
}

function saveToLocalBookings(booking: any) {
  try {
    const existing = JSON.parse(localStorage.getItem('chargesense_user_bookings') || '[]');
    const filtered = existing.filter((b: any) => (b.id !== booking.id && b._id !== booking._id && b.bookingId !== booking.id));
    localStorage.setItem('chargesense_user_bookings', JSON.stringify([booking, ...filtered]));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('chargesense_booking_created', { detail: booking }));
    }
  } catch (e) {
    console.error(e);
  }
}

// ── 3. Driver Auth Sync (MongoDB Atlas) ──
export async function syncDriverLoginToDb(payload: DriverSyncPayload) {
  try {
    const res = await axios.post(`${API_BASE}/auth/driver-sync`, payload, { timeout: 5000 });
    return res.data;
  } catch (err: any) {
    console.warn('Driver DB sync fallback:', err?.message || err);
    return { success: false, offline: true };
  }
}

// ── 4. Manager Login Logger (MongoDB Atlas) ──
export async function recordManagerLoginToDb(payload: ManagerLoginPayload) {
  try {
    const res = await axios.post(`${API_BASE}/auth/manager-login`, payload, { timeout: 5000 });
    return res.data;
  } catch (err: any) {
    console.warn('Manager login DB sync fallback:', err?.message || err);
    return { success: false, offline: true };
  }
}

// ── 5. Proposals API (MongoDB Atlas) ──
export async function getProposalsFromDb() {
  try {
    const res = await axios.get(`${API_BASE}/proposals`, { timeout: 4000 });
    if (res.data?.success && Array.isArray(res.data?.data)) {
      return res.data.data;
    }
  } catch (err) {
    console.info('Using local proposals fallback:', err);
  }
  return MOCK_DB.proposals;
}

export async function createProposalInDb(payload: ProposalPayload) {
  try {
    const res = await axios.post(`${API_BASE}/proposals`, payload, { timeout: 5000 });
    if (res.data?.success) {
      return { success: true, data: res.data.data };
    }
  } catch (err: any) {
    console.warn('Proposal DB sync fallback:', err.message);
  }
  const fallback = {
    proposalId: `PROP-IND-${Date.now().toString().slice(-4)}`,
    ...payload,
    status: 'PENDING',
    createdAt: new Date().toISOString()
  };
  return { success: true, data: fallback };
}

// ── 6. Prediction Telemetry API for Next-Day Model Predictions (RL, PINN, GNN) ──
export async function logPredictionTelemetryToDb(telemetry: PredictionTelemetryPayload | PredictionTelemetryPayload[]) {
  try {
    const res = await axios.post(`${API_BASE}/telemetry`, telemetry, { timeout: 6000 });
    return res.data;
  } catch (err: any) {
    console.warn('Prediction telemetry DB logging fallback:', err.message);
    return { success: false, offline: true };
  }
}

export async function getPredictionTelemetryFromDb(modelType?: string) {
  try {
    const url = modelType ? `${API_BASE}/telemetry?modelType=${encodeURIComponent(modelType)}` : `${API_BASE}/telemetry`;
    const res = await axios.get(url, { timeout: 5000 });
    if (res.data?.success && Array.isArray(res.data?.data)) {
      return res.data.data;
    }
  } catch (err) {
    console.info('Telemetry fetch fallback:', err);
  }
  return [];
}

import axios from 'axios';
import { MOCK_DB } from '../data/mock-db';

const API_BASE = (typeof window !== 'undefined' && window.location.origin) ? `${window.location.origin}/api` : '/api';

export interface BookingPayload {
  userId: string;
  stationId: string;
  stationName: string;
  chargerType: string;
  startTime: string | Date;
  endTime: string | Date;
  totalPrice: number;
  energyKwh: number;
  vehicleModel?: string;
  otp?: string;
  isOffPeak?: boolean;
}

// ── Stations API ──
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

// ── Bookings API ──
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
  // Return saved local bookings if any
  try {
    const local = localStorage.getItem('chargesense_user_bookings');
    if (local) return JSON.parse(local);
  } catch (e) {
    console.warn(e);
  }
  return [];
}

export async function createBooking(payload: BookingPayload) {
  try {
    const res = await axios.post(`${API_BASE}/bookings`, payload, { timeout: 5000 });
    if (res.data) {
      // Also sync to local storage for instant offline resilience
      saveToLocalBookings(res.data);
      return { success: true, data: res.data };
    }
  } catch (err: any) {
    console.warn('API sync fallback to local storage:', err.message);
  }

  // Fallback storage when offline or without live backend
  const fallbackBooking = {
    _id: `BK-MONGO-${Date.now().toString().slice(-4)}`,
    id: `BK-IND-${Math.floor(1000 + Math.random() * 9000)}`,
    ...payload,
    status: 'CONFIRMED',
    createdAt: new Date().toISOString()
  };
  saveToLocalBookings(fallbackBooking);
  return { success: true, data: fallbackBooking };
}

function saveToLocalBookings(booking: any) {
  try {
    const existing = JSON.parse(localStorage.getItem('chargesense_user_bookings') || '[]');
    localStorage.setItem('chargesense_user_bookings', JSON.stringify([booking, ...existing]));
  } catch (e) {
    console.error(e);
  }
}

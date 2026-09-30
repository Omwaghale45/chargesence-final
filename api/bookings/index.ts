import connectToDatabase from '../utils/db';
import Booking from '../models/Booking';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'chargesense-secret-jwt-key';

function getUserFromToken(req: any): { id: string; role: string } | null {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) return null;
    const token = authHeader.replace('Bearer ', '');
    return jwt.verify(token, JWT_SECRET) as any;
  } catch {
    return null;
  }
}

export default async function handler(req: any, res: any) {
  // CORS headers for Vercel Edge
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  await connectToDatabase();
  const tokenUser = getUserFromToken(req);

  if (req.method === 'GET') {
    try {
      // If authenticated, only show that user's bookings; otherwise allow userId query param
      const userId = tokenUser?.id || req.query.userId;
      const filter = userId ? { userId } : {};
      const bookings = await Booking.find(filter).sort({ createdAt: -1 }).limit(50);
      return res.status(200).json(bookings);
    } catch (error: any) {
      return res.status(500).json({ message: 'Error fetching bookings', error: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const {
        userId, stationId, stationName, chargerType,
        startTime, endTime, totalPrice, energyKwh
      } = req.body;

      if (!userId || !stationId || !startTime || !endTime) {
        return res.status(400).json({ message: 'Missing required booking fields' });
      }

      const booking = await Booking.create({
        userId,
        stationId,
        stationName: stationName || 'ChargeSense Station',
        chargerType: chargerType || 'CCS-2',
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        totalPrice: totalPrice || 0,
        energyKwh: energyKwh || 0,
        status: 'CONFIRMED'
      });

      return res.status(201).json(booking);
    } catch (error: any) {
      return res.status(500).json({ message: 'Error creating booking', error: error.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const { id } = req.query;
      await Booking.findByIdAndDelete(id);
      return res.status(200).json({ message: 'Booking cancelled' });
    } catch (error: any) {
      return res.status(500).json({ message: 'Error cancelling booking', error: error.message });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

import connectToDatabase from '../_utils/db';
import Booking from '../_models/Booking';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  await connectToDatabase();

  if (req.method === 'GET') {
    try {
      const { userId } = req.query;
      const filter = userId ? { userId } : {};
      const bookings = await Booking.find(filter).sort({ createdAt: -1 }).limit(100);
      return res.status(200).json(bookings);
    } catch (error: any) {
      return res.status(500).json({ message: 'Error fetching bookings', error: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const b = req.body;

      if (!b.stationId && !b.stationName) {
        return res.status(400).json({ message: 'Missing required station information' });
      }

      const bookingId = b.id || b.bookingId || `BK-IND-${Math.floor(1000 + Math.random() * 9000)}`;

      const booking = await Booking.create({
        bookingId,
        userId: b.userId || 'usr_driver_default',
        stationId: b.stationId || 'stn-ind-01',
        stationName: b.stationName || 'ChargeSense Station',
        operator: b.operator || 'MPPKVVCL EV Hub',
        area: b.area || 'Indore Urban',
        pincode: b.pincode || '452001',
        chargerType: b.chargerType || b.portType || 'CCS-2',
        portType: b.portType || b.chargerType || 'CCS-2',
        startTime: b.startTime ? new Date(b.startTime) : new Date(),
        endTime: b.endTime ? new Date(b.endTime) : new Date(Date.now() + 3600000),
        timeSlot: b.timeSlot || '21:30 - 22:30',
        date: b.date || 'Today, 28 Aug 2026',
        vehicleModel: b.vehicleModel || 'Tata Nexon EV Max',
        batterySizeKwh: Number(b.batterySizeKwh) || 40.5,
        chargerSpeedKw: Number(b.chargerSpeedKw) || 50,
        chargeRequirementPct: Number(b.chargeRequirementPct) || 60,
        status: b.status || 'CONFIRMED',
        totalPrice: Number(b.totalPrice || b.estimatedCost) || 0,
        estimatedCost: Number(b.estimatedCost || b.totalPrice) || 0,
        energyKwh: Number(b.energyKwh) || 30,
        otp: b.otp || `${Math.floor(1000 + Math.random() * 9000)}`,
        isOffPeak: Boolean(b.isOffPeak),
        createdAt: new Date()
      });

      return res.status(201).json(booking);
    } catch (error: any) {
      console.error('Error creating booking:', error);
      return res.status(500).json({ message: 'Error creating booking', error: error.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const { id } = req.query;
      await Booking.findOneAndDelete({ $or: [{ _id: id }, { bookingId: id }, { id }] });
      return res.status(200).json({ message: 'Booking cancelled' });
    } catch (error: any) {
      return res.status(500).json({ message: 'Error cancelling booking', error: error.message });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

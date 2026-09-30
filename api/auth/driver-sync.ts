import connectToDatabase from '../_utils/db';
import DriverLogin from '../_models/DriverLogin';
import User from '../_models/User';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  await connectToDatabase();

  if (req.method === 'GET') {
    try {
      const logins = await DriverLogin.find().sort({ timestamp: -1 }).limit(50);
      return res.status(200).json({ success: true, count: logins.length, data: logins });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const {
        clerkId,
        email,
        name,
        phone,
        vehicleModel,
        batteryCapacityKwh,
        loginMethod
      } = req.body;

      if (!email || !name) {
        return res.status(400).json({ success: false, message: 'Email and name are required' });
      }

      // 1. Record the login event in DriverLogin collection
      const driverLoginRecord = await DriverLogin.create({
        clerkId: clerkId || '',
        email,
        name,
        phone: phone || '',
        vehicleModel: vehicleModel || 'Tata Nexon EV Max',
        batteryCapacityKwh: batteryCapacityKwh || 40.5,
        loginMethod: loginMethod || 'CLERK',
        ipAddress: req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1',
        userAgent: req.headers['user-agent'] || '',
        timestamp: new Date()
      });

      // 2. Upsert user in User collection
      await User.findOneAndUpdate(
        { email },
        {
          name,
          email,
          role: 'DRIVER',
          phone: phone || '',
          vehicleModel: vehicleModel || 'Tata Nexon EV Max',
          createdAt: new Date()
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      return res.status(201).json({
        success: true,
        message: 'Driver login synced to MongoDB Atlas',
        record: driverLoginRecord
      });
    } catch (error: any) {
      console.error('Driver sync error:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

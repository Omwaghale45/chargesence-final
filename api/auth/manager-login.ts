import bcrypt from 'bcryptjs';
import connectToDatabase from '../_utils/db';
import ManagerLogin from '../_models/ManagerLogin';
import User from '../_models/User';
import Station from '../_models/Station';
import { signAppToken } from '../_utils/auth';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  await connectToDatabase();

  if (req.method === 'GET') {
    try {
      const logs = await ManagerLogin.find().sort({ timestamp: -1 }).limit(50);
      return res.status(200).json({ success: true, count: logs.length, data: logs });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const { username, password } = req.body ?? {};
      const identifier = String(username || '').trim();
      const rawPassword = String(password || '');

      let isSuccess = false;
      let matchedStation: any = null;

      // 1. Check built-in master manager account
      if (identifier.toLowerCase() === 'dodothecat97' && rawPassword === 'dodo9797') {
        isSuccess = true;
      } else if (identifier && rawPassword) {
        // 2. Check registered station credentials stored in MongoDB `stations`
        const station: any = await Station.findOne({
          isRegistered: true,
          $or: [
            { stationUsername: identifier },
            { id: identifier },
            { name: identifier },
          ],
        }).select('+stationPasswordHash');

        if (station?.stationPasswordHash) {
          const passwordMatches = await bcrypt.compare(rawPassword, station.stationPasswordHash);
          if (passwordMatches) {
            isSuccess = true;
            matchedStation = station;
          }
        }
      }

      const logRecord = await ManagerLogin.create({
        username: identifier || 'unknown',
        role: 'station_manager',
        authMethod: 'CREDENTIALS',
        success: isSuccess,
        ipAddress: req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1',
        userAgent: req.headers['user-agent'] || '',
        timestamp: new Date(),
      });

      if (!isSuccess) {
        return res.status(401).json({
          success: false,
          message: 'Invalid station username or password. Access restricted to registered station managers.',
        });
      }

      const managerEmail = matchedStation
        ? `${(matchedStation.stationUsername || matchedStation.id).toLowerCase().replace(/[^a-z0-9._-]/g, '')}@station.chargesense.ai`
        : 'manager.indore@mppkvvcl.gov.in';

      const managerUser = await User.findOneAndUpdate(
        { email: managerEmail },
        {
          $set: {
            username: matchedStation ? (matchedStation.stationUsername || matchedStation.id) : 'dodothecat97',
            name: matchedStation ? `${matchedStation.name} Manager` : 'MPPKVVCL Station Manager',
            role: 'station_manager',
            ...(matchedStation ? { managedStationIds: [matchedStation.id] } : {}),
          },
          $setOnInsert: {
            email: managerEmail,
          },
        },
        { upsert: true, new: true }
      );

      const token = signAppToken({
        userId: String(managerUser._id),
        email: managerUser.email,
        role: 'station_manager',
      });

      return res.status(200).json({
        success: true,
        message: 'Manager authenticated and session logged to MongoDB Atlas',
        token,
        user: {
          id: matchedStation ? `mgr-${matchedStation.id}` : 'mgr-dodothecat97',
          username: managerUser.username,
          name: managerUser.name,
          email: managerUser.email,
          role: 'station_manager',
          organization: matchedStation ? (matchedStation.operator || matchedStation.name) : 'ChargeZone Indore Grid Operations',
          managedStationIds: matchedStation ? [matchedStation.id] : [],
          stationNames: matchedStation ? [matchedStation.name] : ['Vijay Nagar Hub', 'Scheme 54 FastCharge', 'Old Palasia EV Point'],
        },
        logId: logRecord._id,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

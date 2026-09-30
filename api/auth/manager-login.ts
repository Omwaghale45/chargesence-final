import connectToDatabase from '../_utils/db';
import ManagerLogin from '../_models/ManagerLogin';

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
      const { username, password } = req.body;

      const isSuccess = username === 'dodothecat97' && password === 'dodo9797';

      // Log manager login attempt in ManagerLogin collection in MongoDB
      const logRecord = await ManagerLogin.create({
        username: username || 'unknown',
        role: 'station_manager',
        authMethod: 'CREDENTIALS',
        success: isSuccess,
        ipAddress: req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1',
        userAgent: req.headers['user-agent'] || '',
        timestamp: new Date()
      });

      if (!isSuccess) {
        return res.status(401).json({
          success: false,
          message: 'Invalid manager credentials. Access restricted to authorized MPPKVVCL managers.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Manager authenticated and session logged to MongoDB Atlas',
        user: {
          id: 'mgr-dodothecat97',
          name: 'MPPKVVCL Station Manager',
          email: 'manager.indore@mppkvvcl.gov.in',
          role: 'station_manager'
        },
        logId: logRecord._id
      });
    } catch (error: any) {
      console.error('Manager login error:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

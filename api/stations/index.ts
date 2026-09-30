import connectToDatabase from '../_utils/db';
import Station from '../_models/Station';

export default async function handler(req: any, res: any) {
  await connectToDatabase();

  if (req.method === 'GET') {
    try {
      const stations = await Station.find({});
      return res.status(200).json(stations);
    } catch (error: any) {
      return res.status(500).json({ message: 'Error fetching stations', error: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const station = await Station.create(req.body);
      return res.status(201).json(station);
    } catch (error: any) {
      return res.status(500).json({ message: 'Error creating station', error: error.message });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

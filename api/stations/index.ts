import connectToDatabase from '../_utils/db';
import Station from '../_models/Station';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseFiniteNumber(raw: unknown): number | null {
  if (raw === undefined || raw === null || raw === '') return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
}

export default async function handler(req: any, res: any) {
  await connectToDatabase();

  if (req.method === 'GET') {
    try {
      const {
        q,
        city,
        state,
        isRegistered,
        includeUnmapped,
        bounds,
        north,
        south,
        east,
        west,
        lat,
        lng,
        latitude,
        longitude,
        radiusKm,
        limit: rawLimit,
      } = req.query ?? {};

      const query: Record<string, any> = {};
      let usingNearSphere = false;

      if (typeof q === 'string' && q.trim()) {
        const regex = new RegExp(escapeRegex(q.trim()), 'i');
        query.$or = [
          { name: regex },
          { city: regex },
          { state: regex },
          { address: regex },
        ];
      }

      if (typeof city === 'string' && city.trim()) {
        query.city = new RegExp(`^${escapeRegex(city.trim())}$`, 'i');
      }

      if (typeof state === 'string' && state.trim()) {
        query.state = new RegExp(`^${escapeRegex(state.trim())}$`, 'i');
      }

      if (isRegistered === 'true') {
        query.isRegistered = true;
      } else if (isRegistered === 'false') {
        query.isRegistered = false;
      }

      let southNum = parseFiniteNumber(south);
      let westNum = parseFiniteNumber(west);
      let northNum = parseFiniteNumber(north);
      let eastNum = parseFiniteNumber(east);

      if (typeof bounds === 'string' && bounds.trim()) {
        const parts = bounds.split(',').map((p) => Number(p.trim()));
        if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
          [southNum, westNum, northNum, eastNum] = parts;
        } else {
          return res.status(400).json({ message: 'Invalid bounds parameter; expected south,west,north,east' });
        }
      }

      const latNum = parseFiniteNumber(lat ?? latitude);
      const lngNum = parseFiniteNumber(lng ?? longitude);

      if (
        southNum !== null ||
        westNum !== null ||
        northNum !== null ||
        eastNum !== null
      ) {
        if (
          southNum === null ||
          westNum === null ||
          northNum === null ||
          eastNum === null ||
          southNum > northNum ||
          westNum > eastNum
        ) {
          return res.status(400).json({ message: 'Invalid map bounds coordinates' });
        }
        query.hasValidCoordinates = true;
        query.location = {
          $geoWithin: {
            $box: [
              [westNum, southNum],
              [eastNum, northNum],
            ],
          },
        };
      } else if (latNum !== null || lngNum !== null) {
        if (
          latNum === null ||
          lngNum === null ||
          latNum < -90 ||
          latNum > 90 ||
          lngNum < -180 ||
          lngNum > 180
        ) {
          return res.status(400).json({ message: 'Invalid nearby coordinates' });
        }
        const radius = Math.min(Math.max(parseFiniteNumber(radiusKm) ?? 25, 0.1), 500);
        query.hasValidCoordinates = true;
        query.location = {
          $nearSphere: {
            $geometry: {
              type: 'Point',
              coordinates: [lngNum, latNum],
            },
            $maxDistance: radius * 1000,
          },
        };
        usingNearSphere = true;
      } else if (includeUnmapped !== 'true') {
        query.hasValidCoordinates = true;
      }

      const limit = Math.min(Math.max(Number(rawLimit) || 500, 1), 2000);

      let cursor = Station.find(query);
      if (!usingNearSphere) {
        cursor = cursor.sort({ name: 1 });
      }
      const stations = await cursor.limit(limit).lean();

      return res.status(200).json(stations);
    } catch (error: any) {
      return res.status(500).json({ message: 'Error fetching stations' });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = { ...(req.body ?? {}) };
      const latNum = parseFiniteNumber(body.latitude ?? body.lat);
      const lngNum = parseFiniteNumber(body.longitude ?? body.lng);
      if (
        latNum !== null &&
        lngNum !== null &&
        latNum >= -90 &&
        latNum <= 90 &&
        lngNum >= -180 &&
        lngNum <= 180
      ) {
        body.latitude = latNum;
        body.longitude = lngNum;
        body.lat = latNum;
        body.lng = lngNum;
        body.hasValidCoordinates = true;
        body.location = { type: 'Point', coordinates: [lngNum, latNum] };
      } else {
        body.hasValidCoordinates = false;
        delete body.location;
      }

      const station = await Station.create(body);
      return res.status(201).json(station);
    } catch (error: any) {
      return res.status(500).json({ message: 'Error creating station' });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

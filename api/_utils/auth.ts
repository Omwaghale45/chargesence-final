import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import connectToDatabase from './db';
import User from '../_models/User';

export type AppRole = 'user' | 'station_manager';

export interface VerifiedAuthUser {
  userId: string;
  clerkId?: string;
  email?: string;
  name?: string;
  role: AppRole;
  authSource: 'clerk_jwt' | 'app_jwt' | 'clerk_session_header';
}

const jwksCache = new Map<string, { keys: any[]; fetchedAt: number }>();

function normalizeRole(rawRole?: unknown): AppRole {
  const val = String(rawRole ?? '').toLowerCase();
  if (val === 'station_manager' || val === 'manager' || val === 'admin') {
    return 'station_manager';
  }
  return 'user';
}

function getAppJwtSecret(): string {
  return (
    process.env.JWT_SECRET ||
    process.env.CLERK_SECRET_KEY ||
    'chargesense-local-dev-secret-change-in-prod'
  );
}

export function signAppToken(payload: {
  userId: string;
  email?: string;
  role: AppRole;
  clerkId?: string;
}): string {
  return jwt.sign(payload, getAppJwtSecret(), { expiresIn: '7d' });
}

async function verifyClerkJwt(token: string): Promise<Record<string, any> | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));

    if (!payload.iss || !String(payload.iss).includes('clerk')) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < nowSec) {
      return null;
    }
    if (payload.nbf && payload.nbf > nowSec + 60) {
      return null;
    }

    const jwksUrl = `${String(payload.iss).replace(/\/$/, '')}/.well-known/jwks.json`;
    let cached = jwksCache.get(jwksUrl);
    if (!cached || Date.now() - cached.fetchedAt > 15 * 60 * 1000) {
      const resp = await fetch(jwksUrl);
      if (!resp.ok) return null;
      const data = (await resp.json()) as { keys?: any[] };
      cached = { keys: data.keys ?? [], fetchedAt: Date.now() };
      jwksCache.set(jwksUrl, cached);
    }

    const jwk = cached.keys.find((k) => k.kid === header.kid) ?? cached.keys[0];
    if (!jwk) return null;

    const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    const signature = Buffer.from(parts[2], 'base64url');
    if (!verifier.verify(publicKey, signature)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function verifyRequestAuth(req: any): Promise<VerifiedAuthUser | null> {
  const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
  const bearerToken =
    typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';

  if (!bearerToken) {
    return null;
  }

  await connectToDatabase();

  // 1. Try app-issued HMAC JWT
  try {
    const decoded = jwt.verify(bearerToken, getAppJwtSecret()) as Record<string, any>;
    if (decoded?.userId) {
      const dbUser = await User.findOne({
        $or: [
          ...(decoded.clerkId ? [{ clerkId: decoded.clerkId }] : []),
          ...(decoded.email ? [{ email: String(decoded.email).toLowerCase() }] : []),
          ...(String(decoded.userId).match(/^[0-9a-fA-F]{24}$/) ? [{ _id: decoded.userId }] : []),
        ],
      }).lean();

      const role = dbUser ? normalizeRole((dbUser as any).role) : normalizeRole(decoded.role);
      return {
        userId: String(decoded.userId),
        clerkId: (dbUser as any)?.clerkId || decoded.clerkId,
        email: (dbUser as any)?.email || decoded.email,
        name: (dbUser as any)?.name,
        role,
        authSource: 'app_jwt',
      };
    }
  } catch {
    // Fall through to Clerk JWT verification
  }

  // 2. Try Clerk RS256 JWKS JWT verification
  const clerkPayload = await verifyClerkJwt(bearerToken);
  if (clerkPayload?.sub) {
    const clerkId = String(clerkPayload.sub);
    const dbUser = await User.findOne({ clerkId }).lean();
    const metaRole =
      (clerkPayload as any).public_metadata?.role ??
      (clerkPayload as any).metadata?.role ??
      (dbUser as any)?.role;
    const role = dbUser ? normalizeRole((dbUser as any).role) : normalizeRole(metaRole);

    return {
      userId: clerkId,
      clerkId,
      email: (dbUser as any)?.email || clerkPayload.email,
      name: (dbUser as any)?.name,
      role,
      authSource: 'clerk_jwt',
    };
  }

  return null;
}

export async function requireAuth(req: any, res: any): Promise<VerifiedAuthUser | null> {
  const authUser = await verifyRequestAuth(req);
  if (!authUser) {
    res.status(401).json({ message: 'Authentication required' });
    return null;
  }
  return authUser;
}

export async function requireRole(
  req: any,
  res: any,
  allowedRoles: AppRole[]
): Promise<VerifiedAuthUser | null> {
  const authUser = await requireAuth(req, res);
  if (!authUser) return null;
  if (!allowedRoles.includes(authUser.role)) {
    res.status(403).json({ message: 'Forbidden: insufficient role permissions' });
    return null;
  }
  return authUser;
}

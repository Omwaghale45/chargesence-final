import bcrypt from 'bcryptjs';
import connectToDatabase from '../_utils/db';
import User from '../_models/User';
import DriverLogin from '../_models/DriverLogin';
import { signAppToken } from '../_utils/auth';

export default async function handler(req: any, res: any) {
  await connectToDatabase();

  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const {
      clerkId,
      email,
      name,
      username,
      password,
      vehicleModel,
      vehicleBrand,
      selectedEvModelId,
      numberPlate,
      chargerRequirement,
      ward,
      loginMethod = 'CLERK',
    } = req.body ?? {};

    if (!email || !name) {
      return res.status(400).json({ message: 'Email and name are required to sync driver login' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const trimmedUsername = username ? String(username).trim() : undefined;
    const existing = await User.findOne({
      $or: [
        ...(clerkId ? [{ clerkId: String(clerkId) }] : []),
        { email: normalizedEmail },
        ...(trimmedUsername ? [{ username: trimmedUsername }] : []),
      ],
    });

    if (loginMethod === 'LOCAL_REGISTER' && existing && existing.passwordHash) {
      return res.status(409).json({
        message: 'An EV Owner with this email or username already exists. Please sign in with Owner Login.',
      });
    }

    const passwordHash = password ? await bcrypt.hash(String(password), 10) : undefined;

    let userDoc;
    if (existing) {
      if (clerkId && !existing.clerkId) existing.clerkId = String(clerkId);
      if (username) existing.username = String(username);
      if (passwordHash) existing.passwordHash = passwordHash;
      if (vehicleModel) existing.vehicleModel = String(vehicleModel);
      if (vehicleBrand) existing.vehicleBrand = String(vehicleBrand);
      if (selectedEvModelId) existing.selectedEvModelId = String(selectedEvModelId);
      if (numberPlate) existing.numberPlate = String(numberPlate).toUpperCase();
      if (chargerRequirement) existing.chargerRequirement = String(chargerRequirement);
      if (ward) existing.ward = String(ward);
      await existing.save();
      userDoc = existing;
    } else {
      userDoc = await User.create({
        clerkId: clerkId ? String(clerkId) : undefined,
        username: username ? String(username) : normalizedEmail.split('@')[0],
        name: String(name).trim(),
        email: normalizedEmail,
        passwordHash,
        role: 'user',
        vehicleModel: vehicleModel || undefined,
        vehicleBrand: vehicleBrand || undefined,
        selectedEvModelId: selectedEvModelId || undefined,
        numberPlate: numberPlate ? String(numberPlate).toUpperCase() : undefined,
        chargerRequirement: chargerRequirement || undefined,
        ward: ward || undefined,
      });
    }

    let recordId: any = null;
    try {
      const loginRecord = await DriverLogin.create({
        clerkId: clerkId || userDoc.clerkId || String(userDoc._id),
        email: normalizedEmail,
        name: userDoc.name,
        vehicleModel: userDoc.vehicleModel || 'Not Selected',
        loginMethod: ['CLERK', 'EMAIL', 'DEV_BYPASS', 'LOCAL_REGISTER'].includes(loginMethod)
          ? loginMethod
          : 'CLERK',
        userAgent: req.headers?.['user-agent'] || 'Browser',
        timestamp: new Date(),
      });
      recordId = loginRecord._id;
    } catch {
      // Audit logging must not block user creation or sign-in
    }

    const role =
      userDoc.role === 'station_manager' || userDoc.role === 'MANAGER' || userDoc.role === 'ADMIN'
        ? 'station_manager'
        : 'user';

    const token = signAppToken({
      userId: String(userDoc._id),
      clerkId: userDoc.clerkId,
      email: userDoc.email,
      role,
    });

    return res.status(200).json({
      message: 'Driver login synced to MongoDB Atlas',
      token,
      user: {
        id: String(userDoc._id),
        clerkId: userDoc.clerkId,
        username: userDoc.username,
        name: userDoc.name,
        email: userDoc.email,
        role,
        selectedEvModelId: userDoc.selectedEvModelId,
        vehicleModel: userDoc.vehicleModel,
        vehicleBrand: userDoc.vehicleBrand,
        numberPlate: userDoc.numberPlate,
        chargerRequirement: userDoc.chargerRequirement,
        ward: userDoc.ward,
      },
      recordId,
    });
  } catch (error: any) {
    if (error?.code === 11000) {
      return res.status(409).json({
        message: 'An EV Owner with this email or username already exists. Please use Owner Login.',
      });
    }
    return res.status(500).json({ message: error?.message || 'Failed to sync driver login' });
  }
}

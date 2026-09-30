import mongoose, { Schema, Document } from 'mongoose';

export interface IBooking extends Document {
  bookingId?: string;
  userId: string;
  stationId: string;
  stationName: string;
  operator?: string;
  area?: string;
  pincode?: string;
  chargerType: string;
  portType?: string;
  startTime: Date;
  endTime: Date;
  timeSlot?: string;
  date?: string;
  vehicleModel?: string;
  batterySizeKwh?: number;
  chargerSpeedKw?: number;
  chargeRequirementPct?: number;
  status: 'PENDING' | 'CONFIRMED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  totalPrice: number;
  estimatedCost?: number;
  energyKwh: number;
  otp?: string;
  isOffPeak?: boolean;
  createdAt: Date;
}

const BookingSchema = new Schema<IBooking>({
  bookingId: { type: String },
  userId: { type: String, required: true },
  stationId: { type: String, required: true },
  stationName: { type: String, required: true },
  operator: { type: String, default: 'MPPKVVCL EV Network' },
  area: { type: String, default: 'Indore Urban' },
  pincode: { type: String, default: '452001' },
  chargerType: { type: String, required: true },
  portType: { type: String },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  timeSlot: { type: String },
  date: { type: String },
  vehicleModel: { type: String, default: 'Tata Nexon EV Max' },
  batterySizeKwh: { type: Number, default: 40.5 },
  chargerSpeedKw: { type: Number, default: 50 },
  chargeRequirementPct: { type: Number, default: 60 },
  status: { type: String, enum: ['PENDING', 'CONFIRMED', 'ACTIVE', 'COMPLETED', 'CANCELLED'], default: 'CONFIRMED' },
  totalPrice: { type: Number, required: true },
  estimatedCost: { type: Number },
  energyKwh: { type: Number, required: true },
  otp: { type: String },
  isOffPeak: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);

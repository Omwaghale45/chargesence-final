import mongoose, { Schema, Document } from 'mongoose';

export interface IStation extends Document {
  id: string;
  name: string;
  pincode: string;
  lat: number;
  lng: number;
  totalChargers: number;
  availableChargers: number;
  powerKw: number;
  basePrice: number;
  status: 'ONLINE' | 'OFFLINE' | 'BUSY';
  createdAt: Date;
}

const StationSchema = new Schema<IStation>({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  pincode: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  totalChargers: { type: Number, required: true },
  availableChargers: { type: Number, required: true },
  powerKw: { type: Number, required: true },
  basePrice: { type: Number, required: true },
  status: { type: String, enum: ['ONLINE', 'OFFLINE', 'BUSY'], default: 'ONLINE' },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Station || mongoose.model<IStation>('Station', StationSchema);

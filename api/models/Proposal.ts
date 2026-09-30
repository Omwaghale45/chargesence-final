import mongoose, { Schema, Document } from 'mongoose';

export interface IProposal extends Document {
  proposalId: string;
  title: string;
  pincodeId?: string;
  substationNode: string;
  targetArea: string;
  proposedCapacityKw: number;
  chargerCount: number;
  chargerTypes: string[];
  estimatedCostInr: number;
  estimatedRevenueInrPerMonth: number;
  annualV2gRevenueInr: number;
  paybackMonths: number;
  fiveYearProfitInr: number;
  status: 'PENDING' | 'APPROVED' | 'IN_REVIEW' | 'REJECTED';
  priorityScore: number;
  proposerName: string;
  proposerEmail?: string;
  proposerPhone?: string;
  solarIntegrationKw?: number;
  rationale?: string;
  createdAt: Date;
}

const ProposalSchema = new Schema<IProposal>({
  proposalId: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  pincodeId: { type: String },
  substationNode: { type: String, required: true },
  targetArea: { type: String, required: true },
  proposedCapacityKw: { type: Number, required: true },
  chargerCount: { type: Number, required: true },
  chargerTypes: { type: [String], default: ['CCS-2 60kW', 'Type-2 22kW'] },
  estimatedCostInr: { type: Number, required: true },
  estimatedRevenueInrPerMonth: { type: Number, required: true },
  annualV2gRevenueInr: { type: Number, default: 0 },
  paybackMonths: { type: Number, required: true },
  fiveYearProfitInr: { type: Number, required: true },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'IN_REVIEW', 'REJECTED'], default: 'PENDING' },
  priorityScore: { type: Number, default: 85 },
  proposerName: { type: String, required: true },
  proposerEmail: { type: String },
  proposerPhone: { type: String },
  solarIntegrationKw: { type: Number, default: 0 },
  rationale: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Proposal || mongoose.model<IProposal>('Proposal', ProposalSchema);

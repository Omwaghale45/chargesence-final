import connectToDatabase from '../_utils/db';
import Proposal from '../_models/Proposal';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  await connectToDatabase();

  if (req.method === 'GET') {
    try {
      const proposals = await Proposal.find().sort({ createdAt: -1 }).limit(100);
      return res.status(200).json({ success: true, count: proposals.length, data: proposals });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: 'Error fetching proposals', error: error.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const data = req.body;
      const proposalId = data.proposalId || `PROP-IND-${Date.now().toString().slice(-5)}`;

      const proposal = await Proposal.create({
        proposalId,
        title: data.title || 'Indore Smart Feeder EV Hub',
        pincodeId: data.pincodeId || '452001',
        substationNode: data.substationNode || 'Vijay Nagar SS-33kV',
        targetArea: data.targetArea || 'Vijay Nagar Commercial Corridor',
        proposedCapacityKw: Number(data.proposedCapacityKw) || 240,
        chargerCount: Number(data.chargerCount) || 4,
        chargerTypes: data.chargerTypes || ['CCS-2 60kW', 'Type-2 22kW'],
        estimatedCostInr: Number(data.estimatedCostInr) || 1850000,
        estimatedRevenueInrPerMonth: Number(data.estimatedRevenueInrPerMonth) || 142000,
        annualV2gRevenueInr: Number(data.annualV2gRevenueInr) || 68000,
        paybackMonths: Number(data.paybackMonths) || 14,
        fiveYearProfitInr: Number(data.fiveYearProfitInr) || 5200000,
        status: data.status || 'PENDING',
        priorityScore: Number(data.priorityScore) || 88,
        proposerName: data.proposerName || 'ChargeSense Engineering',
        proposerEmail: data.proposerEmail || 'ops@chargesense.ai',
        proposerPhone: data.proposerPhone || '+91 98765 43210',
        solarIntegrationKw: Number(data.solarIntegrationKw) || 50,
        rationale: data.rationale || 'High EV density corridor with surplus solar capacity during daytime.',
        createdAt: new Date()
      });

      return res.status(201).json({ success: true, message: 'Proposal recorded in MongoDB Atlas', data: proposal });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: 'Error creating proposal', error: error.message });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}

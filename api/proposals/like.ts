import connectToDatabase from '../_utils/db';
import Proposal from '../_models/Proposal';
import ProposalLike from '../_models/ProposalLike';
import { requireAuth } from '../_utils/auth';

export default async function handler(req: any, res: any) {
  await connectToDatabase();

  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const authUser = await requireAuth(req, res);
  if (!authUser) return;

  const { proposalId } = req.body ?? {};
  if (!proposalId) {
    return res.status(400).json({ message: 'proposalId is required' });
  }

  const userId = authUser.clerkId || authUser.userId;

  try {
    await ProposalLike.create({ proposalId: String(proposalId), userId });
    const updated = await Proposal.findOneAndUpdate(
      { proposalId: String(proposalId) },
      { $inc: { likesCount: 1 } },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    return res.status(200).json({
      proposalId,
      likesCount: (updated as any).likesCount,
      likedByMe: true,
    });
  } catch (error: any) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'You have already liked this proposal' });
    }
    return res.status(500).json({ message: 'Error liking proposal' });
  }
}

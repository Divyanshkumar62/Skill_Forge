import { Request, Response } from 'express';
import { getBadgeCabinet } from '../services/badge.service';

export const getMyBadges = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const cabinet = await getBadgeCabinet(userId);
    res.status(200).json(cabinet);
  } catch (error) {
    console.error('Error loading badge cabinet:', error);
    const message = error instanceof Error ? error.message : 'Internal server error';
    res.status(message === 'User not found' ? 404 : 500).json({ message });
  }
};

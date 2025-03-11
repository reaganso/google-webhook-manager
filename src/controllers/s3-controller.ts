import { Request, Response } from 'express';
import { getS3Config, s3Config } from '../services/s3-service';

const handleS3Config = async (req: Request, res: Response) => {
  const { userId, accountId, backToUrl } = req.session;

  if (!userId || !accountId || !backToUrl) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }

  const configured = await s3Config(req.body, userId, accountId);
  res.json({ message: configured ? 'Configured' : 'Failed to configure' });
};

const handleGetS3Config = async (req: Request, res: Response) => {
  const { accountId } = req.session;

  if (!accountId) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }

  const s3Config = await getS3Config(accountId);
  res.json({ s3Config });
};

export { handleS3Config, handleGetS3Config };

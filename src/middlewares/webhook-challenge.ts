import { NextFunction, Request, Response } from 'express';

const webhookChallenge = (req: Request, res: Response, next: NextFunction) => {
  if (req.body.challenge) {
    return res.status(200).send(req.body);
  }
  next();
};

export default webhookChallenge;

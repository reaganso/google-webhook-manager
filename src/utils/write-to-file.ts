import { RequestHandler } from 'express';
import logger from './logger';

const writeJsonToFile: RequestHandler = (req, res, next) => {
  // Convert the JSON object to a string
  const json = JSON.stringify(req.body, null, 2);
  logger.info(json);
  res.status(200).send(req.body);
};

export { writeJsonToFile };

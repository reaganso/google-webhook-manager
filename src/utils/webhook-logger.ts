import { RequestHandler } from 'express';
import logger from './logger';

// Logs the full payload for an incoming board webhook. We don't forward the
// payload anywhere yet, so for now we just log it and acknowledge the event.
const logWebhookPayload: RequestHandler = (req, res) => {
  const eventType = req.body?.event?.type ?? 'unknown';
  const payload = JSON.stringify(req.body, null, 2);

  logger.info(`Webhook received [${eventType}] on ${req.path}: ${payload}`);

  // =====================================================================
  // YOUR ENDPOINT GOES HERE
  // ---------------------------------------------------------------------
  // The full webhook payload is available on `req.body`. Add your custom
  // handling for this event below (e.g. forward to a queue, call an API,
  // write to a database). Each event type is routed here from
  // `src/routes/monday-route.ts`; branch on `eventType` if you need
  // per-event behavior.
  // =====================================================================

  res.status(200).json(req.body);
};

export { logWebhookPayload };

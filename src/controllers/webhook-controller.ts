import { RequestHandler } from 'express';
import logger from '../utils/logger';
import { forwardToExternalSystem } from '../services/forwarding-service';

// Handles an incoming board webhook from monday: logs it, acknowledges monday,
// then forwards the full payload to the outside system.
//
// Every monday webhook route in `monday-route.ts` ends in this handler. If you
// need to DO something with an event, the outbound delivery lives in
// `forwardToExternalSystem` (src/services/forwarding-service.ts) — start there.
const handleIncomingWebhook: RequestHandler = (req, res) => {
  const eventType = req.body?.event?.type ?? 'unknown';

  logger.info(
    `Webhook received [${eventType}] on ${req.path}: ${JSON.stringify(
      req.body,
      null,
      2
    )}`
  );

  // Acknowledge monday immediately so a slow or failing external system can't
  // cause monday to time out, retry, or disable the webhook.
  res.status(200).json(req.body);

  // Forward to the outside system after the ack (fire-and-forget).
  void forwardToExternalSystem(eventType, req.body);
};

export { handleIncomingWebhook };

import { RequestHandler } from 'express';
import axios from 'axios';
import logger from './logger';
import { EnvManager } from './env-manager';
import { webhookEventPaths } from '../constants/constants';

// How long to wait on the external system before giving up on a single
// forward attempt.
const FORWARD_TIMEOUT_MS = 10_000;

// Base URL of the outside system that ultimately consumes these payloads.
// The external system is expected to expose the SAME per-event paths this
// app uses (see `webhookEventPaths`), so the full destination is
// `<EXTERNAL_SYSTEM_URL><path-for-event>` (e.g. ".../create-item").
const getExternalSystemUrl = () =>
  new EnvManager().get('EXTERNAL_SYSTEM_URL') as string | undefined;

// Forwards a single webhook payload to the outside system. This is
// fire-and-forget: monday has already been acknowledged by the time this
// runs, so any failure here is logged but never bubbles back to monday
// (which would otherwise retry or disable the webhook).
const forwardToExternalSystem = async (eventType: string, payload: unknown) => {
  const baseUrl = getExternalSystemUrl();
  if (!baseUrl) {
    logger.info(
      `EXTERNAL_SYSTEM_URL not set; skipping forward for [${eventType}].`
    );
    return;
  }

  const path = webhookEventPaths[eventType];
  if (!path) {
    logger.error(
      `No external path mapped for event type [${eventType}]; not forwarding.`
    );
    return;
  }

  const destination = `${baseUrl.replace(/\/$/, '')}${path}`;
  try {
    // TODO (auth discovery): the outside system's auth scheme is not yet known
    // (bearer token, API key header, HMAC signature, mTLS, etc.). Add the
    // required credentials/headers here once confirmed, and document the new
    // secret/env var in the README. Currently sent with no auth.
    await axios.post(destination, payload, { timeout: FORWARD_TIMEOUT_MS });
    logger.info(`Forwarded [${eventType}] to ${destination}.`);
  } catch (error) {
    logger.error(
      `Failed to forward [${eventType}] to ${destination}: ${
        (error as Error).message
      }`
    );
  }
};

// Receives an incoming board webhook from monday, acknowledges it, and
// forwards the full payload to the outside system's matching POST endpoint.
const logWebhookPayload: RequestHandler = (req, res) => {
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

  // =====================================================================
  // FORWARD TO THE OUTSIDE SYSTEM
  // ---------------------------------------------------------------------
  // The outside system exposes its own POST endpoint per event type. We POST
  // the raw monday payload (`req.body`) to `<EXTERNAL_SYSTEM_URL><event path>`.
  // To change where/how payloads are delivered, edit `forwardToExternalSystem`
  // above (e.g. add auth headers, transform the body, or route specific event
  // types to different destinations).
  // =====================================================================
  void forwardToExternalSystem(eventType, req.body);
};

export { logWebhookPayload, forwardToExternalSystem };

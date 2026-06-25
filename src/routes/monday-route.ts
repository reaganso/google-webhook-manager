import { Router } from 'express';
import jwt from 'jsonwebtoken';
import {
  clientAuth,
  exchangeAuthorizationCodeForToken,
  checkOAuthToken,
  authenticationMiddleware,
} from '../middlewares/authentication';
import webhookChallenge from '../middlewares/webhook-challenge';
import logger from '../utils/logger';
import {
  handleGetAllBoardsOnAccount,
  handleGetAllWebhooksOnBoard,
  handleDeleteWebhook,
  handleCreateWebhookAuthed,
} from '../controllers/monday-controller';
import { getSecret } from '../utils/secrets-manager';
import { EnvManager } from '../utils/env-manager';
import { handleIncomingWebhook } from '../controllers/webhook-controller';

import { secureStorageDelete } from '../utils/secure-storage';

const router = Router();

router.post('/api/monday/oauth-flow', clientAuth, checkOAuthToken);

router.get('/oauth/callback', async (req, res) => {
  const { code, state: token } = req.query;
  const clientSecret = getSecret('CLIENT_SECRET');
  const decodedToken = jwt.verify(token as string, clientSecret as string);
  const { user_id, account_id, slug } = (decodedToken as jwt.JwtPayload)
    .dat as {
    account_id: string;
    user_id: string;
    slug: string;
  };

  try {
    // Exchange authorization code for access token here
    await exchangeAuthorizationCodeForToken(
      code,
      user_id,
      clientSecret as string
    );

    // After successful token retrieval, redirect the user to the main screen
    const liveUrl = new EnvManager().get('LIVE_URL') + '/view';
    res.redirect(liveUrl);
  } catch (error) {
    // Handle error cases
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

//get LIVE URL for the FE
router.get('/live-url', async (req, res) => {
  res.status(200).send({ url: new EnvManager().get('LIVE_URL') });
});

if (process.env.NODE_ENV === 'development') {
  // Uninstall endpoint to delete oauth token only for testing purposes
  // On a DRAFT ONLY app, you can add the env variable NODE_ENV=development but you have to fully
  // rebuild, redploy the app and remove the env variable to unexspose this endpoint
  router.post('/delete-oauth-token', async (req, res) => {
    const { user_id } = req.body;
    try {
      await secureStorageDelete(`${user_id}-token`);
      return res.status(200).send({ success: true });
    } catch (err) {
      logger.error((err as Error).message);
      return res.status(500).send({ message: 'Error deleting Oauth token' });
    }
  });
}

router.get('/get-all-boards', clientAuth, handleGetAllBoardsOnAccount);

// Webhook routes

router.get(
  '/get-all-webhooks-on-board/:boardId/:appWebhooksOnly',
  clientAuth,
  handleGetAllWebhooksOnBoard
);

router.post('/create-webhook', clientAuth, handleCreateWebhookAuthed);

router.delete('/delete-webhook/:webhookId', clientAuth, handleDeleteWebhook);

// The 3 types of webhook events that can be received from monday.com
// authed webhooks when the authentication is decoded will provide the userID of the user who created the webhook, the accountID of the account the webhook
// it will not provide the backtoURl or slug
//
// Every webhook route below ends in `handleIncomingWebhook`
// (src/controllers/webhook-controller.ts), which acknowledges monday and then
// forwards the payload to the OUTSIDE SYSTEM. That external system exposes its
// own POST endpoint per event type, reached at `<EXTERNAL_SYSTEM_URL><event path>`
// (paths defined in src/constants/constants.ts). To change where/how payloads
// are delivered, edit `forwardToExternalSystem` in
// src/services/forwarding-service.ts.
router.post(
  '/create-update',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/delete-update',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/edit-update',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/change-column-value',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/change-status-column-value',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/change-subitem-column-value',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/change-name',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/create-item',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/item-archived',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/item-deleted',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/item-moved-to-any-group',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/item-restored',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/create-subitem',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/change-subitem-name',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/move-subitem',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/subitem-archived',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/subitem-deleted',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/create-column',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

router.post(
  '/create-subitem-update',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

// change_specific_column_value
router.post(
  '/change-specific-column-value',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

// item_moved_to_specific_group
router.post(
  '/item-moved-to-specific-group',
  webhookChallenge,
  authenticationMiddleware,
  handleIncomingWebhook
);

export default router;

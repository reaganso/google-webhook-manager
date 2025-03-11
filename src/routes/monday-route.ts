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
  handleCreateUpdate,
  handleDeleteUpdate,
  handleEditUpdate,
} from '../controllers/monday-controller';
import { getSecret } from '../utils/secrets-manager';
import { EnvManager } from '../utils/env-manager';
import { writeJsonToFile } from '../utils/write-to-file';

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
      account_id,
      slug,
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
    const { user_id, account_id, slug } = req.body;
    try {
      await secureStorageDelete(`${user_id}-${account_id}-${slug}`);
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
router.post(
  '/create-update',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/delete-update',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/edit-update',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/change-column-value',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/change-status-column-value',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/change-subitem-column-value',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/change-name',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/create-item',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/item-archived',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/item-deleted',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/item-moved-to-any-group',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/item-restored',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/create-subitem',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/change-subitem-name',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/move-subitem',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/subitem-archived',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/subitem-deleted',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/create-column',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

router.post(
  '/create-subitem-update',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

// change_specific_column_value
router.post(
  '/change-specific-column-value',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

// item_moved_to_specific_group
router.post(
  '/item-moved-to-specific-group',
  webhookChallenge,
  authenticationMiddleware,
  writeJsonToFile
);

export default router;

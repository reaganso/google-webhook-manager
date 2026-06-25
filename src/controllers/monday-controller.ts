import { Request, Response } from 'express';
import {
  getAllBoardsOnAccount,
  getAllWebhooksOnBoard,
  deleteWebhook,
  createWebhookOnBoardAuthed,
} from '../services/monday-service';
import { webhookEventPaths } from '../constants/constants';
import errorHandler from '../utils/error-handler';
import { EnvManager } from '../utils/env-manager';

const handleGetAllBoardsOnAccount = async (req: Request, res: Response) => {
  try {
    const oauthTokenFromSecureStorage = req.session.token;

    if (!oauthTokenFromSecureStorage) {
      return res.status(500).json({ error: 'Error getting OAuth token' });
    }

    const allBoards = await getAllBoardsOnAccount(
      oauthTokenFromSecureStorage as string
    );

    allBoards.forEach((board: any) => {
      board.url = `https://${req.session.backToUrl}.monday.com/boards/${board.id}`;
    });

    return res.status(200).send(allBoards);
  } catch (err) {
    errorHandler(err, res, 'Error getting all boards on account');
  }
};

const handleGetAllWebhooksOnBoard = async (req: Request, res: Response) => {
  const oauthTokenFromSecureStorage = req.session.token;
  try {
    if (!oauthTokenFromSecureStorage) {
      return res.status(500).json({ error: 'Error getting OAuth token' });
    }

    if (!req.params.boardId || req.params.appWebhooksOnly === undefined) {
      return res.status(400).json({ error: 'Missing board ID' });
    }

    const allWebhooks = await getAllWebhooksOnBoard(
      oauthTokenFromSecureStorage as string,
      req.params.boardId,
      req.params.appWebhooksOnly === 'true'
    );

    res.status(200).send(allWebhooks);
  } catch (err) {
    errorHandler(err, res, 'Error getting all webhooks on board');
  }
};

const handleDeleteWebhook = async (req: Request, res: Response) => {
  const oauthTokenFromSecureStorage = req.session.token;
  try {
    if (!oauthTokenFromSecureStorage) {
      return res.status(500).json({ error: 'Error getting OAuth token' });
    }

    if (!req.params.webhookId) {
      return res.status(400).json({ error: 'Missing webhook ID' });
    }

    const response = await deleteWebhook(
      oauthTokenFromSecureStorage as string,
      req.params.webhookId
    );

    res.status(200).send(response);
  } catch (err) {
    errorHandler(err, res, 'Error deleting webhook');
  }
};

const handleCreateWebhookAuthed = async (req: Request, res: Response) => {
  // https://developer.monday.com/api-reference/reference/webhooks
  const token = req.session.token as string;
  const { boardId, eventType, config } = req.body;

  const path = webhookEventPaths[eventType];
  if (!path) {
    return res.status(400).json({ error: 'Invalid event type' });
  }

  if (!boardId) {
    return res.status(400).json({ error: 'Missing board ID' });
  }

  const liveUrl = new EnvManager().get('LIVE_URL');
  if (!liveUrl) {
    return res.status(500).json({ error: 'LIVE_URL is not configured' });
  }
  const url = `${liveUrl}${path}`;

  try {
    const response = await createWebhookOnBoardAuthed(
      boardId,
      eventType,
      url,
      token,
      config
    );
    res.status(200).send(response);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
};

export {
  handleGetAllBoardsOnAccount,
  handleGetAllWebhooksOnBoard,
  handleDeleteWebhook,
  handleCreateWebhookAuthed,
};

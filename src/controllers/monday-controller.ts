import { Request, Response } from 'express';
import {
  getAllBoardsOnAccount,
  getAllWebhooksOnBoard,
  deleteWebhook,
  createWebhookOnBoardAuthed,
  getUpdateAssets,
} from '../services/monday-service';
import { webhookURLS } from '../constants/constants';
import errorHandler from '../utils/error-handler';
import logger from '../utils/logger';
import { deleteFromS3, uploadToS3 } from '../services/s3-service';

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
  const url = webhookURLS[eventType];

  if (!url) {
    return res.status(400).json({ error: 'Invalid event type' });
  }

  if (!boardId) {
    return res.status(400).json({ error: 'Missing board ID' });
  }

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

const handleCreateUpdate = async (req: Request, res: Response) => {
  const token = req.session.token as string;

  // if replyId exists, it is a reply in the update and will also fire the edit update, it will be captured in the next webhook event for edit
  if (req.body.event.replyId) {
    return res.status(200).json({ message: 'Reply' });
  }
  try {
    const assets = await getUpdateAssets(token, req.body.event.updateId);

    if (!assets) {
      return res.status(200).json(req.body);
    }

    assets.forEach(async (asset: any) => {
      await uploadToS3(
        asset.public_url,
        req.session.userId,
        req.session.accountId,
        req.body.event.updateId,
        req.body.event.boardId,
        asset.name
      );
    });

    return res.status(200).json(req.body);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
};

const handleDeleteUpdate = async (req: Request, res: Response) => {
  try {
    await deleteFromS3(
      req.session.userId,
      req.session.accountId,
      req.body.event.boardId,
      req.body.event.updateId
    );

    return res.status(200).json(req.body);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
};

const handleEditUpdate = async (req: Request, res: Response) => {
  const token = req.session.token as string;
  try {
    const assets = await getUpdateAssets(token, req.body.event.updateId);

    if (!assets) {
      return res.status(200).json(req.body);
    }

    assets.forEach(async (asset: any) => {
      await uploadToS3(
        asset.public_url,
        req.session.userId,
        req.session.accountId,
        req.body.event.updateId,
        req.body.event.boardId,
        asset.name
      );
    });

    return res.status(200).json(req.body);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
};

export {
  handleGetAllBoardsOnAccount,
  handleGetAllWebhooksOnBoard,
  handleDeleteWebhook,
  handleCreateWebhookAuthed,
  handleCreateUpdate,
  handleDeleteUpdate,
  handleEditUpdate,
};

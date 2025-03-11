import { log } from 'console';
import { graphQLQueryManager } from '../utils/graphql-query-manager';
import logger from '../utils/logger';

const getAllBoardsOnAccount = async (oauthTokenFromSecureStorage: string) => {
  try {
    const query = `query {
      boards {
        id
        name
      }
    }`;

    const response = await graphQLQueryManager(
      oauthTokenFromSecureStorage,
      query
    );
    return response.boards;
  } catch (err) {
    throw new Error(err);
  }
};

const getAllWebhooksOnBoard = async (
  token: string,
  boardId: string,
  appWebhooksOnly: boolean = false
) => {
  try {
    const query = `query ($boardId: ID!, $appWebhooksOnly: Boolean) {
          webhooks (board_id: $boardId, app_webhooks_only: $appWebhooksOnly) {
            id
            event
            board_id
            config
         }
        }
      `;
    const variables = { boardId, appWebhooksOnly };
    const response = await graphQLQueryManager(token, query, variables);

    return response.webhooks;
  } catch (err) {
    throw new Error(err);
  }
};

const deleteWebhook = async (token: string, webhookId: string) => {
  try {
    const query = `mutation ($webhookId: ID!) {
          delete_webhook (id: $webhookId) {
            id
          }
        }
      `;
    const variables = { webhookId };
    const response = await graphQLQueryManager(token, query, variables);

    return response.delete_webhook;
  } catch (err) {
    throw new Error(err);
  }
};

const createWebhookOnBoardAuthed = async (
  boardId: string,
  event: string,
  url: string,
  token: string,
  config?: any
) => {
  try {
    var query = '';

    if (config) {
      query = `mutation ($boardId: ID!, $event: WebhookEventType!, $url: String!, $config: JSON!) {
            create_webhook (board_id: $boardId, url: $url, event: $event config: $config) {
              id
              board_id
            }
          }`;

      logger.info(query + ' ' + config);
    } else {
      query = `mutation ($boardId: ID!, $event: WebhookEventType!, $url: String!) {
            create_webhook (board_id: $boardId, event: $event, url: $url) {
              id
              board_id
            }
          }`;
    }

    const variables = config
      ? { boardId, event, url, config: JSON.stringify(config) }
      : { boardId, event, url };
    const response = await graphQLQueryManager(token, query, variables);
    return response;
  } catch (err) {
    throw new Error(err);
  }
};

const getUpdateAssets = async (token: string, updateId: string) => {
  try {
    const query = `
          query ($updateId: ID!) {
            updates (ids: [$updateId]) {
              assets {
                public_url
                name
                file_size
                url
              }
            }
          }
        `;
    const variables = { updateId };
    const response = await graphQLQueryManager(token, query, variables);

    return response.updates[0].assets;
  } catch (err) {
    throw new Error(err);
  }
};

export {
  getAllBoardsOnAccount,
  getAllWebhooksOnBoard,
  deleteWebhook,
  createWebhookOnBoardAuthed,
  getUpdateAssets,
};

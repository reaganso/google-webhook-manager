import { graphQLQueryManager } from '../utils/graphql-query-manager';
import logger from '../utils/logger';

const getAllBoardsOnAccount = async (oauthTokenFromSecureStorage: string) => {
  try {
    // Monday returns a single page of boards (default 25). Page through the
    // API until we've collected every board so the client can search/paginate
    // the full set. The MAX_PAGES guard prevents a runaway loop.
    const PAGE_SIZE = 100;
    const MAX_PAGES = 200;
    const query = `query ($limit: Int!, $page: Int!) {
      boards (limit: $limit, page: $page) {
        id
        name
      }
    }`;

    const allBoards: any[] = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
      const response = await graphQLQueryManager(
        oauthTokenFromSecureStorage,
        query,
        { limit: PAGE_SIZE, page }
      );

      const batch = response.boards ?? [];
      allBoards.push(...batch);

      // A short page means we've reached the end.
      if (batch.length < PAGE_SIZE) {
        break;
      }
    }

    return allBoards;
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

export {
  getAllBoardsOnAccount,
  getAllWebhooksOnBoard,
  deleteWebhook,
  createWebhookOnBoardAuthed,
};

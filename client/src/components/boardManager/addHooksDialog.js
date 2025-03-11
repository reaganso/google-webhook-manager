import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import axiosInstance from '../../utility/axios';

import mondaySdk from 'monday-sdk-js';
const monday = mondaySdk();

export default function FormDialog({ open, handleClose, boardId, webhooks }) {
  const createWebhook = async (eventType, config) => {
    const sessionToken = await monday.get('sessionToken');
    var body = {
      boardId: parseInt(boardId),
      eventType,
    };

    if (config) {
      body = {
        ...body,
        config,
      };
    }

    const response = await axiosInstance.post(`/create-webhook`, body, {
      headers: { authorization: sessionToken.data },
    });
    console.log(response);
  };

  return (
    <React.Fragment>
      <Dialog
        open={open}
        onClose={handleClose}
        PaperProps={{
          component: 'form',
          onSubmit: () => {
            handleClose();
          },
          style: { padding: '20px', borderRadius: '10px' },
        }}
      >
        <DialogTitle style={{ textAlign: 'center', fontWeight: 'bold' }}>
          Subscribe
        </DialogTitle>
        <DialogContent>
          <DialogContentText style={{ marginBottom: '20px' }}>
            Configure the type of webhooks you want to attach to the board.
          </DialogContentText>

          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}
          >
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <p style={{ marginBottom: '10px' }}>
                When an update is EDITED with a file attachment, send it to the
                configured S3 bucket. This could end up being a duplicate of the
                file.
              </p>
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('edit_update');
                }}
              >
                Edit Update
              </Button>
              {/* Show a webhook already exist for this type */}
              {webhooks &&
                webhooks.find((webhook) => webhook.event === 'edit_update') && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <p style={{ marginBottom: '10px' }}>
                When an update is CREATED with a file attachment, send it to the
                configured S3 bucket.
              </p>
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('create_update');
                }}
              >
                Create Update
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'create_update'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <p style={{ marginBottom: '10px' }}>
                When an update is DELETED with a file attachment, DELETE the
                file in the configured S3 bucket.
              </p>
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('delete_update');
                }}
              >
                Delete Update
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'delete_update'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('change_name');
                }}
              >
                Change Name
              </Button>
              {webhooks &&
                webhooks.find((webhook) => webhook.event === 'change_name') && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('create_item');
                }}
              >
                Create Item
              </Button>
              {webhooks &&
                webhooks.find((webhook) => webhook.event === 'create_item') && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* item_archived */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('item_archived');
                }}
              >
                Item Archived
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'item_archived'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* item_deleted */}

            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('item_deleted');
                }}
              >
                Item Deleted
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'item_deleted'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* item_moved_to_any_group */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('item_moved_to_any_group');
                }}
              >
                Item Moved
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'item_moved_to_any_group'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* item_restored */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('item_restored');
                }}
              >
                Item Restored
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'item_restored'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* create_subitem */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('create_subitem');
                }}
              >
                Create Subitem
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'create_subitem'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* change_subitem_name */}

            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('change_subitem_name');
                }}
              >
                Change Subitem Name
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'change_subitem_name'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* move_subitem */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('move_subitem');
                }}
              >
                Move Subitem
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'move_subitem'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* subitem_archived */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('subitem_archived');
                }}
              >
                Subitem Archived
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'subitem_archived'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* subitem_deleted */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('subitem_deleted');
                }}
              >
                Subitem Deleted
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'subitem_deleted'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* create_column */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('create_column');
                }}
              >
                Create Column
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'create_column'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/*create_subitem_update */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('create_subitem_update');
                }}
              >
                Create Subitem Update
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'create_subitem_update'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* change_column_value */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('change_column_value');
                }}
              >
                Change Column Value
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'change_column_value'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* change_status_column_value */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('change_status_column_value', {
                    columnId: 'status_mkmwnxnk',
                    columnValue: { index: 1 },
                  });
                }}
              >
                Change Status Column Value
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'change_status_column_value'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* change_subitem_column_value */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('change_subitem_column_value');
                }}
              >
                Change Subitem Column Value
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'change_subitem_column_value'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/*  change_specific_column_value */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('change_specific_column_value', {
                    columnId: 'person',
                  });
                }}
              >
                Change Specific Column Value
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'change_specific_column_value'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>

            {/* item_moved_to_specific_group */}
            <div
              style={{
                padding: '10px',
                border: '1px solid #ccc',
                borderRadius: '5px',
              }}
            >
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  createWebhook('item_moved_to_specific_group', {
                    groupId: 'topics',
                  });
                }}
              >
                Item Moved to Specific Group
              </Button>
              {webhooks &&
                webhooks.find(
                  (webhook) => webhook.event === 'item_moved_to_specific_group'
                ) && (
                  <p style={{ color: 'green', marginTop: '10px' }}>
                    Webhook already exists for this type
                  </p>
                )}
            </div>
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="secondary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}

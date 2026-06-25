import { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import CircularProgress from '@mui/material/CircularProgress';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import axiosInstance from '../../utility/axios';

import mondaySdk from 'monday-sdk-js';
const monday = mondaySdk();

// Every webhook type the app can subscribe to, with a short description.
// Some types require a `config` payload (column/group targeting).
const WEBHOOK_TYPES = [
  {
    event: 'create_update',
    label: 'Create Update',
    description: 'When an update (post) is created on an item.',
  },
  {
    event: 'edit_update',
    label: 'Edit Update',
    description: 'When an existing update is edited.',
  },
  {
    event: 'delete_update',
    label: 'Delete Update',
    description: 'When an update is deleted from an item.',
  },
  {
    event: 'create_item',
    label: 'Create Item',
    description: 'When a new item is added to the board.',
  },
  {
    event: 'change_name',
    label: 'Change Name',
    description: "When an item's name is changed.",
  },
  {
    event: 'item_archived',
    label: 'Item Archived',
    description: 'When an item is archived.',
  },
  {
    event: 'item_deleted',
    label: 'Item Deleted',
    description: 'When an item is deleted.',
  },
  {
    event: 'item_restored',
    label: 'Item Restored',
    description: 'When an archived or deleted item is restored.',
  },
  {
    event: 'item_moved_to_any_group',
    label: 'Item Moved (Any Group)',
    description: 'When an item is moved to any group.',
  },
  {
    event: 'item_moved_to_specific_group',
    label: 'Item Moved (Specific Group)',
    description: 'When an item is moved into a specific group (here: "topics").',
    config: { groupId: 'topics' },
  },
  {
    event: 'change_column_value',
    label: 'Change Column Value',
    description: "When any column's value changes on an item.",
  },
  {
    event: 'change_specific_column_value',
    label: 'Change Specific Column',
    description: 'When a specific column changes (here: the "person" column).',
    config: { columnId: 'person' },
  },
  {
    event: 'change_status_column_value',
    label: 'Change Status Column',
    description: 'When a status column changes to a set value (configured here).',
    config: { columnId: 'status_mkmwnxnk', columnValue: { index: 1 } },
  },
  {
    event: 'create_column',
    label: 'Create Column',
    description: 'When a new column is created on the board.',
  },
  {
    event: 'create_subitem',
    label: 'Create Subitem',
    description: 'When a subitem is created under an item.',
  },
  {
    event: 'change_subitem_name',
    label: 'Change Subitem Name',
    description: "When a subitem's name is changed.",
  },
  {
    event: 'change_subitem_column_value',
    label: 'Change Subitem Column',
    description: "When a subitem's column value changes.",
  },
  {
    event: 'move_subitem',
    label: 'Move Subitem',
    description: 'When a subitem is moved.',
  },
  {
    event: 'subitem_archived',
    label: 'Subitem Archived',
    description: 'When a subitem is archived.',
  },
  {
    event: 'subitem_deleted',
    label: 'Subitem Deleted',
    description: 'When a subitem is deleted.',
  },
  {
    event: 'create_subitem_update',
    label: 'Create Subitem Update',
    description: 'When an update is created on a subitem.',
  },
];

const cardStyle = {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: '6px',
  padding: '10px',
  border: '1px solid #e0e0e0',
  borderRadius: '6px',
};

export default function FormDialog({
  open,
  handleClose,
  boardId,
  webhooks,
  onCreated,
  onError,
}) {
  const [successMessage, setSuccessMessage] = useState('');
  // Tracks the event currently being subscribed to so we can block duplicate
  // clicks while the create request is in flight.
  const [pendingEvent, setPendingEvent] = useState(null);

  // Clear the success banner each time the dialog is (re)opened.
  useEffect(() => {
    if (open) setSuccessMessage('');
  }, [open]);

  const createWebhook = async ({ event, label, config }) => {
    // Guard against rapid double-clicks before the disabled state applies.
    if (pendingEvent) return;
    setPendingEvent(event);
    try {
      const sessionToken = await monday.get('sessionToken');
      const body = { boardId: parseInt(boardId), eventType: event };
      if (config) body.config = config;

      await axiosInstance.post(`/create-webhook`, body, {
        headers: { authorization: sessionToken.data },
      });

      setSuccessMessage(`Subscribed to "${label}" successfully.`);

      // Refresh the list so the new webhook shows up immediately.
      if (onCreated) {
        await onCreated();
      }
    } catch (error) {
      console.error(error);
      if (onError) {
        onError('Could not create the webhook. Please try again.');
      }
    } finally {
      setPendingEvent(null);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle style={{ textAlign: 'center', fontWeight: 'bold' }}>
        Subscribe to Webhooks
      </DialogTitle>
      <DialogContent dividers>
        <DialogContentText style={{ marginBottom: '12px', fontSize: '0.9rem' }}>
          Choose the events you want to attach to this board. Each event's
          payload is logged by the server.
        </DialogContentText>

        {successMessage && (
          <div
            style={{
              background: '#e6f4ea',
              color: '#1e7e34',
              border: '1px solid #b7e1c1',
              borderRadius: '6px',
              padding: '8px 12px',
              marginBottom: '12px',
              fontSize: '0.9rem',
            }}
          >
            {successMessage}
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '10px',
          }}
        >
          {WEBHOOK_TYPES.map((type) => {
            const exists = webhooks?.some((w) => w.event === type.event);
            const isPending = pendingEvent === type.event;
            // While any request is in flight, block the others too so only one
            // subscription is created at a time.
            const isDisabled = exists || pendingEvent !== null;
            return (
              <div key={type.event} style={cardStyle}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    {type.label}
                  </div>
                  <p
                    style={{
                      margin: '4px 0 0',
                      fontSize: '0.78rem',
                      color: '#666',
                    }}
                  >
                    {type.description}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Button
                    size="small"
                    variant={exists ? 'outlined' : 'contained'}
                    color={exists ? 'success' : 'primary'}
                    disabled={isDisabled}
                    startIcon={
                      isPending ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : exists ? (
                        <CheckIcon />
                      ) : (
                        <AddIcon />
                      )
                    }
                    sx={{ textTransform: 'none', borderRadius: '6px' }}
                    onClick={() => createWebhook(type)}
                  >
                    {exists
                      ? 'Subscribed'
                      : isPending
                        ? 'Subscribing…'
                        : 'Subscribe'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </DialogContent>
      <DialogActions>
        <Button
          onClick={handleClose}
          variant="outlined"
          color="inherit"
          sx={{ textTransform: 'none', borderRadius: '6px' }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

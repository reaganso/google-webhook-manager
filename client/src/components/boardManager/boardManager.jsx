import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import TablePagination from '@mui/material/TablePagination';
import TextField from '@mui/material/TextField';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

import axiosInstance from '../../utility/axios';
import mondaySdk from 'monday-sdk-js';
import { Button } from '@mui/material';
import { ErrorToast, SuccessToast } from '../../utility/ErrorDisplay';

import Switch from '@mui/material/Switch';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import FormDialog from './addHooksDialog';
const monday = mondaySdk();

const OnOffSwitch = styled((props) => (
  <Switch focusVisibleClassName=".Mui-focusVisible" disableRipple {...props} />
))(({ theme }) => ({
  width: 42,
  height: 26,
  padding: 0,
  '& .MuiSwitch-switchBase': {
    padding: 0,
    margin: 2,
    transitionDuration: '300ms',
    '&.Mui-checked': {
      transform: 'translateX(16px)',
      color: '#fff',
      '& + .MuiSwitch-track': {
        backgroundColor: '#65C466',
        opacity: 1,
        border: 0,
        ...theme.applyStyles('dark', {
          backgroundColor: '#2ECA45',
        }),
      },
      '&.Mui-disabled + .MuiSwitch-track': {
        opacity: 0.5,
      },
    },
    '&.Mui-focusVisible .MuiSwitch-thumb': {
      color: '#33cf4d',
      border: '6px solid #fff',
    },
    '&.Mui-disabled .MuiSwitch-thumb': {
      color: theme.palette.grey[100],
      ...theme.applyStyles('dark', {
        color: theme.palette.grey[600],
      }),
    },
    '&.Mui-disabled + .MuiSwitch-track': {
      opacity: 0.7,
      ...theme.applyStyles('dark', {
        opacity: 0.3,
      }),
    },
  },
  '& .MuiSwitch-thumb': {
    boxSizing: 'border-box',
    width: 22,
    height: 22,
  },
  '& .MuiSwitch-track': {
    borderRadius: 26 / 2,
    backgroundColor: '#E9E9EA',
    opacity: 1,
    transition: theme.transitions.create(['background-color'], {
      duration: 500,
    }),
    ...theme.applyStyles('dark', {
      backgroundColor: '#39393D',
    }),
  },
}));

// Defined at module scope (not nested inside BoardManager) so that parent
// re-renders — e.g. when a toast message updates — don't remount each row and
// reset its local `open`/`webhooks` state, which would collapse an expanded
// board.
function BoardRow({ row, getAllWebhooksOnBoard, setSuccessMessage, setErrorMessage }) {
  const [open, setOpen] = useState(false);
  const [webhooks, setWebhooks] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  // Re-fetch the webhook list so the table reflects the latest state after
  // a create/delete, or when the user manually refreshes.
  const refreshWebhooks = async () => {
    const hooks = await getAllWebhooksOnBoard(row.id);
    setWebhooks(hooks);
  };

  const deleteWebhook = async (webhookId) => {
    try {
      const sessionToken = await monday.get('sessionToken');
      const response = await axiosInstance.delete(
        `/delete-webhook/${webhookId}`,
        {
          headers: { authorization: sessionToken.data },
        }
      );

      if (response.status === 200) {
        setSuccessMessage('Webhook deleted successfully.');
        await refreshWebhooks();
      }
    } catch (error) {
      console.error(error);
      setErrorMessage('Could not delete the webhook. Please try again.');
    }
  };

  return (
    <>
      <FormDialog
        open={openDialog}
        handleClose={() => setOpenDialog(false)}
        boardId={row.id}
        webhooks={webhooks}
        onCreated={refreshWebhooks}
        onError={setErrorMessage}
      />
      <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell sx={{ width: 48 }}>
          <IconButton
            aria-label="expand row"
            size="small"
            onClick={() => {
              setOpen((prevOpen) => !prevOpen);
              if (!open) {
                refreshWebhooks();
              }
            }}
          >
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell component="th" scope="row" sx={{ fontSize: '0.8rem' }}>
          <a href={row.url} target="_blank" rel="noreferrer">
            {row.name}
          </a>
        </TableCell>
        <TableCell align="right" sx={{ fontSize: '0.75rem', color: '#888' }}>
          {row.id}
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={3}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center', mb: 1 }}
              >
                <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
                  Webhooks
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  color="primary"
                  startIcon={<AddIcon />}
                  sx={{ textTransform: 'none', borderRadius: '6px' }}
                  onClick={() => setOpenDialog(true)}
                >
                  Add
                </Button>
              </Stack>
              <Table size="small" aria-label="webhooks">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontSize: '0.75rem' }}>Type</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem' }}>Config</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem' }} align="left">
                      Id
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.75rem' }} align="left">
                      Delete
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {webhooks?.length > 0
                    ? webhooks.map((webhook) => (
                        <TableRow key={webhook.id}>
                          <TableCell sx={{ fontSize: '0.75rem' }}>
                            {webhook.event}
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.75rem' }}>
                            {webhook.config}
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.75rem' }} align="left">
                            {webhook.id}
                          </TableCell>
                          <TableCell align="left">
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<DeleteOutlineIcon />}
                              sx={{ textTransform: 'none', borderRadius: '6px' }}
                              onClick={() => deleteWebhook(webhook.id)}
                            >
                              Delete
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    : webhooks?.length === 0
                      ? 'No webhooks found'
                      : 'Loading...'}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

const BoardManager = () => {
  const [showOnlyWebhooksFromThisApp, setShowOnlyWebhooksFromThisApp] =
    useState(true);
  const [boards, setBoards] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const getAllBoards = async () => {
    try {
      const sessionToken = await monday.get('sessionToken');
      const response = await axiosInstance.get('/get-all-boards', {
        headers: { authorization: sessionToken.data },
      });

      setBoards(response.data);
    } catch (error) {
      console.error(error);
      setErrorMessage('Could not load boards. Please try again.');
    }
  };

  useEffect(() => {
    getAllBoards();
  }, []);

  const getAllWebhooksOnBoard = async (boardId) => {
    try {
      const sessionToken = await monday.get('sessionToken');
      const response = await axiosInstance.get(
        `/get-all-webhooks-on-board/${boardId}/${showOnlyWebhooksFromThisApp}`,
        {
          headers: { authorization: sessionToken.data },
        }
      );

      return response.data;
    } catch (error) {
      console.error(error);
      setErrorMessage('Could not load webhooks for this board.');
      return [];
    }
  };

  const query = search.trim().toLowerCase();
  // Depth search runs across every board returned from the server, not just
  // the current page.
  const filteredBoards = query
    ? boards.filter(
        (b) =>
          b.name?.toLowerCase().includes(query) ||
          String(b.id).includes(query)
      )
    : boards;

  // Keep the current page in range as the filtered result set changes.
  const pageCount = Math.ceil(filteredBoards.length / rowsPerPage);
  const safePage = page < pageCount ? page : 0;
  const pagedBoards = filteredBoards.slice(
    safePage * rowsPerPage,
    safePage * rowsPerPage + rowsPerPage
  );

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(0);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <ErrorToast
        errorMessage={errorMessage}
        errorMessageSetter={setErrorMessage}
      />
      <SuccessToast
        successMessage={successMessage}
        successMessageSetter={setSuccessMessage}
      />

      <Stack
        direction="row"
        spacing={1}
        sx={{ alignItems: 'center', mb: 1, flexWrap: 'wrap' }}
      >
        <TextField
          size="small"
          placeholder="Search all boards by name or ID"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 200 }}
        />
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
          <Typography variant="caption">Show all webhooks</Typography>
          <OnOffSwitch
            checked={showOnlyWebhooksFromThisApp}
            onChange={(e) => setShowOnlyWebhooksFromThisApp(e.target.checked)}
          />
          <Typography variant="caption">Webhooks created by this app</Typography>
        </Stack>
      </Stack>

      {boards.length === 0 ? (
        <p>No boards found or api issue</p>
      ) : filteredBoards.length === 0 ? (
        <Typography variant="body2" sx={{ color: '#888', mt: 1 }}>
          No boards match "{search}".
        </Typography>
      ) : (
        <TableContainer
          component={Paper}
          sx={{
            border: '1px solid #ccc',
            borderRadius: '8px',
            boxShadow: '0 0 8px rgba(0, 0, 0, 0.08)',
          }}
        >
          <Table size="small" aria-label="collapsible table">
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 48 }} />
                <TableCell sx={{ fontSize: '0.8rem', fontWeight: 600 }}>
                  Board ({filteredBoards.length})
                </TableCell>
                <TableCell
                  align="right"
                  sx={{ fontSize: '0.8rem', fontWeight: 600 }}
                >
                  ID
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pagedBoards.map((row) => (
                <BoardRow
                  key={row.id}
                  row={row}
                  getAllWebhooksOnBoard={getAllWebhooksOnBoard}
                  setSuccessMessage={setSuccessMessage}
                  setErrorMessage={setErrorMessage}
                />
              ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={filteredBoards.length}
            page={safePage}
            onPageChange={(e, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[10, 25, 50, 100]}
            sx={{ '.MuiTablePagination-toolbar': { minHeight: 44 } }}
          />
        </TableContainer>
      )}
    </div>
  );
};

export default BoardManager;

import { React, useEffect, useState } from 'react';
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
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

import axiosInstance from '../../utility/axios';
import mondaySdk from 'monday-sdk-js';
import { Button } from '@mui/material';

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

const BoardManager = () => {
  const [showOnlyWebhooksFromThisApp, setShowOnlyWebhooksFromThisApp] =
    useState(true);
  const [boards, setBoards] = useState([]);

  const getAllBoards = async () => {
    try {
      const sessionToken = await monday.get('sessionToken');
      const response = await axiosInstance.get('/get-all-boards', {
        headers: { authorization: sessionToken.data },
      });

      setBoards(response.data);
    } catch (error) {
      console.error(error);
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
    }
  };

  // TODO: Refactor this into a separate component`
  function Row(props) {
    const { row } = props;
    const [open, setOpen] = useState(false);
    const [webhooks, setWebhooks] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);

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
          const hooks = await getAllWebhooksOnBoard(row.id);
          setWebhooks(hooks);
        }
      } catch (error) {
        console.error(error);
      }
    };

    return (
      <>
        <FormDialog
          open={openDialog}
          handleClose={() => setOpenDialog(false)}
          boardId={row.id}
          webhooks={webhooks}
        />
        <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
          <TableCell>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={() => {
                // First, toggle the state synchronously
                setOpen((prevOpen) => !prevOpen);

                // Then, if the current state is not open, fetch the webhooks
                if (!open) {
                  getAllWebhooksOnBoard(row.id).then((hooks) => {
                    setWebhooks(hooks);
                  });
                }
              }}
            >
              Manage Webhooks
              {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          </TableCell>
          <TableCell component="th" scope="row">
            <a href={row.url} target="_blank" rel="noreferrer">
              {' '}
              {row.name}
            </a>
          </TableCell>
          <TableCell align="right">{row.id}</TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Box sx={{ margin: 1 }}>
                <Typography variant="h6" gutterBottom component="div">
                  Webhooks{' '}
                  <Button onClick={() => setOpenDialog(true)}>
                    Add New S3 Webhooks
                  </Button>
                </Typography>
                <Table size="small" aria-label="purchases">
                  <TableHead>
                    <TableRow>
                      <TableCell>Type</TableCell>
                      <TableCell>Config</TableCell>
                      <TableCell align="left">Id</TableCell>
                      <TableCell align="left">Delete</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {webhooks?.length > 0
                      ? webhooks.map((webhook) => (
                          <TableRow key={webhook.id}>
                            <TableCell>{webhook.event}</TableCell>
                            <TableCell>{webhook.config}</TableCell>
                            <TableCell align="left">{webhook.id}</TableCell>
                            <TableCell align="left">
                              <Button
                                sx={{
                                  padding: 0,
                                  justifyContent: 'flex-start',
                                }}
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

  return (
    <div>
      {boards.length > 0 ? (
        <TableContainer
          component={Paper}
          sx={{
            maxWidth: '50wv',
            border: '1px solid #ccc',
            borderRadius: '8px',
            boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
          }}
        >
          <Table aria-label="collapsible table">
            <TableHead>
              <TableRow>
                <TableCell>
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: 'center' }}
                  >
                    <Typography>All Hooks</Typography>
                    <OnOffSwitch
                      defaultChecked
                      onChange={(e) =>
                        setShowOnlyWebhooksFromThisApp(e.target.checked)
                      }
                    />
                    <Typography>Only This App</Typography>
                  </Stack>
                </TableCell>
                <TableCell>Name (and link)</TableCell>
                <TableCell align="left">ID</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {boards.map((row) => (
                <Row key={row.name} row={row} />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <p>No boards found or api issue</p>
      )}
    </div>
  );
};

export default BoardManager;

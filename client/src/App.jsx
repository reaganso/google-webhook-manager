import { useState, useEffect } from 'react';
import React from 'react';
import './App.css';

import mondaySdk from 'monday-sdk-js';
import 'monday-ui-react-core/dist/main.css';
import axios from 'axios';

import OAuthRedirect from './utility/oauthRedirect';
import { ErrorBox } from './utility/ErrorDisplay';
import BoardManager from './components/boardManager/boardManager';

const monday = mondaySdk();
const App = () => {
  const [loaded, setLoaded] = useState(false);
  const [auth, setAuth] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState(false);

  const checkAuth = async () => {
    try {
      const sessionToken = await monday.get('sessionToken');
      const context = await monday.get('context');

      // Only admins are allowed to manage webhooks from the UI.
      setIsAdmin(Boolean(context?.data?.user?.isAdmin));

      const response = await axios.post(
        '/api/monday/oauth-flow',
        { context },
        { headers: { authorization: sessionToken.data } }
      );
      setAuth(response.data.authenticated);
      setLoaded(true);
    } catch (error) {
      console.error(error);
      setAuthError(error.stack);
      setAuth(false);
      setLoaded(true);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  if (!loaded) {
    return (
      <div className="App">
        {authError ? (
          <div className="errorDisplayForm">
            <ErrorBox title="Authentication Check Failed" text={authError} />
          </div>
        ) : (
          <div className="groupSortForm">Loading app...</div>
        )}
      </div>
    );
  }

  if (authError) {
    return (
      <div className="App" style={{ padding: 20 }}>
        <div className="errorDisplayForm">
          <ErrorBox title="Authentication Check Failed" text={authError} />
        </div>
      </div>
    );
  }

  if (!auth) {
    return (
      <div className="App" style={{ padding: 20 }}>
        <OAuthRedirect />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="App" style={{ padding: 20 }}>
        <div className="errorDisplayForm">
          <ErrorBox
            title="Admins only"
            text="You must be a Monday account admin to manage webhooks. Please contact an admin on your account."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="App" style={{ padding: 20 }}>
      <BoardManager />
    </div>
  );
};

export default App;

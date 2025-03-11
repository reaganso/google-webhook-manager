import { useState, useEffect } from 'react';
import React from 'react';
import './App.css';

import mondaySdk from 'monday-sdk-js';
import 'monday-ui-react-core/dist/main.css';
import axios from 'axios';

import OAuthRedirect from './utility/oauthRedirect';
import { ErrorBox } from './utility/ErrorDisplay';
import S3Config from './components/s3Config/s3Config';
import BoardManager from './components/boardManager/boardManager';

const monday = mondaySdk();
const App = () => {
  const [loaded, setLoaded] = useState(false);
  const [auth, setAuth] = useState(false);
  const [authError, setAuthError] = useState(false);

  const checkAuth = async () => {
    try {
      const sessionToken = await monday.get('sessionToken');
      const context = await monday.get('context');
      const response = await axios.post(
        '/api/monday/oauth-flow',
        { context },
        { headers: { authorization: sessionToken.data } }
      );
      console.log('auth response', response.data);
      setAuth(response.data.authenticated);
      setLoaded(true);
    } catch (error) {
      console.error(error);
      setAuthError(error.stack);
      setAuth(false);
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

  return (
    <div className="App" style={{ padding: 20 }}>
      {auth ? (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div>
            <S3Config />
          </div>
          <div>
            <BoardManager />
          </div>
        </div>
      ) : (
        <OAuthRedirect />
      )}
    </div>
  );
};

export default App;

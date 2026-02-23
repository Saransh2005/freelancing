import React, { useState, useCallback, useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';

import Auth from './pages/Auth/Auth';
import AgentDashboard from './pages/Agent/AgentDashboard';
import ClientDashboard from './pages/Client/ClientDashboard';
import Upload from './pages/Upload/Upload';
import EditJob from './pages/Agent/EditJob';
import Chat from './pages/Chat/Chat';
import Header from './shared/components/Header';
import { AuthContext } from './shared/context/auth-context';
import './App.css';

function App() {
  const [token, setToken] = useState(null);
  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState(null);
  const [userRole, setUserRole] = useState(null);

  const login = useCallback((uid, token, role, name) => {
    setToken(token);
    setUserId(uid);
    setUserName(name);
    setUserRole(role);
    localStorage.setItem(
      'userData',
      JSON.stringify({ userId: uid, token: token, role: role, userName: name })
    );
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUserId(null);
    setUserName(null);
    setUserRole(null);
    localStorage.removeItem('userData');
  }, []);

  useEffect(() => {
    const storedData = JSON.parse(localStorage.getItem('userData'));
    if (storedData && storedData.token) {
      login(storedData.userId, storedData.token, storedData.role, storedData.userName);
    }
  }, [login]);

  let routes;

  if (token) {
    if (userRole === 'agent') {
      routes = (
        <Switch>
          <Route path="/" exact>
            <AgentDashboard />
          </Route>
          <Route path="/upload" exact>
            <Upload />
          </Route>
          <Route path="/edit-job/:pid" exact>
            <EditJob />
          </Route>
          <Route path="/chat" exact>
            <Chat />
          </Route>
          <Redirect to="/" />
        </Switch>
      );
    } else {
      routes = (
        <Switch>
          <Route path="/" exact>
            <ClientDashboard />
          </Route>
          <Route path="/chat" exact>
            <Chat />
          </Route>
          <Redirect to="/" />
        </Switch>
      );
    }
  } else {
    routes = (
      <Switch>
        <Route path="/auth">
          <Auth />
        </Route>
        <Redirect to="/auth" />
      </Switch>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn: !!token,
        token: token,
        userId: userId,
        userName: userName,
        userRole: userRole,
        login: login,
        logout: logout
      }}
    >
      <Router>
        <Header />
        <main>{routes}</main>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;

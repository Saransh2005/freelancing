import { createContext } from 'react';

export const AuthContext = createContext({
    isLoggedIn: false,
    token: null,
    userId: null,
    userName: null,
    userRole: null,
    login: (uid, token, role, name) => { },
    logout: () => { }
});

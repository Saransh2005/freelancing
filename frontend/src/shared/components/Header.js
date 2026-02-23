import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/auth-context';
import './Header.css';

const Header = () => {
    const auth = useContext(AuthContext);

    return (
        <header className="main-header glass-panel">
            <div className="header-logo">
                <NavLink to="/">FREELANCE</NavLink>
            </div>
            <nav className="header-nav">
                <ul>
                    {auth.isLoggedIn && (
                        <>
                            <li>
                                <NavLink to="/" exact>
                                    Dashboard
                                </NavLink>
                            </li>
                            {auth.userRole === 'agent' && (
                                <li>
                                    <NavLink to="/upload">Post Job</NavLink>
                                </li>
                            )}
                            <li>
                                <NavLink to="/chat">Chat</NavLink>
                            </li>
                            <li>
                                <button onClick={auth.logout}>LOGOUT</button>
                            </li>
                        </>
                    )}
                    {!auth.isLoggedIn && (
                        <li>
                            <NavLink to="/auth">LOGIN</NavLink>
                        </li>
                    )}
                </ul>
            </nav>
        </header>
    );
};

export default Header;

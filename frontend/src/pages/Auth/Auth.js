import React, { useState, useContext } from 'react';
import { AuthContext } from '../../shared/context/auth-context';
import './Auth.css';

const Auth = () => {
    const auth = useContext(AuthContext);
    const [isLoginMode, setIsLoginMode] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [formState, setFormState] = useState({
        name: '',
        email: '',
        password: '',
        role: 'client'
    });

    const switchModeHandler = () => {
        setIsLoginMode(prevMode => !prevMode);
        setError(null);
    };

    const inputHandler = event => {
        const { name, value } = event.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const submitHandler = async event => {
        event.preventDefault();
        setLoading(true);
        setError(null);

        const url = isLoginMode
            ? 'http://localhost:5001/user/login'
            : 'http://localhost:5001/user/signup';

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(isLoginMode ? {
                    email: formState.email,
                    password: formState.password
                } : formState)
            });

            const responseData = await response.json();
            if (!response.ok) throw new Error(responseData.message || 'Auth failed');

            auth.login(responseData.userId, responseData.token, responseData.role, responseData.name);
        } catch (err) {
            setError(err.message || 'Something went wrong');
        }
        setLoading(false);
    };

    return (
        <div className="auth-page animate-fade">
            <div className="auth-card glass-panel animate-slide">
                <h2>{isLoginMode ? 'Welcome Back' : 'Create Account'}</h2>
                {error && <p className="error-text">{error}</p>}
                <form onSubmit={submitHandler}>
                    {!isLoginMode && (
                        <>
                            <div className="role-toggle">
                                <button
                                    type="button"
                                    className={formState.role === 'client' ? 'active' : ''}
                                    onClick={() => setFormState(p => ({ ...p, role: 'client' }))}
                                >
                                    Client
                                </button>
                                <button
                                    type="button"
                                    className={formState.role === 'agent' ? 'active' : ''}
                                    onClick={() => setFormState(p => ({ ...p, role: 'agent' }))}
                                >
                                    Agent
                                </button>
                            </div>
                            <input
                                type="text"
                                name="name"
                                placeholder="Full Name"
                                value={formState.name}
                                onChange={inputHandler}
                                required
                            />
                        </>
                    )}
                    <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        value={formState.email}
                        onChange={inputHandler}
                        required
                    />
                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formState.password}
                        onChange={inputHandler}
                        required
                    />
                    <button type="submit" disabled={loading}>
                        {loading ? 'Processing...' : (isLoginMode ? 'LOGIN' : 'SIGNUP')}
                    </button>
                </form>
                <button className="switch-btn" onClick={switchModeHandler}>
                    {isLoginMode ? 'New player? Create account' : 'Already have an account? Login'}
                </button>
            </div>
        </div>
    );
};

export default Auth;
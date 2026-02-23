import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../shared/context/auth-context';
import CommentSection from '../../shared/components/CommentSection';
import './AgentDashboard.css';

const AgentDashboard = () => {
    const auth = useContext(AuthContext);
    const [loadedUser, setLoadedUser] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState();

    useEffect(() => {
        const fetchUser = async () => {
            setIsLoading(true);
            try {
                const response = await fetch(`http://localhost:5001/user/${auth.userId}`);
                const responseData = await response.json();
                if (!response.ok) throw new Error(responseData.message);
                setLoadedUser(responseData.user);
            } catch (err) {
                setError(err.message);
            }
            setIsLoading(false);
        };
        if (auth.userId) fetchUser();
    }, [auth.userId]);

    const deleteHandler = async (pid) => {
        if (!window.confirm("Are you sure you want to delete this job?")) return;

        try {
            const response = await fetch(`http://localhost:5001/product/delete/${pid}`, {
                method: 'DELETE',
                headers: {
                    Authorization: 'Bearer ' + auth.token
                }
            });
            if (!response.ok) throw new Error("Delete failed");

            setLoadedUser(prev => ({
                ...prev,
                products: prev.products.filter(p => p.id !== pid)
            }));
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="agent-dashboard animate-fade">
            <div className="dashboard-header animate-slide">
                <div className="welcome-section">
                    <h1>Agent Command Center</h1>
                    <p>Manage your portfolio and connect with interested clients.</p>
                </div>
                <Link to="/upload" className="btn-primary">Post New Job</Link>
            </div>

            {isLoading && <div className="loading-spinner">Loading your jobs...</div>}
            {error && <div className="error-banner">{error}</div>}

            {!isLoading && loadedUser && (
                <div className="dashboard-content">
                    <div className="stats-grid">
                        <div className="stat-card glass-panel animate-fade" style={{ animationDelay: '0.1s' }}>
                            <span className="stat-label">Total Jobs</span>
                            <span className="stat-value">{loadedUser.products.length}</span>
                        </div>
                        <div className="stat-card glass-panel animate-fade" style={{ animationDelay: '0.2s' }}>
                            <span className="stat-label">Total Interest</span>
                            <span className="stat-value">
                                {loadedUser.products.reduce((acc, p) => acc + p.heartsUsers.length, 0)}
                            </span>
                        </div>
                    </div>

                    <h2 className="section-title">Your Active Postings</h2>
                    <div className="jobs-list">
                        {loadedUser.products.length === 0 ? (
                            <div className="empty-state">
                                <p>You haven't posted any jobs yet.</p>
                                <Link to="/upload">Create your first listing</Link>
                            </div>
                        ) : (
                            loadedUser.products.map((product, index) => (
                                <div key={product.id} className="job-item glass-panel animate-fade" style={{ animationDelay: `${0.3 + index * 0.1}s` }}>
                                    <div className="job-info">
                                        <h3>{product.productName}</h3>
                                        <p className="job-price">${product.price}</p>
                                        <p className="job-desc">{product.description.substring(0, 100)}...</p>
                                    </div>

                                    <div className="job-interest">
                                        <h4>Interested Clients ({product.heartsUsers.length})</h4>
                                        <div className="interest-avatars">
                                            {product.heartsUsers.length > 0 ? (
                                                product.heartsUsers.map(u => (
                                                    <div key={u.id} className="user-pill" title={u.email}>
                                                        {u.name}
                                                    </div>
                                                ))
                                            ) : (
                                                <span className="no-interest">No interest yet</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="job-actions">
                                        <Link to={`/edit-job/${product.id}`} className="btn-icon" title="Edit">
                                            ✏️
                                        </Link>
                                        <button onClick={() => deleteHandler(product.id)} className="btn-icon delete" title="Delete">
                                            🗑️
                                        </button>
                                    </div>
                                    <div className="job-comments-wrapper">
                                        <CommentSection productId={product.id} initialCount={0} />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AgentDashboard;

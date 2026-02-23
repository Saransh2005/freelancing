import React, { useContext, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/auth-context';
import CommentSection from './CommentSection';
import './ProductCard.css';

const ProductCard = (props) => {
    const { product, onInterestChange } = props;
    const auth = useContext(AuthContext);
    const [isLoading, setIsLoading] = useState(false);

    const hasInterested = product.heartsUsers.includes(auth.userId);

    const heartHandler = async () => {
        if (!auth.isLoggedIn) {
            alert("Please login to show interest!");
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch(`http://localhost:5001/product/heart/${product.id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: 'Bearer ' + auth.token
                },
                body: JSON.stringify({ userId: auth.userId })
            });

            if (!response.ok) throw new Error("Could not update interest");
            if (onInterestChange) onInterestChange();
        } catch (err) {
            alert(err.message);
        }
        setIsLoading(false);
    };


    return (
        <div className="product-card glass-panel animate-fade">
            <div className="product-card-header">
                <h3>{product.productName}</h3>
                <span className="product-price">${product.price}</span>
            </div>
            <p className="product-description">
                {product.description}
            </p>
            <div className="product-card-footer">
                <div className="interest-count">
                    🔥 {product.heartsUsers.length} interested
                </div>
                <div className="card-actions">
                    <button
                        className={`interest-btn ${hasInterested ? 'active' : ''}`}
                        onClick={heartHandler}
                        disabled={isLoading}
                    >
                        {isLoading ? '...' : (hasInterested ? 'INTERESTED' : 'I\'M INTERESTED')}
                    </button>
                    <Link to="/chat" className="chat-btn-link" title="Message Agent">💬</Link>
                </div>
            </div>

            <CommentSection productId={product.id} initialCount={product.commentsCount} />
        </div>
    );
};

export default ProductCard;

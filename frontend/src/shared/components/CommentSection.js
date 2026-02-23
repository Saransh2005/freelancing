import React, { useState, useEffect, useCallback, useContext } from 'react';
import { AuthContext } from '../context/auth-context';
import './CommentSection.css';

const CommentSection = ({ productId, initialCount }) => {
    const auth = useContext(AuthContext);
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [isPostingComment, setIsPostingComment] = useState(false);

    const fetchComments = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost:5001/comment/${productId}`);
            const data = await response.json();
            setComments(data.comments);
        } catch (err) { }
    }, [productId]);

    useEffect(() => {
        if (showComments) {
            fetchComments();
        }
    }, [showComments, fetchComments]);

    const commentHandler = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setIsPostingComment(true);
        try {
            const response = await fetch('http://localhost:5001/comment/add', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: 'Bearer ' + auth.token
                },
                body: JSON.stringify({
                    productId,
                    userId: auth.userId,
                    userName: auth.userName || 'Anonymous',
                    text: newComment
                })
            });

            if (!response.ok) throw new Error("Could not add comment");

            setNewComment('');
            fetchComments();
        } catch (err) {
            alert(err.message);
        }
        setIsPostingComment(false);
    };

    return (
        <div className="comment-wrapper">
            <div className="comment-toggle" onClick={() => setShowComments(!showComments)}>
                {showComments ? 'Hide Comments' : `Show Comments (${comments.length || initialCount || 0})`}
            </div>

            {showComments && (
                <div className="comments-section">
                    <div className="comments-list">
                        {comments.length === 0 && <p className="no-comments">No comments yet. Be the first!</p>}
                        {comments.map(c => (
                            <div key={c.id} className="comment-item">
                                <strong>{c.userName}</strong>
                                <p>{c.text}</p>
                                <span className="comment-date">{new Date(c.timestamp).toLocaleDateString()}</span>
                            </div>
                        ))}
                    </div>
                    {auth.isLoggedIn && (
                        <form className="comment-form" onSubmit={commentHandler}>
                            <input
                                type="text"
                                placeholder="Write a comment..."
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                            />
                            <button type="submit" disabled={isPostingComment}>Post</button>
                        </form>
                    )}
                </div>
            )}
        </div>
    );
};

export default CommentSection;

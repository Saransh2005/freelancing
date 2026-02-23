import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../../shared/context/auth-context';
import './Chat.css';

const Chat = () => {
    const auth = useContext(AuthContext);
    const [conversations, setConversations] = useState([]);
    const [selectedContact, setSelectedContact] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [searchEmail, setSearchEmail] = useState('');
    const [searchResult, setSearchResult] = useState(null);
    const [searchError, setSearchError] = useState(null);
    const messageEndRef = useRef(null);

    // Fetch conversations list
    useEffect(() => {
        const fetchConversations = async () => {
            try {
                const response = await fetch(`http://localhost:5001/chat/conversations/${auth.userId}`, {
                    headers: { Authorization: 'Bearer ' + auth.token }
                });
                const data = await response.json();
                setConversations(data.contacts);
            } catch (err) { }
        };
        if (auth.userId) fetchConversations();
    }, [auth.userId, auth.token]);

    // Fetch messages for selected contact
    useEffect(() => {
        let interval;
        const fetchMessages = async () => {
            if (!selectedContact) return;
            try {
                const response = await fetch(`http://localhost:5001/chat/${auth.userId}/${selectedContact.id}`, {
                    headers: { Authorization: 'Bearer ' + auth.token }
                });
                const data = await response.json();
                setMessages(data.messages);
            } catch (err) { }
        };

        if (selectedContact) {
            fetchMessages();
            interval = setInterval(fetchMessages, 3000); // Poll every 3 seconds
        }

        return () => clearInterval(interval);
    }, [selectedContact, auth.userId, auth.token]);

    // Scroll to bottom
    useEffect(() => {
        messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedContact) return;

        const msgData = {
            sender: auth.userId,
            receiver: selectedContact.id,
            message: newMessage
        };

        setNewMessage('');
        try {
            const response = await fetch('http://localhost:5001/chat/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: 'Bearer ' + auth.token
                },
                body: JSON.stringify(msgData)
            });
            const data = await response.json();
            setMessages(prev => [...prev, data.message]);
        } catch (err) { }
    };
    const handleSearchUser = async (e) => {
        e.preventDefault();
        setSearchError(null);
        setSearchResult(null);
        if (!searchEmail) return;

        try {
            const response = await fetch(`http://localhost:5001/user/search/email?email=${searchEmail}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);
            setSearchResult(data.user);
        } catch (err) {
            setSearchError(err.message);
        }
    };

    return (
        <div className="chat-container animate-fade">
            <div className="chat-sidebar glass-panel animate-slide">
                <div className="sidebar-header">
                    <h2>Messages</h2>
                    <form className="search-user-form" onSubmit={handleSearchUser}>
                        <input
                            type="text"
                            placeholder="Find by email..."
                            value={searchEmail}
                            onChange={(e) => setSearchEmail(e.target.value)}
                        />
                        <button type="submit">🔍</button>
                    </form>
                </div>
                <div className="contacts-list">
                    {searchResult && (
                        <div className="search-results">
                            <p className="section-label">Search Result</p>
                            <div
                                className={`contact-item ${selectedContact?.id === searchResult.id ? 'active' : ''}`}
                                onClick={() => {
                                    setSelectedContact(searchResult);
                                    setSearchResult(null);
                                    setSearchEmail('');
                                }}
                            >
                                <img src={`http://localhost:5001/${searchResult.image}`} alt={searchResult.name} />
                                <div className="contact-info">
                                    <h3>{searchResult.name}</h3>
                                    <p>{searchResult.role}</p>
                                </div>
                            </div>
                            <hr className="search-divider" />
                        </div>
                    )}
                    {searchError && <p className="search-error">{searchError}</p>}
                    <p className="section-label">Recent Chats</p>
                    {conversations.length === 0 && <p className="no-contacts">No conversations yet.</p>}
                    {conversations.map(contact => (
                        <div
                            key={contact.id}
                            className={`contact-item ${selectedContact?.id === contact.id ? 'active' : ''}`}
                            onClick={() => setSelectedContact(contact)}
                        >
                            <img src={`http://localhost:5001/${contact.image}`} alt={contact.name} />
                            <div className="contact-info">
                                <h3>{contact.name}</h3>
                                <p>{contact.role}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="chat-window glass-panel">
                {selectedContact ? (
                    <>
                        <div className="chat-header animate-fade">
                            <img src={`http://localhost:5001/${selectedContact.image}`} alt={selectedContact.name} />
                            <h3>{selectedContact.name}</h3>
                        </div>
                        <div className="messages-area">
                            {messages.map((msg, index) => (
                                <div key={index} className={`message-bubble ${msg.sender === auth.userId ? 'sent' : 'received'} animate-fade`} style={{ animationDelay: `${index * 0.05}s` }}>
                                    <div className="message-content">
                                        {msg.message}
                                        <span className="timestamp">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>
                            ))}
                            <div ref={messageEndRef} />
                        </div>
                        <form className="chat-input animate-slide" onSubmit={handleSendMessage}>
                            <input
                                type="text"
                                placeholder="Type a message..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                            />
                            <button type="submit">Send</button>
                        </form>
                    </>
                ) : (
                    <div className="chat-placeholder animate-fade">
                        <div className="placeholder-content">
                            💬 <h3>Select a contact to start chatting</h3>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Chat;

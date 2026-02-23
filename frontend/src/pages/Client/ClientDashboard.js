import React, { useEffect, useState, useCallback } from 'react';
import ProductCard from '../../shared/components/ProductCard';
import './ClientDashboard.css';

const ClientDashboard = () => {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState();
    const [searchTerm, setSearchTerm] = useState('');

    const fetchProducts = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch('http://localhost:5001/product/products');
            const responseData = await response.json();
            if (!response.ok) throw new Error(responseData.message);
            setProducts(responseData.products);
        } catch (err) {
            setError(err.message);
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const filteredProducts = products.filter(p =>
        p.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="client-dashboard animate-fade">
            <div className="welcome-banner animate-slide">
                <h1>Find Your Next Pro</h1>
                <p>Browse top freelance services and get your projects done.</p>
            </div>

            <div className="search-section animate-fade" style={{ animationDelay: '0.2s' }}>
                <div className="search-bar glass-panel">
                    <input
                        type="text"
                        placeholder="Search for services (design, web, video...)"
                        value={searchTerm}
                        onChange={handleSearch}
                    />
                    <button className="search-btn">🔍 Search</button>
                </div>
            </div>

            <div className="feed-section">
                <h2 className="section-title">Recommended for You</h2>

                {isLoading && <div className="loading">Fetching latest jobs...</div>}
                {error && <div className="error-text">{error}</div>}

                {!isLoading && filteredProducts.length === 0 && (
                    <div className="empty-feed">
                        <p>No jobs found. Try a different search term or check back later!</p>
                    </div>
                )}

                <div className="products-grid">
                    {filteredProducts.map(product => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            onInterestChange={fetchProducts}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ClientDashboard;

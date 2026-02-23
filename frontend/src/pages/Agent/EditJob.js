import React, { useState, useEffect, useContext } from 'react';
import { useParams, useHistory } from 'react-router-dom';
import { AuthContext } from '../../shared/context/auth-context';
import '../Upload/Upload.css'; // Reusing styles

const EditJob = () => {
    const { pid } = useParams();
    const history = useHistory();
    const auth = useContext(AuthContext);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState();
    const [formState, setFormState] = useState({
        productName: '',
        description: '',
        price: '',
        tags: ''
    });

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await fetch(`http://localhost:5001/product/${pid}`);
                const responseData = await response.json();
                if (!response.ok) throw new Error(responseData.message);

                setFormState({
                    productName: responseData.product.productName,
                    description: responseData.product.description,
                    price: responseData.product.price,
                    tags: "" // Tags are complex in current backend, skipping deep sync for now
                });
            } catch (err) {
                setError(err.message);
            }
            setIsLoading(false);
        };
        fetchProduct();
    }, [pid]);

    const inputHandler = event => {
        const { name, value } = event.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const submitHandler = async event => {
        event.preventDefault();
        setIsLoading(true);
        try {
            const response = await fetch(`http://localhost:5001/product/update/${pid}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: 'Bearer ' + auth.token
                },
                body: JSON.stringify({
                    productName: formState.productName,
                    description: formState.description,
                    price: formState.price
                })
            });

            if (!response.ok) throw new Error("Update failed");
            history.push('/');
        } catch (err) {
            setError(err.message);
        }
        setIsLoading(false);
    };

    if (isLoading) return <div className="loading">Loading job details...</div>;

    return (
        <div className="upload-page">
            <div className="upload-card">
                <h2>Edit Job Posting</h2>
                {error && <p className="error-text">{error}</p>}
                <form onSubmit={submitHandler}>
                    <label>Job Title</label>
                    <input
                        type="text"
                        name="productName"
                        value={formState.productName}
                        onChange={inputHandler}
                        required
                    />

                    <label>Description</label>
                    <textarea
                        name="description"
                        value={formState.description}
                        onChange={inputHandler}
                        required
                    />

                    <label>Price ($)</label>
                    <input
                        type="number"
                        name="price"
                        value={formState.price}
                        onChange={inputHandler}
                        required
                    />

                    <button type="submit" disabled={isLoading}>
                        {isLoading ? 'SAVING...' : 'UPDATE POSTING'}
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => history.push('/')}>
                        CANCEL
                    </button>
                </form>
            </div>
        </div>
    );
};

export default EditJob;

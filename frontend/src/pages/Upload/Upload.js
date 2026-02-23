import React, { useState, useContext, useRef } from 'react';
import { useHistory } from 'react-router-dom';
import { AuthContext } from '../../shared/context/auth-context';
import './Upload.css';

const Upload = () => {
    const auth = useContext(AuthContext);
    const history = useHistory();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [formState, setFormState] = useState({
        productName: '',
        description: '',
        price: '',
        tags: '' // Will be split into array
    });

    const fileRef = useRef();
    const imagesRef = useRef();

    const inputHandler = event => {
        const { name, value } = event.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const submitHandler = async event => {
        event.preventDefault();
        setLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append('productName', formState.productName);
        formData.append('description', formState.description);
        formData.append('price', formState.price);
        formData.append('ownerId', auth.userId);

        // Use the field name 'files' for everything as expected by backend
        if (fileRef.current.files[0]) {
            formData.append('files', fileRef.current.files[0]);
        }

        if (imagesRef.current.files) {
            for (let i = 0; i < imagesRef.current.files.length; i++) {
                formData.append('files', imagesRef.current.files[i]);
            }
        }

        try {
            const response = await fetch('http://localhost:5001/product/upload', {
                method: 'POST',
                body: formData,
                headers: {
                    Authorization: 'Bearer ' + auth.token
                }
            });

            const responseData = await response.json();
            if (!response.ok) throw new Error(responseData.message || 'Upload failed');

            history.push('/');
        } catch (err) {
            setError(err.message || 'Something went wrong');
        }
        setLoading(false);
    };

    return (
        <div className="upload-page animate-fade">
            <div className="upload-card glass-panel animate-slide">
                <h2>Post a New Job</h2>
                {error && <p className="error-text">{error}</p>}
                <form onSubmit={submitHandler}>
                    <label>Job Title</label>
                    <input
                        type="text"
                        name="productName"
                        placeholder="e.g. Logo Design"
                        value={formState.productName}
                        onChange={inputHandler}
                        required
                    />

                    <label>Description</label>
                    <textarea
                        name="description"
                        placeholder="Describe the service..."
                        value={formState.description}
                        onChange={inputHandler}
                        required
                    />

                    <div className="form-row">
                        <div className="form-group">
                            <label>Price ($)</label>
                            <input
                                type="number"
                                name="price"
                                placeholder="0.00"
                                value={formState.price}
                                onChange={inputHandler}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Tags (comma separated)</label>
                            <input
                                type="text"
                                name="tags"
                                placeholder="design, creative"
                                value={formState.tags}
                                onChange={inputHandler}
                            />
                        </div>
                    </div>

                    <label>Product File (ZIP/DOCX)</label>
                    <input type="file" ref={fileRef} required />

                    <label>Cover Images</label>
                    <input type="file" ref={imagesRef} multiple accept="image/*" required />

                    <button type="submit" disabled={loading}>
                        {loading ? 'POSTING...' : 'PUBLISH JOB'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Upload;
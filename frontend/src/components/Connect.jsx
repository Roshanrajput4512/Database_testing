import React, { useState } from 'react';
import './Connect.css'; // We'll assume a local CSS file for component specific tweaks if needed

const Connect = ({ onConnect }) => {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await fetch('http://localhost:5000/connect', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ db_url: url }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to connect');
            }

            onConnect(url);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="connect-container animate-fade-in">
            <div className="connect-card glass-panel">
                <h1 className="title">Database Testing Tool</h1>
                <p className="subtitle">Connect to your database to analyze consistency, serializability, and more.</p>

                <form onSubmit={handleSubmit} className="connect-form">
                    <div className="input-group">
                        <input
                            type="text"
                            placeholder="e.g. sqlite:///test.db"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            className="input-field"
                            required
                        />
                    </div>

                    {error && <div className="error-msg">{error}</div>}

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Connecting...' : 'Connect Database'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Connect;

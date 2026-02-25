import React, { useState } from 'react';
import './ServiceView.css';

const ConsistencyViewer = ({ dbUrl }) => {
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const runCheck = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch('http://localhost:5000/consistency', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ db_url: dbUrl })
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setResults(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="view-container animate-fade-in">
            <header className="view-header">
                <h2>Consistency Check</h2>
                <button className="btn btn-primary" onClick={runCheck} disabled={loading}>
                    {loading ? 'Running Checks...' : 'Run Consistency Check'}
                </button>
            </header>

            {error && <div className="error-state">{error}</div>}

            {!results && !loading && !error && (
                <div className="empty-state">
                    <p>Click "Run Consistency Check" to scan for integrity violations.</p>
                </div>
            )}

            {results && (
                <div className="results-grid">
                    <div className={`result-card glass-panel ${results.integrity_violations.length > 0 ? 'border-error' : 'border-success'}`}>
                        <h3>Integrity Violations</h3>
                        {results.integrity_violations.length === 0 ? (
                            <div className="status-ok">No orphan records found.</div>
                        ) : (
                            <ul className="violations-list">
                                {results.integrity_violations.map((v, i) => (
                                    <li key={i}>{v}</li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className={`result-card glass-panel ${results.null_violations.length > 0 ? 'border-warn' : 'border-success'}`}>
                        <h3>Null Violations</h3>
                        {results.null_violations.length === 0 ? (
                            <div className="status-ok">No unexpected nulls found.</div>
                        ) : (
                            <ul className="violations-list">
                                {results.null_violations.map((v, i) => (
                                    <li key={i}>{v}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ConsistencyViewer;

import React, { useState } from 'react';
import './ServiceView.css';

const SerializabilityViewer = ({ dbUrl }) => {
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const runTest = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch('http://localhost:5000/serializability', {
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
                <h2>Serializability Test</h2>
                <button className="btn btn-primary" onClick={runTest} disabled={loading}>
                    {loading ? 'Running Simulation...' : 'Run "Lost Update" Test'}
                </button>
            </header>

            {error && <div className="error-state">{error}</div>}

            {!results && !loading && !error && (
                <div className="info-panel glass-panel">
                    <p>This test simulates concurrent transactions to detect isolation anomalies (specifically Lost Updates).</p>
                    <p>It creates a temporary table <code>serial_test</code>, runs concurrent updates, and checks the final value.</p>
                </div>
            )}

            {results && (
                <div className="results-container">
                    <div className={`alert glass-panel ${results.anomalies_detected ? 'alert-error' : 'alert-success'}`}>
                        <h3>{results.anomalies_detected ? 'Anomaly Detected!' : 'Test Passed'}</h3>
                        <p>{results.message}</p>
                    </div>

                    <div className="logs-panel glass-panel">
                        <h3>Transaction Log</h3>
                        <div className="log-window">
                            {results.log.map((entry, i) => (
                                <div key={i} className="log-entry">{entry}</div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SerializabilityViewer;

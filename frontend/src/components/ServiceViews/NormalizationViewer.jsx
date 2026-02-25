import React, { useEffect, useState } from 'react';
import './ServiceView.css';

const NormalizationViewer = ({ dbUrl }) => {
    const [tables, setTables] = useState([]);
    const [selectedTable, setSelectedTable] = useState('');
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchTables();
    }, [dbUrl]);

    const fetchTables = async () => {
        try {
            const res = await fetch('http://localhost:5000/schema', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ db_url: dbUrl })
            });
            const data = await res.json();
            if (data.tables) {
                setTables(data.tables.map(t => t.name));
                if (data.tables.length > 0) setSelectedTable(data.tables[0].name);
            }
        } catch (e) {
            console.error("Failed to load tables for selection", e);
        }
    };

    const runCheck = async () => {
        if (!selectedTable) return;
        setLoading(true);
        setResults(null);
        setError(null);

        try {
            const res = await fetch('http://localhost:5000/normalization', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ db_url: dbUrl, table: selectedTable })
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
                <h2>Normalization Checker</h2>
                <div className="controls">
                    <select
                        className="table-select"
                        value={selectedTable}
                        onChange={(e) => setSelectedTable(e.target.value)}
                    >
                        {tables.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <button className="btn btn-primary" onClick={runCheck} disabled={loading || !selectedTable}>
                        {loading ? 'Checking...' : 'Check Normalization'}
                    </button>
                </div>
            </header>

            {error && <div className="error-state">{error}</div>}

            {!results && !loading && !error && (
                <div className="info-panel glass-panel">
                    <p>Select a table to check for potential Normalization violations (heuristics for 1NF, 2NF, 3NF).</p>
                </div>
            )}

            {results && (
                <div className="results-grid">
                    <div className={`result-card glass-panel ${results.potential_violations.length > 0 ? 'border-warn' : 'border-success'}`}>
                        <h3>Potential Violations</h3>
                        {results.potential_violations.length === 0 ? (
                            <div className="status-ok">No obvious violations detected.</div>
                        ) : (
                            <ul className="violations-list">
                                {results.potential_violations.map((v, i) => (
                                    <li key={i}>{v}</li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="result-card glass-panel border-success">
                        <h3>Detected Dependencies (Heuristic)</h3>
                        {results.detected_dependencies && results.detected_dependencies.length > 0 ? (
                            <ul className="violations-list" style={{ color: 'var(--text-primary)' }}>
                                {results.detected_dependencies.map((d, i) => (
                                    <li key={i}>{d}</li>
                                ))}
                            </ul>
                        ) : (
                            <div className="status-ok" style={{ color: 'var(--text-secondary)' }}>No strong functional dependencies detected.</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NormalizationViewer;

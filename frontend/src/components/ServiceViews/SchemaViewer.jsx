import React, { useEffect, useState } from 'react';
import './ServiceView.css';

const SchemaViewer = ({ dbUrl }) => {
    const [schema, setSchema] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchSchema();
    }, [dbUrl]);

    const fetchSchema = async () => {
        try {
            setLoading(true);
            const res = await fetch('http://localhost:5000/schema', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ db_url: dbUrl })
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setSchema(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading-state">Loading schema...</div>;
    if (error) return <div className="error-state">Error: {error}</div>;

    return (
        <div className="view-container animate-fade-in">
            <header className="view-header">
                <h2>Database Schema</h2>
                <button className="btn btn-sm" onClick={fetchSchema}>Refresh</button>
            </header>

            <div className="schema-grid">
                {schema.tables.map(table => (
                    <div key={table.name} className="schema-card glass-panel">
                        <div className="card-header">
                            <h3>{table.name}</h3>
                        </div>
                        <div className="card-body">
                            <ul className="column-list">
                                {table.columns.map(col => (
                                    <li key={col.name} className="column-item">
                                        <span className="col-name">
                                            {col.primary_key && <span className="pk-badge">PK</span>}
                                            {col.name}
                                        </span>
                                        <span className="col-type">{col.type}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
            </div>

            {schema.relationships.length > 0 && (
                <div className="relationships-panel glass-panel">
                    <h3>Relationships</h3>
                    <ul className="rel-list">
                        {schema.relationships.map((rel, idx) => (
                            <li key={idx}>
                                {rel.from_table}.{rel.from_col} <span className="arrow">→</span> {rel.to_table}.{rel.to_col}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default SchemaViewer;

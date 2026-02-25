import React, { useState } from 'react';
import './Dashboard.css';
import SchemaViewer from './ServiceViews/SchemaViewer';
import ConsistencyViewer from './ServiceViews/ConsistencyViewer';
import SerializabilityViewer from './ServiceViews/SerializabilityViewer';
import NormalizationViewer from './ServiceViews/NormalizationViewer';

const Dashboard = ({ dbUrl, onDisconnect }) => {
    const [activeTab, setActiveTab] = useState('schema');

    const renderContent = () => {
        switch (activeTab) {
            case 'schema': return <SchemaViewer dbUrl={dbUrl} />;
            case 'consistency': return <ConsistencyViewer dbUrl={dbUrl} />;
            case 'serializability': return <SerializabilityViewer dbUrl={dbUrl} />;
            case 'normalization': return <NormalizationViewer dbUrl={dbUrl} />;
            default: return <SchemaViewer dbUrl={dbUrl} />;
        }
    };

    return (
        <div className="dashboard-container animate-fade-in">
            <aside className="sidebar glass-panel">
                <div className="sidebar-header">
                    <h3>DB Testing</h3>
                    <span className="db-badge" title={dbUrl}>Connected</span>
                </div>

                <nav className="nav-menu">
                    <button
                        className={`nav-item ${activeTab === 'schema' ? 'active' : ''}`}
                        onClick={() => setActiveTab('schema')}
                    >
                        Schema Inspector
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'consistency' ? 'active' : ''}`}
                        onClick={() => setActiveTab('consistency')}
                    >
                        Consistency Check
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'serializability' ? 'active' : ''}`}
                        onClick={() => setActiveTab('serializability')}
                    >
                        Serializability Test
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'normalization' ? 'active' : ''}`}
                        onClick={() => setActiveTab('normalization')}
                    >
                        Normalization
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <button className="btn-disconnect" onClick={onDisconnect}>
                        Disconnect
                    </button>
                </div>
            </aside>

            <main className="main-content">
                {renderContent()}
            </main>
        </div>
    );
};

export default Dashboard;

import ChatClient from './chat-client';

export default function DataActualizationPage() {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
            <div className="page-header" style={{ paddingBottom: '1rem' }}>
                <div>
                    <h2 className="page-title">✨ Data Actualization Chat</h2>
                    <p className="page-subtitle">
                        AI-assisted data normalization, categorization, and enrichment. Interact with specialized ML bots to organize your catalog.
                    </p>
                </div>
            </div>

            <div className="card" style={{ flex: 1, display: 'flex', overflow: 'hidden', padding: 0, marginTop: 'var(--space-4)' }}>
                <ChatClient />
            </div>
        </div>
    );
}

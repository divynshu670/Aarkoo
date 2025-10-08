import React, { useEffect, useState } from 'react';

export default function HistoryView() {
    const [sessions, setSessions] = useState([]);
    const [selectedSession, setSelectedSession] = useState(null);
    const [activeTab, setActiveTab] = useState('sessions');
    const [savedResponses, setSavedResponses] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('savedResponses') || '[]');
        } catch (e) {
            return [];
        }
    });

    useEffect(() => {
        loadSessions();
    }, []);

    async function loadSessions() {
        try {
            if (window.cheddar?.getAllConversationSessions) {
                const s = await window.cheddar.getAllConversationSessions();
                setSessions(s || []);
            } else {
                setSessions([]);
            }
        } catch (e) {
            console.error(e);
            setSessions([]);
        }
    }

    function getSessionPreview(session) {
        if (!session || !session.conversationHistory || session.conversationHistory.length === 0) return 'No conversation yet';
        const first = session.conversationHistory[0];
        return (first.transcription || first.ai_response || '').slice(0, 100);
    }

    return (
        <div>
            {!selectedSession ? (
                <>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                        <button className={`tab ${activeTab === 'sessions' ? 'active' : ''}`} onClick={() => setActiveTab('sessions')}>
                            Conversation History
                        </button>
                        <button className={`tab ${activeTab === 'saved' ? 'active' : ''}`} onClick={() => setActiveTab('saved')}>
                            Saved Responses ({savedResponses.length})
                        </button>
                    </div>
                    {activeTab === 'sessions' ? (
                        <div className="sessions-list">
                            {sessions.length === 0 ? (
                                <div className="empty-state">No conversations yet</div>
                            ) : (
                                sessions.map(s => (
                                    <div className="session-item" key={s.id || s.timestamp} onClick={() => setSelectedSession(s)}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <div>{new Date(s.timestamp).toLocaleDateString()}</div>
                                            <div style={{ fontSize: 11 }}>{new Date(s.timestamp).toLocaleTimeString()}</div>
                                        </div>
                                        <div className="session-preview">{getSessionPreview(s)}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    ) : (
                        <div className="sessions-list">
                            {savedResponses.length === 0 ? (
                                <div className="empty-state">No saved responses</div>
                            ) : (
                                savedResponses.map((r, idx) => (
                                    <div className="saved-response-item" key={idx}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <div className="saved-response-profile">{r.profile}</div>
                                            <div className="saved-response-date">{new Date(r.timestamp).toLocaleString()}</div>
                                        </div>
                                        <div className="saved-response-content">{r.response}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </>
            ) : (
                <div>
                    <button className="back-button" onClick={() => setSelectedSession(null)}>
                        Back to Sessions
                    </button>
                    <div className="conversation-view" style={{ marginTop: 12 }}>
                        {selectedSession && selectedSession.conversationHistory && selectedSession.conversationHistory.length > 0 ? (
                            selectedSession.conversationHistory.map((turn, idx) => (
                                <div key={idx} className={`message ${turn.transcription ? 'user' : 'ai'}`}>
                                    {turn.transcription || turn.ai_response}
                                </div>
                            ))
                        ) : (
                            <div className="empty-state">No conversation data available</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

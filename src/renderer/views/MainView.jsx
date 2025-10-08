import React, { useEffect, useState } from 'react';

export default function MainView({ onStart, onAPIKeyHelp }) {
    const [showApiKeyError, setShowApiKeyError] = useState(false);
    useEffect(() => {
        const handler = () => {
            setShowApiKeyError(true);
            setTimeout(() => setShowApiKeyError(false), 1000);
        };
        window.addEventListener('showApiKeyError', handler);
        return () => window.removeEventListener('showApiKeyError', handler);
    }, []);

    function handleInput(e) {
        localStorage.setItem('apiKey', e.target.value);
    }

    return (
        <div style={{ maxWidth: 500 }}>
            <div style={{ fontSize: 24, fontWeight: 600, marginBottom: 8 }}>Welcome</div>
            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
                <input
                    type="password"
                    placeholder="Enter your Gemini API Key"
                    defaultValue={localStorage.getItem('apiKey') || ''}
                    onInput={handleInput}
                    className={showApiKeyError ? 'api-key-error' : ''}
                />
                <button className="start-button" onClick={onStart}>
                    Start Session
                </button>
            </div>
            <p style={{ color: 'var(--description-color)' }}>
                dont have an api key?{' '}
                <span style={{ color: 'var(--link-color)', textDecoration: 'underline', cursor: 'pointer' }} onClick={onAPIKeyHelp}>
                    get one here
                </span>
            </p>
        </div>
    );
}

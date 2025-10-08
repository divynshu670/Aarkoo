import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

function createCheddarBridge() {
    // expose a minimal bridge used by other parts of the app (keeps API surface compatible)
    if (!window.cheddar) {
        window.cheddar = {
            isMacOS: navigator.platform.toLowerCase().includes('mac'),
            initializeGemini: async () => ({ success: false, error: 'not implemented in dev' }),
            startCapture: () => {},
            stopCapture: () => {},
            sendTextMessage: async msg => ({ success: false, error: 'not implemented' }),
            getContentProtection: () => true,
            getAllConversationSessions: async () => [],
        };
    }
}

createCheddarBridge();

const root = createRoot(document.getElementById('root'));
root.render(<App />);

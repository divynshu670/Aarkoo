import React, { useEffect, useState } from 'react';
import AppHeader from './components/AppHeader.jsx';
import MainView from './views/MainView.jsx';
import AssistantView from './views/AssistantView.jsx';
import CustomizeView from './views/CustomizeView.jsx';
import HelpView from './views/HelpView.jsx';
import HistoryView from './views/HistoryView.jsx';
import AdvancedView from './views/AdvancedView.jsx';
import OnboardingView from './views/OnboardingView.jsx';

export default function App() {
    const [currentView, setCurrentView] = useState(localStorage.getItem('onboardingCompleted') ? 'main' : 'onboarding');
    const [statusText, setStatusText] = useState('');
    const [startTime, setStartTime] = useState(null);
    const [selectedProfile, setSelectedProfile] = useState(localStorage.getItem('selectedProfile') || 'interview');
    const [selectedLanguage, setSelectedLanguage] = useState(localStorage.getItem('selectedLanguage') || 'en-US');
    const [responses, setResponses] = useState([]);
    const [currentResponseIndex, setCurrentResponseIndex] = useState(-1);
    const [advancedMode, setAdvancedMode] = useState(localStorage.getItem('advancedMode') === 'true');

    useEffect(() => {
        // IPC listeners compatibility (same events used in original)
        if (window?.require) {
            const { ipcRenderer } = window.require('electron');
            ipcRenderer.on('update-response', (_, response) => {
                // append or set
                setResponses(prev => [...prev, response]);
                setCurrentResponseIndex(prev => prev + 1);
            });
            ipcRenderer.on('update-status', (_, status) => setStatusText(status));
            ipcRenderer.on('click-through-toggled', (_, isEnabled) => {
                // noop for now
            });
        }
    }, []);

    const handleStart = async () => {
        const apiKey = (localStorage.getItem('apiKey') || '').trim();
        if (!apiKey) {
            // inform main view to show error
            const ev = new CustomEvent('showApiKeyError');
            window.dispatchEvent(ev);
            return;
        }
        // Initialize and start (the cheddar functions will call into main process via preload)
        if (window.cheddar?.initializeGemini) {
            await window.cheddar.initializeGemini(selectedProfile, selectedLanguage);
            await window.cheddar.startCapture(
                localStorage.getItem('selectedScreenshotInterval') || '5',
                localStorage.getItem('selectedImageQuality') || 'medium'
            );
        }
        setResponses([]);
        setCurrentResponseIndex(-1);
        setStartTime(Date.now());
        setCurrentView('assistant');
    };

    const handleSendText = async message => {
        if (window.cheddar?.sendTextMessage) {
            const result = await window.cheddar.sendTextMessage(message);
            if (!result || !result.success) {
                setStatusText('Error sending message');
            } else {
                setStatusText('Message sent...');
            }
        } else {
            console.warn('cheddar.sendTextMessage not available');
        }
    };

    const renderView = () => {
        switch (currentView) {
            case 'onboarding':
                return (
                    <OnboardingView
                        onComplete={() => {
                            localStorage.setItem('onboardingCompleted', 'true');
                            setCurrentView('main');
                        }}
                        onClose={() => setCurrentView('main')}
                    />
                );
            case 'main':
                return (
                    <MainView
                        onStart={handleStart}
                        onAPIKeyHelp={() =>
                            window?.require && window.require('electron').ipcRenderer.invoke('open-external', 'https://aistudio.google.com/apikey')
                        }
                    />
                );
            case 'customize':
                return (
                    <CustomizeView
                        selectedProfile={selectedProfile}
                        selectedLanguage={selectedLanguage}
                        onProfileChange={p => {
                            setSelectedProfile(p);
                        }}
                        onLanguageChange={l => {
                            setSelectedLanguage(l);
                        }}
                        onAdvancedModeChange={v => {
                            setAdvancedMode(v);
                        }}
                    />
                );
            case 'help':
                return (
                    <HelpView onExternalLinkClick={url => window?.require && window.require('electron').ipcRenderer.invoke('open-external', url)} />
                );
            case 'history':
                return <HistoryView />;
            case 'advanced':
                return <AdvancedView />;
            case 'assistant':
                return <AssistantView responses={responses} currentResponseIndex={currentResponseIndex} onSendText={handleSendText} />;
            default:
                return <div>Unknown view: {currentView}</div>;
        }
    };

    return (
        <div className="app-window">
            <AppHeader
                currentView={currentView}
                statusText={statusText}
                startTime={startTime}
                advancedMode={advancedMode}
                onCustomizeClick={() => setCurrentView('customize')}
                onHelpClick={() => setCurrentView('help')}
                onHistoryClick={() => setCurrentView('history')}
                onAdvancedClick={() => setCurrentView('advanced')}
                onCloseClick={async () => {
                    if (currentView === 'assistant') {
                        if (window.cheddar?.stopCapture) window.cheddar.stopCapture();
                        if (window?.require) await window.require('electron').ipcRenderer.invoke('close-session');
                        setCurrentView('main');
                    } else {
                        if (window?.require) await window.require('electron').ipcRenderer.invoke('quit-application');
                    }
                }}
                onBackClick={() => setCurrentView('main')}
                onHideToggleClick={async () => {
                    if (window?.require) await window.require('electron').ipcRenderer.invoke('toggle-window-visibility');
                }}
            />
            <div className="main-content">
                <div className="container">{renderView()}</div>
            </div>
        </div>
    );
}

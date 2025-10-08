import React from 'react';

export default function AppHeader(props) {
    const {
        currentView,
        statusText,
        startTime,
        onCustomizeClick,
        onHelpClick,
        onHistoryClick,
        onBackClick,
        onCloseClick,
        onHideToggleClick,
        advancedMode,
        onAdvancedClick,
    } = props;

    const getViewTitle = () => {
        const titles = {
            onboarding: 'Welcome to Cheating Daddy',
            main: 'Cheating Daddy',
            customize: 'Customize',
            help: 'Help & Shortcuts',
            history: 'Conversation History',
            advanced: 'Advanced Tools',
            assistant: 'Cheating Daddy',
        };
        return titles[currentView] || 'Cheating Daddy';
    };

    const getElapsed = () => {
        if (currentView === 'assistant' && startTime) {
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            return `${elapsed}s`;
        }
        return '';
    };

    return (
        <div className="header">
            <div className="header-title">{getViewTitle()}</div>
            <div className="header-actions">
                {currentView === 'assistant' ? (
                    <>
                        <span>{getElapsed()}</span>
                        <span>{statusText}</span>
                    </>
                ) : null}
                {currentView === 'main' ? (
                    <>
                        <button className="nav-button" title="History" onClick={onHistoryClick}>
                            History
                        </button>
                        {advancedMode && (
                            <button className="nav-button" title="Advanced" onClick={onAdvancedClick}>
                                Adv
                            </button>
                        )}
                        <button className="nav-button" onClick={onCustomizeClick}>
                            Customize
                        </button>
                        <button className="nav-button" onClick={onHelpClick}>
                            Help
                        </button>
                    </>
                ) : null}
                {currentView === 'assistant' ? (
                    <>
                        <button className="nav-button" onClick={onHideToggleClick}>
                            Hide
                        </button>
                        <button className="nav-button" onClick={onCloseClick}>
                            Close
                        </button>
                    </>
                ) : (
                    <button
                        className="nav-button"
                        onClick={currentView === 'customize' || currentView === 'help' || currentView === 'history' ? onBackClick : onCloseClick}
                    >
                        Back/Close
                    </button>
                )}
            </div>
        </div>
    );
}

import React, { useEffect, useState } from 'react';

export default function CustomizeView(props) {
    const [selectedProfile, setSelectedProfile] = useState(props.selectedProfile || 'interview');
    const [selectedLanguage, setSelectedLanguage] = useState(props.selectedLanguage || 'en-US');
    const [selectedScreenshotInterval, setSelectedScreenshotInterval] = useState(localStorage.getItem('selectedScreenshotInterval') || '5');
    const [selectedImageQuality, setSelectedImageQuality] = useState(localStorage.getItem('selectedImageQuality') || 'medium');
    const [layoutMode, setLayoutMode] = useState(localStorage.getItem('layoutMode') || 'normal');
    const [googleSearchEnabled, setGoogleSearchEnabled] = useState(localStorage.getItem('googleSearchEnabled') === 'true');

    useEffect(() => {
        localStorage.setItem('selectedProfile', selectedProfile);
        props.onProfileChange?.(selectedProfile);
    }, [selectedProfile]);

    useEffect(() => {
        localStorage.setItem('selectedLanguage', selectedLanguage);
        props.onLanguageChange?.(selectedLanguage);
    }, [selectedLanguage]);

    return (
        <div>
            <div className="settings-section">
                <div className="section-title">AI Profile & Behavior</div>
                <div>
                    <label className="form-label">Profile Type</label>
                    <select value={selectedProfile} onChange={e => setSelectedProfile(e.target.value)} className="form-control">
                        <option value="interview">Job Interview</option>
                        <option value="sales">Sales Call</option>
                        <option value="meeting">Business Meeting</option>
                        <option value="presentation">Presentation</option>
                        <option value="negotiation">Negotiation</option>
                        <option value="exam">Exam Assistant</option>
                    </select>
                </div>
            </div>

            <div className="settings-section">
                <div className="section-title">Language & Audio</div>
                <div>
                    <label className="form-label">Speech Language</label>
                    <select value={selectedLanguage} onChange={e => setSelectedLanguage(e.target.value)} className="form-control">
                        <option value="en-US">English (US)</option>
                        <option value="en-IN">English (India)</option>
                        <option value="hi-IN">Hindi (India)</option>
                        <option value="cmn-CN">Mandarin (China)</option>
                        <option value="es-US">Spanish (US)</option>
                    </select>
                </div>
            </div>

            <div className="settings-section">
                <div className="section-title">Interface Layout</div>
                <div>
                    <label className="form-label">Layout Mode</label>
                    <select
                        value={layoutMode}
                        onChange={e => {
                            setLayoutMode(e.target.value);
                            localStorage.setItem('layoutMode', e.target.value);
                            props.onLayoutModeChange?.(e.target.value);
                        }}
                        className="form-control"
                    >
                        <option value="normal">Normal</option>
                        <option value="compact">Compact</option>
                    </select>
                </div>
            </div>

            <div className="settings-section">
                <div className="section-title">Screen Capture Settings</div>
                <div>
                    <label className="form-label">Capture Interval</label>
                    <select
                        value={selectedScreenshotInterval}
                        onChange={e => {
                            setSelectedScreenshotInterval(e.target.value);
                            localStorage.setItem('selectedScreenshotInterval', e.target.value);
                        }}
                        className="form-control"
                    >
                        <option value="manual">Manual</option>
                        <option value="1">1s</option>
                        <option value="2">2s</option>
                        <option value="5">5s</option>
                        <option value="10">10s</option>
                    </select>
                </div>
            </div>
        </div>
    );
}

import React, { useEffect, useState } from 'react';

export default function AdvancedView() {
    const [contentProtection, setContentProtection] = useState(localStorage.getItem('contentProtection') !== 'false');
    const [isClearing, setIsClearing] = useState(false);
    const [statusMessage, setStatusMessage] = useState(null);

    useEffect(() => {
        // request current content protection setting from main (or keep from localStorage)
        setContentProtection(localStorage.getItem('contentProtection') !== 'false');
    }, []);

    async function handleContentChange(e) {
        const val = e.target.checked;
        setContentProtection(val);
        localStorage.setItem('contentProtection', val.toString());
        if (window?.require) {
            try {
                await window.require('electron').ipcRenderer.invoke('update-content-protection', val);
            } catch (err) {
                console.error(err);
            }
        }
    }

    async function clearLocalData() {
        if (isClearing) return;
        setIsClearing(true);
        setStatusMessage(null);
        try {
            localStorage.clear();
            sessionStorage.clear();
            if (window.indexedDB && indexedDB.databases) {
                const dbs = await indexedDB.databases();
                await Promise.all(
                    dbs.map(
                        db =>
                            new Promise((res, rej) => {
                                const r = indexedDB.deleteDatabase(db.name);
                                r.onsuccess = res;
                                r.onerror = rej;
                                r.onblocked = res;
                            })
                    )
                );
            }
            if ('caches' in window) {
                const names = await caches.keys();
                await Promise.all(names.map(n => caches.delete(n)));
            }
            setStatusMessage('✅ Successfully cleared local data');
            setTimeout(async () => {
                if (window?.require) await window.require('electron').ipcRenderer.invoke('quit-application');
            }, 1200);
        } catch (e) {
            console.error(e);
            setStatusMessage('❌ Error clearing data: ' + (e.message || e));
        } finally {
            setIsClearing(false);
        }
    }

    return (
        <div>
            <div className="advanced-section">
                <div className="section-title">🔒 Content Protection</div>
                <div className="advanced-description">Content protection hides the window from screen-recording. May interfere with DisplayLink.</div>
                <div className="checkbox-group">
                    <input type="checkbox" className="checkbox-input" checked={contentProtection} onChange={handleContentChange} />
                    <label className="checkbox-label">Enable content protection</label>
                </div>
            </div>

            <div className="advanced-section danger-section">
                <div className="section-title danger">🗑️ Data Management</div>
                <div className="danger-box">This will permanently delete local data.</div>
                <button className="action-button danger-button" disabled={isClearing} onClick={clearLocalData}>
                    {isClearing ? 'Clearing...' : 'Clear All Local Data'}
                </button>
                {statusMessage && <div style={{ marginTop: 12 }}>{statusMessage}</div>}
            </div>
        </div>
    );
}

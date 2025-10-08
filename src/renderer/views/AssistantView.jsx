import React, { useEffect, useRef, useState } from 'react';

export default function AssistantView({ responses = [], currentResponseIndex = -1, onSendText = async () => {}, shouldAnimateResponse = false }) {
    const containerRef = useRef(null);
    const [savedResponses, setSavedResponses] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('savedResponses') || '[]');
        } catch (e) {
            return [];
        }
    });

    useEffect(() => {
        updateResponseContent();
        // add ipc keyboard listeners via preload (handled globally in main App)
    }, [responses, currentResponseIndex, shouldAnimateResponse]);

    function getCurrentResponse() {
        return responses.length > 0 && currentResponseIndex >= 0 ? responses[currentResponseIndex] : `Hey, I'm listening...`;
    }

    function renderMarkdownToHtml(content) {
        if (window.marked) {
            window.marked.setOptions({ breaks: true, gfm: true, sanitize: false });
            return wrapWords(window.marked.parse(content));
        }
        return wrapWords(content);
    }

    function wrapWords(html) {
        // simple DOM trick: create element and wrap text nodes with <span data-word>
        const div = document.createElement('div');
        div.innerHTML = html;
        const walker = document.createTreeWalker(div, NodeFilter.SHOW_TEXT, null, false);
        const texts = [];
        while (walker.nextNode()) texts.push(walker.currentNode);
        texts.forEach(node => {
            if (node.textContent.trim()) {
                const words = node.textContent.split(/(\s+)/);
                const frag = document.createDocumentFragment();
                words.forEach(w => {
                    if (w.trim()) {
                        const s = document.createElement('span');
                        s.setAttribute('data-word', '');
                        s.textContent = w;
                        frag.appendChild(s);
                    } else {
                        frag.appendChild(document.createTextNode(w));
                    }
                });
                node.parentNode.replaceChild(frag, node);
            }
        });
        return div.innerHTML;
    }

    function updateResponseContent() {
        const container = containerRef.current;
        if (!container) return;
        const content = getCurrentResponse();
        container.innerHTML = renderMarkdownToHtml(content);
        // make words visible immediately (animation omitted for brevity)
        const words = container.querySelectorAll('[data-word]');
        words.forEach(w => w.classList.add('visible'));
        container.scrollTop = container.scrollHeight;
    }

    function handleSend() {
        const input = document.getElementById('assistantTextInput');
        if (input && input.value.trim()) {
            const msg = input.value.trim();
            input.value = '';
            onSendText(msg);
        }
    }

    function saveCurrentResponse() {
        const current = getCurrentResponse();
        if (!current) return;
        const obj = { response: current, timestamp: new Date().toISOString(), profile: localStorage.getItem('selectedProfile') || 'interview' };
        const arr = [...savedResponses, obj];
        setSavedResponses(arr);
        localStorage.setItem('savedResponses', JSON.stringify(arr));
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div className="response-container" ref={containerRef} id="responseContainer" style={{ flex: 1, overflowY: 'auto' }}></div>
            <div className="text-input-container">
                <button className="nav-button" title="Prev">
                    ◀
                </button>
                <span style={{ minWidth: 60, textAlign: 'center' }}>
                    {responses.length > 0 ? `${currentResponseIndex + 1}/${responses.length}` : ''}
                </span>
                <button className={`save-button`} onClick={saveCurrentResponse}>
                    💾
                </button>
                <input
                    id="assistantTextInput"
                    placeholder="Type a message to the AI..."
                    onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                        }
                    }}
                />
                <button className="nav-button" title="Next">
                    ▶
                </button>
            </div>
        </div>
    );
}

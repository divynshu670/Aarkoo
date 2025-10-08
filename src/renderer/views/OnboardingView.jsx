import React, { useEffect, useRef, useState } from 'react';

export default function OnboardingView({ onComplete = () => {}, onClose = () => {} }) {
    const canvasRef = useRef(null);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [contextText, setContextText] = useState('');

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;
        let raf;
        function resize() {
            canvas.width = canvas.clientWidth;
            canvas.height = canvas.clientHeight;
        }
        function draw(t) {
            if (!ctx) return;
            ctx.fillStyle = 'rgba(12,12,12,1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            raf = requestAnimationFrame(draw);
        }
        resize();
        window.addEventListener('resize', resize);
        raf = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
        };
    }, []);

    function nextSlide() {
        if (currentSlide < 4) setCurrentSlide(s => s + 1);
        else {
            if (contextText.trim()) localStorage.setItem('customPrompt', contextText.trim());
            localStorage.setItem('onboardingCompleted', 'true');
            onComplete();
        }
    }

    function prevSlide() {
        if (currentSlide > 0) setCurrentSlide(s => s - 1);
    }

    const slides = [
        { icon: '/assets/onboarding/welcome.svg', title: 'Welcome to Cheating Daddy', content: 'Your AI assistant that listens and watches...' },
        { icon: '/assets/onboarding/security.svg', title: 'Completely Private', content: 'Invisible to screen sharing apps...' },
        { icon: '/assets/onboarding/context.svg', title: 'Add Your Context', content: 'Share context to personalize responses', showTextarea: true },
        { icon: '/assets/onboarding/customize.svg', title: 'Additional Features', showFeatures: true },
        { icon: '/assets/onboarding/ready.svg', title: 'Ready to Go', content: 'Add your Gemini API key and start.' },
    ];

    const slide = slides[currentSlide];

    return (
        <div className="onboarding">
            <canvas ref={canvasRef} className="gradient-canvas" style={{ position: 'absolute', inset: 0, zIndex: 0 }}></canvas>
            <div className="content-wrapper" style={{ position: 'relative', zIndex: 1 }}>
                <img src={slide.icon} alt="" style={{ width: 48, height: 48, opacity: 0.9 }} />
                <div style={{ fontSize: 28, fontWeight: 600, marginTop: 12 }}>{slide.title}</div>
                <div style={{ marginTop: 8, color: '#b8b8b8' }}>{slide.content}</div>
                {slide.showTextarea && (
                    <textarea
                        className="context-textarea"
                        placeholder="Paste your resume or context..."
                        value={contextText}
                        onChange={e => setContextText(e.target.value)}
                    />
                )}
                {slide.showFeatures && (
                    <div>
                        <div>🎨 Customize AI behavior</div>
                        <div>📚 Review conversation history</div>
                    </div>
                )}
            </div>

            <div
                className="navigation"
                style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    zIndex: 2,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 16,
                }}
            >
                <button className="nav-button" onClick={prevSlide} disabled={currentSlide === 0}>
                    ◀
                </button>
                <div className="progress-dots">
                    {[0, 1, 2, 3, 4].map(i => (
                        <div
                            key={i}
                            className={`dot ${i === currentSlide ? 'active' : ''}`}
                            onClick={() => setCurrentSlide(i)}
                            style={{
                                display: 'inline-block',
                                width: 8,
                                height: 8,
                                borderRadius: 4,
                                marginLeft: 8,
                                background: i === currentSlide ? '#fff' : 'rgba(255,255,255,0.2)',
                            }}
                        ></div>
                    ))}
                </div>
                <button className="nav-button" onClick={nextSlide}>
                    {currentSlide === 4 ? 'Get Started' : '▶'}
                </button>
            </div>
        </div>
    );
}

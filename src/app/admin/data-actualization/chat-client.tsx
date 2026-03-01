'use client';

import { useState, useRef, useEffect } from 'react';

type BotPersona = 'categorization' | 'spec_extractor' | 'scraper_setup';

interface Message {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    actionPending?: boolean;
}

export default function ChatClient() {
    const [persona, setPersona] = useState<BotPersona>('categorization');
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'system',
            content: 'Hello! I am the Categorization Bot. Paste a product description or name, and I will help assign it to the right Hearth category.'
        }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handlePersonaChange = (p: BotPersona) => {
        setPersona(p);
        setMessages([
            {
                id: Date.now().toString(),
                role: 'system',
                content: p === 'categorization'
                    ? 'Hello! I am the Categorization Bot. Paste a product description or name, and I will help assign it to the right Hearth category.'
                    : p === 'spec_extractor'
                        ? 'Hi there! I am the Spec Extractor. Provide HTML chunks or PDF text, and I will extract structured key-value specifications.'
                        : 'Greetings! I am the Scraper Setup Assistant. Paste a sample site structure or URL, and I will help write CSS selectors and ScraperConfig rules.'
            }
        ]);
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isTyping) return;

        const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input.trim() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        // Simulate AI thinking and building a response
        setTimeout(() => {
            let replyContent = '';
            let actionPending = false;

            if (persona === 'categorization') {
                replyContent = `I analyzed that text. Based on 'vent-free' and the features mentioned, I suggest associating this item with the "Vent Free Gas Inserts" category. Would you like me to flag the corresponding products to update their \`categoryId\`?`;
                actionPending = true;
            } else if (persona === 'spec_extractor') {
                replyContent = `I found these specs:\n- BTU Input: 35,000\n- Fuel Type: Natural Gas\n- Ignition: Millivolt\n\nDo you want me to write these \`ProductSpec\` keys to the database?`;
                actionPending = true;
            } else {
                replyContent = `Based on your sample, try these selectors:\n- Name: \`.product-title h1\`\n- Image: \`.gallery-main img\`\n- Model: \`span.sku-val\`\n\nI can create a \`ScraperConfig\` draft for you now.`;
                actionPending = true;
            }

            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: replyContent,
                actionPending
            }]);

            setIsTyping(false);
        }, 1500);
    };

    return (
        <div style={{ display: 'flex', width: '100%', height: '100%' }}>
            {/* Persona Sidebar */}
            <div style={{
                width: '260px',
                borderRight: '1px solid var(--color-border)',
                background: 'var(--color-bg-elevated)',
                padding: 'var(--space-4)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-2)'
            }}>
                <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>BOT PERSONAS</h3>

                <button
                    onClick={() => handlePersonaChange('categorization')}
                    className={`btn ${persona === 'categorization' ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ justifyContent: 'flex-start', textAlign: 'left', padding: 'var(--space-3)' }}
                >
                    📁 Categorization Bot
                </button>
                <button
                    onClick={() => handlePersonaChange('spec_extractor')}
                    className={`btn ${persona === 'spec_extractor' ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ justifyContent: 'flex-start', textAlign: 'left', padding: 'var(--space-3)' }}
                >
                    📋 Spec Extractor
                </button>
                <button
                    onClick={() => handlePersonaChange('scraper_setup')}
                    className={`btn ${persona === 'scraper_setup' ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ justifyContent: 'flex-start', textAlign: 'left', padding: 'var(--space-3)' }}
                >
                    🤖 Scraper Assistant
                </button>

                <div style={{ marginTop: 'auto', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                    These ML bots are designed to help you process catalog imports and configure tools faster by using human-in-the-loop AI processing.
                </div>
            </div>

            {/* Chat Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--color-bg)' }}>

                {/* Messages */}
                <div style={{
                    flex: 1,
                    padding: 'var(--space-6)',
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.5rem'
                }}>
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            style={{
                                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                maxWidth: '80%',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.25rem'
                            }}
                        >
                            <span style={{
                                fontSize: 'var(--font-size-xs)',
                                color: 'var(--color-text-muted)',
                                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em'
                            }}>
                                {msg.role === 'system' ? 'System' : msg.role === 'user' ? 'You' : 'Assistant'}
                            </span>

                            <div style={{
                                padding: '1rem',
                                borderRadius: 'var(--radius-lg)',
                                background: msg.role === 'user'
                                    ? 'var(--color-primary)'
                                    : msg.role === 'system'
                                        ? 'var(--color-bg-elevated)'
                                        : 'var(--color-bg-card-hover)',
                                color: msg.role === 'user' ? '#fff' : 'var(--color-text-primary)',
                                border: msg.role !== 'user' ? '1px solid var(--color-border)' : 'none',
                                whiteSpace: 'pre-wrap',
                                lineHeight: 1.6
                            }}>
                                {msg.content}

                                {msg.actionPending && (
                                    <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                                        <button className="btn btn-primary btn-sm" onClick={() => alert('Confirmed! Simulation running update...')}>Approve Action</button>
                                        <button className="btn btn-secondary btn-sm" onClick={() => alert('Action discarded.')}>Discard</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {isTyping && (
                        <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem', color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>
                            <span>AI is contemplating...</span>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div style={{
                    padding: 'var(--space-4)',
                    borderTop: '1px solid var(--color-border)',
                    background: 'var(--color-bg-elevated)'
                }}>
                    <form onSubmit={handleSend} style={{ display: 'flex', gap: '1rem' }}>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={isTyping ? "AI is typing..." : "Type your message or paste data..."}
                            disabled={isTyping}
                            className="form-input"
                            style={{ flex: 1, padding: '0.75rem 1rem' }}
                        />
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isTyping || !input.trim()}
                            style={{ padding: '0 1.5rem' }}
                        >
                            Send
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

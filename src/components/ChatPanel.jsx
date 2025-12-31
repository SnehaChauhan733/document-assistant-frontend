import { useState, useRef, useEffect } from 'react';
import client from '../api/client';
import { Send, Bot, User, AlignLeft, ChevronDown, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function ChatPanel({ isProcessed, documentData }) {
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Hello! Upload a document to start chatting.', sources: null }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorCount, setErrorCount] = useState(0);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, loading]);

    useEffect(() => {
        if (isProcessed) {
            setMessages(prev => [...prev, { role: 'bot', text: `I'm ready! Ask me anything about "${documentData.filename}".` }]);
            setErrorCount(0);
        }
    }, [isProcessed, documentData]);

    const handleSend = async () => {
        if (!input.trim() || loading || !isProcessed || errorCount >= 3) return;

        const userMsg = input.trim();
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setInput('');
        setLoading(true);

        try {
            const response = await client.post('/ask', { question: userMsg });
            let answer = response.data.answer;
            // Defensive check: if backend returns an object (like LangChain AIMessage), extract content
            if (typeof answer === 'object' && answer !== null) {
                answer = answer.content || JSON.stringify(answer);
            }

            const sources = response.data.sources || [];

            setMessages(prev => [...prev, { role: 'bot', text: answer, sources }]);
            setErrorCount(0); // Reset error count on success
        } catch (err) {
            console.error(err);
            const newErrorCount = errorCount + 1;
            setErrorCount(newErrorCount);

            let errorMsg = "AI response could not be generated right now. Please try again later.";
            if (newErrorCount >= 3) {
                errorMsg = "Multiple attempts failed. I'm having trouble connecting. Please wait a moment and try again.";
            }

            setMessages(prev => [...prev, { role: 'bot', text: errorMsg, isError: true }]);
        } finally {
            setLoading(false);
        }
    };

    const handleRetry = () => {
        setErrorCount(0);
        // Optional: Could retry the last message automatically, but unlocking input is safer UX
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Header */}
            <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--surface-color)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Bot size={24} color="var(--primary-color)" />
                <span style={{ fontWeight: '600' }}>AI Assistant</span>
                {errorCount > 0 && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--error-color)', display: 'flex', alignItems: 'center', gap: '4px', marginLeft: 'auto' }}>
                        <AlertCircle size={14} /> Connection Unstable
                    </span>
                )}
            </div>

            {/* Messages */}
            <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {messages.map((msg, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        style={{
                            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                            maxWidth: '85%'
                        }}
                    >
                        <div style={{
                            padding: '16px',
                            borderRadius: '16px',
                            backgroundColor: msg.isError ? '#fee2e2' : (msg.role === 'user' ? 'var(--chat-user-bg)' : 'var(--surface-color)'),
                            color: msg.isError ? '#991b1b' : (msg.role === 'user' ? 'var(--chat-user-text)' : 'var(--text-primary)'),
                            borderBottomRightRadius: msg.role === 'user' ? '4px' : '16px',
                            borderBottomLeftRadius: msg.role === 'bot' ? '4px' : '16px',
                            boxShadow: msg.role === 'bot' ? 'var(--shadow-sm)' : 'none',
                            border: msg.isError ? '1px solid #fecaca' : 'none'
                        }}>
                            {msg.isError && <AlertCircle size={16} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom' }} />}
                            <span style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                                {typeof msg.text === 'string' ? msg.text : JSON.stringify(msg.text)}
                            </span>

                            {msg.sources && msg.sources.length > 0 && (
                                <SourceList sources={msg.sources} />
                            )}
                        </div>
                    </motion.div>
                ))}
                {loading && (
                    <div style={{ alignSelf: 'flex-start', padding: '12px 16px', backgroundColor: 'var(--surface-color)', borderRadius: '16px' }}>
                        <div className="typing-dot" style={{ display: 'flex', gap: '4px' }}>
                            <span style={{ width: '6px', height: '6px', background: '#cbd5e1', borderRadius: '50%', animation: 'bounce 1s infinite' }}></span>
                            <span style={{ width: '6px', height: '6px', background: '#cbd5e1', borderRadius: '50%', animation: 'bounce 1s infinite 0.2s' }}></span>
                            <span style={{ width: '6px', height: '6px', background: '#cbd5e1', borderRadius: '50%', animation: 'bounce 1s infinite 0.4s' }}></span>
                        </div>
                    </div>
                )}
            </div>

            {/* Input */}
            <div style={{ padding: '24px', backgroundColor: 'var(--surface-color)', borderTop: '1px solid var(--border-color)' }}>
                {errorCount >= 3 ? (
                    <div style={{ textAlign: 'center', padding: '10px' }}>
                        <p style={{ marginBottom: '10px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Too many errors. Check your connection.</p>
                        <button
                            onClick={handleRetry}
                            style={{
                                padding: '10px 20px',
                                backgroundColor: 'var(--primary-color)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '20px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontWeight: '600'
                            }}
                        >
                            <RefreshCw size={16} /> Retry Connection
                        </button>
                    </div>
                ) : (
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder={isProcessed ? "Ask anything about this document..." : "Upload a document to start chatting"}
                            disabled={!isProcessed || loading}
                            style={{
                                width: '100%',
                                padding: '16px 50px 16px 20px',
                                borderRadius: '30px',
                                border: loading ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                                outline: 'none',
                                backgroundColor: 'var(--bg-color)',
                                fontSize: '1rem',
                                transition: 'all 0.2s'
                            }}
                        />
                        <button
                            onClick={handleSend}
                            disabled={!input.trim() || !isProcessed || loading}
                            style={{
                                position: 'absolute',
                                right: '8px',
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                backgroundColor: 'var(--primary-color)',
                                color: 'white',
                                border: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: (!input.trim() || !isProcessed || loading) ? 0.5 : 1,
                                cursor: (!input.trim() || !isProcessed || loading) ? 'not-allowed' : 'pointer'
                            }}
                        >
                            <Send size={18} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

function SourceList({ sources }) {
    const [expanded, setExpanded] = useState(false);

    return (
        <div style={{ marginTop: '12px', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '8px' }}>
            <button
                onClick={() => setExpanded(!expanded)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    background: 'none',
                    border: 'none',
                    padding: 0
                }}
            >
                <AlignLeft size={14} />
                {expanded ? 'Hide Sources' : 'View Sources'}
                {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>

            {expanded && (
                <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {sources.map((source, idx) => (
                        <div key={idx} style={{ fontSize: '0.85rem', color: '#475569', backgroundColor: '#f1f5f9', padding: '8px', borderRadius: '8px' }}>
                            <strong style={{ fontSize: '0.75rem', color: '#64748b' }}>Segment {idx + 1}</strong>
                            <p style={{ margin: '4px 0 0' }}>{source.snippet_preview ? source.snippet_preview : "Content unavailable"}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default ChatPanel;

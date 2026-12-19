import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Trash2, 
  Copy, 
  ArrowUp, 
  Lock, 
  Check, 
  ArrowLeft,
  Database,
  Zap
} from 'lucide-react';
import { CHAT_PROMPTS } from '../../data/patientData';
import { askRxAssistAI } from '../../services/aiService';
import { 
  saveChatMessageToFirestore, 
  fetchChatHistoryFromFirestore, 
  auth 
} from '../../services/firebase';

export function RxAssistChatView({ onBack, onShowToast, currentUser }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "Hello! I'm RxAssist, your high-speed clinical AI companion. I can help you understand your prescriptions, dosages, food interactions, and safety alerts. How can I assist you?",
      time: 'Just now',
      copied: false,
      source: 'groq'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSavedToFirestore, setIsSavedToFirestore] = useState(true);
  const messagesEndRef = useRef(null);

  const userId = currentUser?.uid || auth.currentUser?.uid || 'guest_patient';

  // Load chat history from Firestore on component mount
  useEffect(() => {
    async function loadHistory() {
      try {
        const history = await fetchChatHistoryFromFirestore(userId);
        if (history && history.length > 0) {
          const formatted = history.map(item => ({
            id: item.id || Date.now(),
            sender: item.sender,
            text: item.text,
            time: item.createdAt ? new Date(item.createdAt?.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Saved',
            source: item.source || 'ai',
            copied: false
          }));
          setMessages(formatted);
        }
      } catch (e) {
        console.warn('Could not load Firestore chat history:', e);
      }
    }
    loadHistory();
  }, [userId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (customText) => {
    const query = customText || inputText;
    if (!query.trim()) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customText) setInputText('');
    setIsTyping(true);

    // 1. Save User message to Firestore
    saveChatMessageToFirestore(userId, {
      sender: 'user',
      text: query,
      timestamp: new Date().toISOString()
    }).catch(console.warn);

    const startTime = Date.now();

    try {
      // Fast AI Query
      const reply = await askRxAssistAI(query);
      const latency = Date.now() - startTime;

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        copied: false,
        latency: `${latency}ms`
      };

      setMessages(prev => [...prev, aiMsg]);

      // 2. Save AI reply to Firestore
      saveChatMessageToFirestore(userId, {
        sender: 'ai',
        text: reply,
        latency,
        timestamp: new Date().toISOString()
      }).catch(console.warn);

      setIsSavedToFirestore(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const handleCopyText = (id, text) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setMessages(prev => prev.map(m => m.id === id ? { ...m, copied: true } : m));
      onShowToast('Copied to clipboard! 📋');
      setTimeout(() => {
        setMessages(prev => prev.map(m => m.id === id ? { ...m, copied: false } : m));
      }, 2000);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: Date.now(),
        sender: 'ai',
        text: "Conversation cleared. How can I help you today?",
        time: 'Just now',
        copied: false
      }
    ]);
    onShowToast('Chat cleared.');
  };

  return (
    <div className="in-canvas-page-container" style={{ justifyContent: 'space-between' }}>
      {/* Top Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: '10px',
        borderBottom: '1px solid #edf2f7',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#2563eb',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '4px',
              borderRadius: '50%'
            }}
            title="Back to Dashboard"
          >
            <ArrowLeft size={22} strokeWidth={2.4} />
          </button>

          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)'
          }}>
            <Sparkles size={20} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.3px', margin: 0 }}>
                RxAssist AI
              </h2>
              <span style={{
                background: '#dcfce7',
                color: '#15803d',
                fontSize: '10px',
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '3px'
              }}>
                <Zap size={10} /> Fast Mode
              </span>
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
              <span>Groq LPU Engine •</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#2563eb', fontWeight: 600 }}>
                <Database size={10} /> Firestore Synced
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClearChat}
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#64748b',
            cursor: 'pointer'
          }}
          title="Clear Conversation"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Date Pill */}
      <div style={{ textAlign: 'center', margin: '6px 0 4px 0', flexShrink: 0 }}>
        <span style={{
          background: '#f1f5f9',
          color: '#64748b',
          fontSize: '10.5px',
          fontWeight: 700,
          padding: '3px 12px',
          borderRadius: '999px',
          letterSpacing: '0.8px',
          textTransform: 'uppercase'
        }}>
          TODAY • FIRESTORE CLOUD SAVED
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        paddingRight: '6px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        {messages.map((msg) => (
          <div key={msg.id}>
            {msg.sender === 'ai' ? (
              <div style={{
                background: '#ffffff',
                borderRadius: '18px',
                border: '1.5px solid #e2eaf5',
                padding: '14px 16px',
                boxShadow: '0 4px 14px rgba(15, 23, 42, 0.03)',
                maxWidth: '620px'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: '6px',
                  borderBottom: '1px solid #f1f5f9',
                  marginBottom: '8px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 800, color: '#2563eb' }}>
                    <Sparkles size={13} />
                    RxAssist AI
                  </div>
                  <div style={{ fontSize: '10px', color: '#16a34a', fontWeight: 700, background: '#f0fdf4', padding: '2px 6px', borderRadius: '4px' }}>
                    {msg.latency ? `⚡ ${msg.latency}` : '⚡ Instant'}
                  </div>
                </div>

                <p style={{ fontSize: '13px', color: '#1e293b', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                  {msg.text}
                </p>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '8px',
                  borderTop: '1px solid #f1f5f9',
                  marginTop: '8px',
                  fontSize: '10.5px',
                  color: '#64748b'
                }}>
                  <button
                    type="button"
                    onClick={() => handleCopyText(msg.id, msg.text)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#475569',
                      fontSize: '11px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px'
                    }}
                  >
                    {msg.copied ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
                    {msg.copied ? 'Copied' : 'Copy'}
                  </button>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <Database size={10} color="#2563eb" /> Firestore Saved
                  </span>
                </div>
              </div>
            ) : (
              <div style={{
                background: '#2563eb',
                color: '#ffffff',
                padding: '10px 16px',
                borderRadius: '16px',
                borderBottomRightRadius: '4px',
                alignSelf: 'flex-end',
                maxWidth: '65%',
                fontSize: '13px',
                fontWeight: 500,
                marginLeft: 'auto',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)'
              }}>
                {msg.text}
                <div style={{ fontSize: '9.5px', opacity: 0.8, textAlign: 'right', marginTop: '2px' }}>
                  {msg.time}
                </div>
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            border: '1.5px solid #e2eaf5',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            width: 'fit-content'
          }}>
            <Sparkles size={14} color="#2563eb" className="animate-spin" />
            <span style={{ fontSize: '12px', color: '#2563eb', fontWeight: 600 }}>RxAssist Fast AI is analyzing...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Fast Prompt Chips */}
      <div style={{
        display: 'flex',
        gap: '6px',
        overflowX: 'auto',
        padding: '6px 0',
        flexShrink: 0
      }}>
        {CHAT_PROMPTS.map((prompt, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleSendMessage(prompt)}
            style={{
              background: '#ffffff',
              border: '1.5px solid #e2eaf5',
              padding: '5px 12px',
              borderRadius: '999px',
              fontSize: '11.5px',
              fontWeight: 600,
              color: '#334155',
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            ⚡ {prompt}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        background: '#ffffff',
        border: '1.5px solid #e2eaf5',
        borderRadius: '999px',
        padding: '3px 4px 3px 14px',
        boxShadow: '0 4px 14px rgba(0,0,0,0.04)',
        marginTop: '4px',
        flexShrink: 0
      }}>
        <input
          type="text"
          placeholder="Ask RxAssist anything about your medicine..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            fontSize: '13.5px',
            fontFamily: 'inherit',
            color: '#0f172a'
          }}
        />
        <button
          type="button"
          onClick={() => handleSendMessage()}
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: '#2563eb',
            border: 'none',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <ArrowUp size={18} strokeWidth={2.4} />
        </button>
      </div>

      {/* Footer Text */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '4px',
        fontSize: '10.5px',
        color: '#94a3b8',
        textAlign: 'center',
        marginTop: '4px',
        flexShrink: 0
      }}>
        <Lock size={10} />
        <span>Sub-second inference • HIPAA compliant • All conversations recorded in Firestore.</span>
      </div>
    </div>
  );
}

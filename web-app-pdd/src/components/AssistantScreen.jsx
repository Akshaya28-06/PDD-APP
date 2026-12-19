import React, { useState } from 'react';
import { 
  Send, 
  Bot, 
  Sparkles, 
  Volume2, 
  Languages, 
  FileText, 
  ShieldCheck, 
  User 
} from 'lucide-react';
import { AI_KNOWLEDGE_PROMPTS } from '../data/mockData';

export function AssistantScreen({ user, onShowToast }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: `Hello ${user?.name || 'Olivia'}! I am your AI RxTranslate Clinical Assistant. You can ask me to translate prescription labels, explain drug dosages, check for allergic reactions, or clarify doctor instructions.`,
      time: 'Just now'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query,
      time: 'Just now'
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      let reply = '';
      const lower = query.toLowerCase();

      if (lower.includes('side effect') || lower.includes('metformin')) {
        reply = `For Metformin 500mg: Common mild side effects include nausea, stomach upset, or metallic taste. These are minimized by taking your dose with meals. Contact your doctor if you experience persistent dizziness or unusual fatigue.`;
      } else if (lower.includes('ibuprofen') && (lower.includes('pressure') || lower.includes('lisinopril'))) {
        reply = `⚠️ Drug Interaction Notice: Taking regular Ibuprofen with Lisinopril can decrease the blood pressure-lowering effect and stress kidney function. Acetaminophen (Tylenol) is generally a safer alternative for mild pain.`;
      } else if (lower.includes('translate') || lower.includes('spanish')) {
        reply = `🇪🇸 Spanish Translation:\n"Tome una tableta de Metformina de 500 mg por vía oral dos veces al día con los alimentos (desayuno y cena). Manténgase bien hidratado."`;
      } else if (lower.includes('miss') || lower.includes('missed')) {
        reply = `If you miss a dose, take it as soon as you remember with food. However, if it is almost time for your next scheduled dose, skip the missed dose and resume your normal schedule. Never take two doses at once.`;
      } else {
        reply = `Based on your profile (Preferred: ${user?.language || 'Spanish'}, Allergies: ${(user?.allergies || ['Penicillin']).join(', ')}): Always ensure medications are taken as prescribed by your licensed healthcare provider. Let me know if you need specific translations or dosage clarification!`;
      }

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: reply,
        time: 'Just now'
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 900);
  };

  const handleSpeak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div style={{
      background: '#f7faff',
      minHeight: '100%',
      padding: '14px 18px 90px 18px',
      display: 'flex',
      flexDirection: 'column',
      flex: 1
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
        <div style={{
          width: '44px',
          height: '44px',
          borderRadius: '14px',
          background: '#eff6ff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#2563eb'
        }}>
          <Bot size={24} strokeWidth={2.4} />
        </div>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f1d38' }}>
            Clinical AI Assistant
          </h2>
          <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10b981' }} />
            Active • HIPAA Protected Chat
          </div>
        </div>
      </div>

      {/* Suggested Quick Prompt Chips */}
      <div style={{
        display: 'flex',
        gap: '6px',
        overflowX: 'auto',
        paddingBottom: '10px',
        marginBottom: '10px'
      }}>
        {AI_KNOWLEDGE_PROMPTS.slice(0, 3).map((prompt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSend(prompt)}
            style={{
              background: '#ffffff',
              border: '1px solid #dbeafe',
              color: '#2563eb',
              fontSize: '11.5px',
              fontWeight: 600,
              padding: '6px 12px',
              borderRadius: '16px',
              whiteSpace: 'nowrap',
              cursor: 'pointer'
            }}
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Messages Feed */}
      <div className="chat-messages-container" style={{ flex: 1 }}>
        {messages.map((m) => (
          <div key={m.id} className={`chat-bubble ${m.sender}`}>
            <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>
            {m.sender === 'ai' && (
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '6px'
              }}>
                <button
                  type="button"
                  onClick={() => handleSpeak(m.text)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '11px'
                  }}
                  title="Read aloud"
                >
                  <Volume2 size={13} /> Read
                </button>
              </div>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="chat-bubble ai" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={14} color="#2563eb" className="animate-spin" />
            <span style={{ fontSize: '13px', color: '#64748b' }}>AI Rx is thinking...</span>
          </div>
        )}
      </div>

      {/* Input Box */}
      <div style={{
        display: 'flex',
        gap: '8px',
        background: '#ffffff',
        borderRadius: '24px',
        padding: '6px 8px 6px 16px',
        border: '1.5px solid #e2eaf5',
        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
        marginTop: '10px'
      }}>
        <input
          type="text"
          placeholder="Ask anything about your medications..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            fontSize: '14px',
            fontFamily: 'inherit',
            color: '#0f172a'
          }}
        />
        <button
          type="button"
          onClick={() => handleSend()}
          style={{
            width: '38px',
            height: '38px',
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
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

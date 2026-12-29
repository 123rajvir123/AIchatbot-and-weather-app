import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '../lib/api.js';

const CONVERSATION_KEY = 'chatbot_conversation_v1';

const SUGGESTIONS = [
  'Explain quantum computing in simple terms',
  'Write a short poem about rain',
  'Give me 5 tips to stay productive',
];

function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadConversation() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CONVERSATION_KEY));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry) =>
          entry &&
          (entry.role === 'user' || entry.role === 'ai') &&
          typeof entry.text === 'string'
      )
      .map((entry) => ({
        id: entry.id || makeId(),
        role: entry.role,
        text: entry.text,
        isError: Boolean(entry.isError),
      }))
      .slice(-100);
  } catch {
    return [];
  }
}

const Chat = ({ showHistory = false }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(loadConversation);
  const [history, setHistory] = useState([]);
  const [historyError, setHistoryError] = useState('');
  const [clearingHistory, setClearingHistory] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const chatBoxRef = useRef(null);
  const inputRef = useRef(null);

  // Persist the conversation locally so switching pages does not lose it.
  useEffect(() => {
    try {
      localStorage.setItem(CONVERSATION_KEY, JSON.stringify(messages.slice(-100)));
    } catch {
      /* storage may be full or unavailable */
    }
  }, [messages]);

  // Auto-scroll to the newest message.
  useEffect(() => {
    const box = chatBoxRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, loading]);

  // Load search history from the backend when the sidebar is visible.
  useEffect(() => {
    if (!showHistory) return undefined;
    const controller = new AbortController();

    apiFetch('/api/history', { signal: controller.signal })
      .then((data) => {
        setHistory(Array.isArray(data) ? data.filter((item) => item && typeof item.message === 'string') : []);
        setHistoryError('');
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setHistoryError(err.message || 'Could not load search history.');
      });

    return () => controller.abort();
  }, [showHistory]);

  const resizeInput = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    // Include the border so the textarea does not show a scrollbar for a single line.
    const border = el.offsetHeight - el.clientHeight;
    el.style.height = `${Math.min(el.scrollHeight + border, 140)}px`;
  }, []);

  const sendMessage = useCallback(
    async (rawText) => {
      const prompt = String(rawText ?? '').trim();
      if (!prompt || loading) return;

      setError('');
      setMessages((prev) => [...prev, { id: makeId(), role: 'user', text: prompt }]);
      setInput('');
      if (inputRef.current) inputRef.current.style.height = 'auto';
      setLoading(true);

      // Save the prompt to search history (non-blocking — chat still works without a DB).
      apiFetch('/api/history', { method: 'POST', body: { message: prompt } })
        .then((data) => {
          if (showHistory && data?.history?._id) {
            setHistory((prev) => [data.history, ...prev]);
          }
        })
        .catch(() => {
          /* history is optional */
        });

      try {
        const data = await apiFetch('/api/chat', { method: 'POST', body: { prompt } });
        const reply = typeof data?.response === 'string' ? data.response.trim() : '';
        if (!reply) throw new Error('The AI returned an empty response. Please try again.');
        setMessages((prev) => [...prev, { id: makeId(), role: 'ai', text: reply }]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            id: makeId(),
            role: 'ai',
            text: err.message || 'Something went wrong. Please try again.',
            isError: true,
          },
        ]);
        // Give the prompt back so the user can retry easily.
        setInput(prompt);
        requestAnimationFrame(resizeInput);
      } finally {
        setLoading(false);
        inputRef.current?.focus();
      }
    },
    [loading, resizeInput, showHistory]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      sendMessage(input);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setError('');
    setInput('');
    try {
      localStorage.removeItem(CONVERSATION_KEY);
    } catch {
      /* ignore */
    }
    inputRef.current?.focus();
  };

  const handleSaveChat = () => {
    if (messages.length === 0) {
      setError('Nothing to save yet — send a message first.');
      return;
    }
    const text = messages
      .map((entry) => `${entry.role === 'user' ? 'You' : 'AI'}: ${entry.text}`)
      .join('\n\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chat-log-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDeleteHistory = async (id) => {
    const previous = history;
    setHistory((prev) => prev.filter((item) => item._id !== id));
    setHistoryError('');
    try {
      await apiFetch(`/api/history/${id}`, { method: 'DELETE' });
    } catch (err) {
      setHistory(previous);
      setHistoryError(err.message || 'Could not delete that prompt.');
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm('Delete all saved search history?')) return;
    setClearingHistory(true);
    setHistoryError('');
    try {
      await apiFetch('/api/history', { method: 'DELETE' });
      setHistory([]);
    } catch (err) {
      setHistoryError(err.message || 'Could not clear history.');
    } finally {
      setClearingHistory(false);
    }
  };

  const chatCard = (
    <section className="card chat-card" aria-label="AI chat">
      <div className="chat-toolbar">
        <div>
          <h2 className="panel-title">Conversation</h2>
          <p className="muted small">Powered by Gemini AI</p>
        </div>
        <div className="toolbar-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleSaveChat}>
            Save chat
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={handleClearChat}
            disabled={messages.length === 0 && !input}
          >
            Clear chat
          </button>
        </div>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="banner-close"
            onClick={() => setError('')}
            aria-label="Dismiss message"
          >
            ✕
          </button>
        </div>
      )}

      <div className="chat-box" ref={chatBoxRef} role="log" aria-live="polite">
        {messages.length === 0 && !loading && (
          <div className="chat-empty">
            <div className="chat-empty-icon" aria-hidden="true">
              ✨
            </div>
            <h3>Ask me anything</h3>
            <p className="muted">
              Type a question below or start with one of these ideas.
            </p>
            <div className="suggestions">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="chip"
                  onClick={() => sendMessage(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((entry) => (
          <div
            key={entry.id}
            className={`message ${entry.role === 'user' ? 'user-message' : 'ai-message'}${
              entry.isError ? ' error-message' : ''
            }`}
          >
            <span className="message-role">{entry.role === 'user' ? 'You' : 'AI'}</span>
            {/* Rendered as plain text (never as HTML) to prevent XSS. */}
            <div className="message-text">{entry.text}</div>
          </div>
        ))}

        {loading && (
          <div className="message ai-message typing">
            <span className="message-role">AI</span>
            <span className="typing-dots" role="status" aria-label="AI is typing">
              <span />
              <span />
              <span />
            </span>
          </div>
        )}
      </div>

      <form className="chat-form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="chat-input">
          Message
        </label>
        <textarea
          id="chat-input"
          ref={inputRef}
          className="chat-input"
          rows={1}
          value={input}
          onChange={(event) => {
            setInput(event.target.value);
            resizeInput();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything…"
          maxLength={8000}
          disabled={loading}
        />
        <button type="submit" className="btn btn-primary send-btn" disabled={loading || !input.trim()}>
          {loading ? 'Thinking…' : 'Send'}
        </button>
      </form>
      <p className="chat-hint muted small">
        Press <kbd>Enter</kbd> to send · <kbd>Shift</kbd> + <kbd>Enter</kbd> for a new line
      </p>
    </section>
  );

  if (!showHistory) {
    return <div className="chat-embedded">{chatCard}</div>;
  }

  return (
    <div className="chat-layout">
      <aside className="card history-card" aria-label="Search history">
        <div className="history-head">
          <div>
            <h2 className="panel-title">Search history</h2>
            <p className="muted small">
              {history.length} saved prompt{history.length === 1 ? '' : 's'}
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleClearHistory}
              disabled={clearingHistory}
            >
              {clearingHistory ? 'Clearing…' : 'Clear all'}
            </button>
          )}
        </div>

        {historyError && (
          <div className="error-banner small" role="alert">
            <span>{historyError}</span>
          </div>
        )}

        {history.length === 0 ? (
          <p className="history-empty">No saved prompts yet. Send a message and it will show up here.</p>
        ) : (
          <ul className="history-list">
            {history.map((item) => (
              <li key={item._id} className="history-item">
                <button
                  type="button"
                  className="history-text"
                  title="Use this prompt"
                  onClick={() => {
                    setInput(item.message);
                    inputRef.current?.focus();
                    requestAnimationFrame(resizeInput);
                  }}
                >
                  {item.message}
                </button>
                <button
                  type="button"
                  className="history-delete"
                  aria-label={`Delete prompt: ${item.message}`}
                  title="Delete prompt"
                  onClick={() => handleDeleteHistory(item._id)}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {chatCard}
    </div>
  );
};

export function ChatPage() {
  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">AI Assistant</p>
        <h1>Chat</h1>
        <p className="muted">
          Ask anything and get an answer from Gemini. Your prompts are saved to search history.
        </p>
      </header>
      <Chat showHistory />
    </div>
  );
}

export default Chat;

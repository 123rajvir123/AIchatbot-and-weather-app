import { useState } from 'react';
import { useTheme } from '../theme/context.js';
import { loadSettings, saveSettings } from '../lib/storage.js';

const Settings = () => {
  const { theme, setTheme } = useTheme();
  const [defaultCity, setDefaultCity] = useState(() => loadSettings().defaultCity);
  const [savedMessage, setSavedMessage] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    saveSettings({ defaultCity: defaultCity.trim() });
    setSavedMessage('Settings saved. The default city is used on the Weather panel.');
  };

  const handleClearConversation = () => {
    try {
      localStorage.removeItem('chatbot_conversation_v1');
    } catch {
      /* ignore */
    }
    setSavedMessage('Saved conversation cleared from this browser.');
  };

  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">Preferences</p>
        <h1>Settings</h1>
        <p className="muted">Customise the look and defaults of your workspace.</p>
      </header>

      <div className="settings-card card">
        <section className="settings-section">
          <h2 className="panel-title">Appearance</h2>
          <p className="muted small">Choose how the app looks on this device.</p>
          <div className="theme-options" role="group" aria-label="Theme">
            <button
              type="button"
              className={`theme-option${theme === 'dark' ? ' active' : ''}`}
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
            >
              <span aria-hidden="true">🌙</span> Dark
            </button>
            <button
              type="button"
              className={`theme-option${theme === 'light' ? ' active' : ''}`}
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
            >
              <span aria-hidden="true">☀️</span> Light
            </button>
          </div>
        </section>

        <form className="settings-section" onSubmit={handleSubmit}>
          <h2 className="panel-title">Default weather city</h2>
          <p className="muted small">Pre-fills the city field on the Weather panel.</p>
          <div className="settings-row">
            <label className="sr-only" htmlFor="default-city">
              Default city
            </label>
            <input
              id="default-city"
              className="field"
              type="text"
              placeholder="e.g. Ludhiana"
              value={defaultCity}
              onChange={(event) => {
                setDefaultCity(event.target.value);
                setSavedMessage('');
              }}
              maxLength={80}
            />
            <button type="submit" className="btn btn-primary">
              Save
            </button>
          </div>
        </form>

        <section className="settings-section">
          <h2 className="panel-title">Local data</h2>
          <p className="muted small">
            Remove the saved conversation from this browser. Search history in the database can be
            cleared from the Chat page.
          </p>
          <button type="button" className="btn btn-danger" onClick={handleClearConversation}>
            Clear saved conversation
          </button>
        </section>

        {savedMessage && (
          <p className="save-note" role="status">
            {savedMessage}
          </p>
        )}
      </div>
    </div>
  );
};

export default Settings;

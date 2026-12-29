import { Link } from 'react-router-dom';

const FAQS = [
  {
    q: 'How do I ask the chatbot a question?',
    a: 'Open the Chat or Dashboard page, type your question in the message box and press Enter (or click Send). Use Shift + Enter to add a new line.',
  },
  {
    q: 'Why did the AI not reply?',
    a: 'The AI reply failed. Check that the backend is running on port 3001, and that GEMINI_API_KEY and GEMINI_MODEL in chatbot-backend/.env are valid. The error bubble shows the exact reason returned by the server.',
  },
  {
    q: 'Weather search is not working?',
    a: 'Make sure WEATHER_API_KEY in chatbot-backend/.env is a valid OpenWeatherMap key, then try a city name such as "London" or "New Delhi".',
  },
  {
    q: 'Where is my search history stored?',
    a: 'Prompts are saved in MongoDB through the backend API. You can click a history item to reuse it, delete a single item with ×, or clear everything with "Clear all".',
  },
  {
    q: 'How do I save or clear a conversation?',
    a: 'Use "Save chat" to download the current conversation as a text file, and "Clear chat" to remove it from this browser.',
  },
  {
    q: 'Does the sign-in use a password?',
    a: 'No. Sign-in is a simple demo profile: your name and email are stored in MongoDB and remembered in this browser.',
  },
];

const Help = () => (
  <div className="page">
    <header className="page-head">
      <p className="eyebrow">Support</p>
      <h1>Help &amp; FAQ</h1>
      <p className="muted">Quick answers to common questions.</p>
    </header>

    <div className="faq-grid">
      {FAQS.map((item) => (
        <article key={item.q} className="card faq-card">
          <h3>{item.q}</h3>
          <p className="muted">{item.a}</p>
        </article>
      ))}
    </div>

    <p className="muted help-footer">
      Still stuck? Check the <code>README.md</code> setup steps or open the{' '}
      <Link to="/settings">Settings</Link> page.
    </p>
  </div>
);

export default Help;

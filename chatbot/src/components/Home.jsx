import { Link } from 'react-router-dom';

const FEATURES = [
  {
    icon: '💬',
    title: 'Gemini-powered chat',
    text: 'Ask questions, brainstorm ideas or get explanations — responses stream back in seconds.',
  },
  {
    icon: '🌦️',
    title: 'Live weather',
    text: 'Search any city and get the current temperature, conditions, humidity and wind.',
  },
  {
    icon: '🕘',
    title: 'Search history',
    text: 'Your prompts are saved so you can revisit or clear them whenever you like.',
  },
];

const Home = ({ user }) => (
  <div className="page">
    <section className="hero">
      <span className="hero-badge">AI Chatbot &amp; Weather</span>
      <h1>
        {user ? `Welcome back, ${user.name.trim().split(/\s+/)[0]}!` : 'Your AI assistant,'}
        <br />
        <span className="gradient-text">with the weather built in.</span>
      </h1>
      <p className="hero-sub">
        Chat with Gemini AI and check live weather for any city — all in one clean, fast dashboard.
      </p>
      <div className="hero-actions">
        <Link to="/chat" className="btn btn-primary">
          Start chatting
        </Link>
        <Link to="/dashboard" className="btn btn-ghost">
          Open dashboard
        </Link>
      </div>
    </section>

    <section className="feature-grid" aria-label="Features">
      {FEATURES.map((feature) => (
        <article key={feature.title} className="card feature-card">
          <div className="feature-icon" aria-hidden="true">
            {feature.icon}
          </div>
          <h3>{feature.title}</h3>
          <p className="muted">{feature.text}</p>
        </article>
      ))}
    </section>
  </div>
);

export default Home;

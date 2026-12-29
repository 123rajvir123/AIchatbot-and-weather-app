const STACK = [
  {
    icon: '⚛️',
    title: 'Frontend',
    text: 'React 19 + Vite with React Router, a responsive layout and a light/dark theme.',
  },
  {
    icon: '🛠️',
    title: 'Backend',
    text: 'Node.js + Express REST API with MongoDB (Mongoose) for users and search history.',
  },
  {
    icon: '🤖',
    title: 'Gemini AI',
    text: 'Google Gemini generates chat replies through the official @google/genai SDK.',
  },
  {
    icon: '🌦️',
    title: 'Weather',
    text: 'Live weather data from OpenWeatherMap, proxied safely through the backend.',
  },
];

const About = () => (
  <div className="page">
    <header className="page-head">
      <p className="eyebrow">About</p>
      <h1>About this project</h1>
      <p className="muted">
        An AI-powered chatbot with live weather, built with React and Node.js. Ask Gemini anything and
        check the weather for any city from one dashboard.
      </p>
    </header>

    <div className="feature-grid feature-grid-2">
      {STACK.map((item) => (
        <article key={item.title} className="card feature-card">
          <div className="feature-icon" aria-hidden="true">
            {item.icon}
          </div>
          <h3>{item.title}</h3>
          <p className="muted">{item.text}</p>
        </article>
      ))}
    </div>
  </div>
);

export default About;

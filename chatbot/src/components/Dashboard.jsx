import Chat from './Chat';
import Weatherr from './Weatherr';

const Dashboard = () => {
  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">Dashboard</p>
        <h1>AI Chatbot &amp; Weather</h1>
        <p className="muted">Chat with Gemini and check the weather side by side.</p>
      </header>

      <div className="dashboard-grid">
        <Chat />
        <Weatherr />
      </div>
    </div>
  );
};

export default Dashboard;

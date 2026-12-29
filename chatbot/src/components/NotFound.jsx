import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="page">
    <div className="card empty-state">
      <p className="empty-code">404</p>
      <h1>Page not found</h1>
      <p className="muted">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Back to Home
      </Link>
    </div>
  </div>
);

export default NotFound;

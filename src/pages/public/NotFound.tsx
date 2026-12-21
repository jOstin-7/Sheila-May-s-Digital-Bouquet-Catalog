import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="wrap section">
      <h1>Page not found</h1>
      <p>This page doesn't exist. Try the catalog or go back home.</p>
      <Link to="/catalog" className="btn">Browse the catalog</Link>
    </div>
  )
}

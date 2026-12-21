import { Link } from 'react-router-dom'

export default function Login() {
  return (
    <div className="login">
      <form>
        <h1>Staff login</h1>
        <label className="f">Username<input type="text" autoComplete="username" /></label>
        <label className="f">Password<input type="password" autoComplete="current-password" /></label>
        <Link to="/admin" className="btn">Log in</Link>
        <p className="meta"><Link to="/">Back to the public site</Link></p>
      </form>
    </div>
  )
}

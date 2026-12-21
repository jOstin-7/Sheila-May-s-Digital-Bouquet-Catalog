import { Link } from 'react-router-dom'

export default function Login() {
  return (
    <div className="grid min-h-screen place-items-center bg-blush">
      <form className="grid w-[min(380px,92vw)] gap-4 bg-white p-8">
        <h1 className="m-0 text-[1.8rem]">Staff login</h1>
        <label className="field">Username<input type="text" autoComplete="username" /></label>
        <label className="field">Password<input type="password" autoComplete="current-password" /></label>
        <Link to="/admin" className="btn">Log in</Link>
        <p className="text-[.9rem] text-stone"><Link to="/">Back to the public site</Link></p>
      </form>
    </div>
  )
}

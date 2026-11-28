import { useState } from 'react'
import Logo from '../components/Logo'
import { signInWithGoogle } from '../lib/auth'

export default function SignIn() {
  const [error, setError] = useState('')
  return (
    <main className="center">
      <div style={{ justifySelf: 'center' }}><Logo size={56} /></div>
      <h1>Muhurat</h1>
      <p className="muted">Plan your Instagram and Facebook posts on a calendar, approve them, and they post on time.</p>
      <button className="btn primary" onClick={() => signInWithGoogle('/').catch((e: Error) => setError(e.message))}>Continue with Google</button>
      {error && <p className="error">{error}</p>}
    </main>
  )
}

import { useState } from 'react'
import { useAuth } from '../features/auth/AuthContext'
import { useHashRoute } from '../lib/router'

export default function LoginPage() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const { login } = useAuth()
    const [, navigate] = useHashRoute()

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)

        if (!username || !password) {
            setError('Please enter both username and password!')
            return
        }

        setLoading(true)
        try {
            await login(username, password)
            // Redirect to home page on successful login
            navigate('home')
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message)
            } else {
                setError('Login failed. Please try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    const goToRegister = () => {
        navigate('register')
    }

    return (
        <div className="stack">
            <div className="card">
                <h1>Login</h1>
                <form className="stack" onSubmit={onSubmit}>
                    <input
                        className="input"
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        autoComplete="username"
                    />
                    <input
                        className="input"
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        autoComplete="current-password"
                    />

                    {error && (
                        <p className="muted" style={{ color: '#b91c1c' }}>
                            {error}
                        </p>
                    )}

                    <button className="btn" type="submit" disabled={loading}>
                        {loading ? 'Logging in…' : 'Login'}
                    </button>
                </form>

                <div style={{ marginTop: '16px', textAlign: 'center' }}>
                    <p className="muted">
                        Don't have an account?{' '}
                        <a
                            href="#/register"
                            onClick={(e) => { e.preventDefault(); goToRegister(); }}
                            style={{ color: '#2563eb', textDecoration: 'underline' }}
                        >
                            Register here
                        </a>
                    </p>
                </div>

                <p className="muted">Backend endpoint: <code>POST /api/public/login</code></p>
            </div>
        </div>
    )
}
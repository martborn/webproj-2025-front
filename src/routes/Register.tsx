import { useState } from 'react'
import * as React from "react"
import { useHashRoute } from '../lib/router'

export default function RegisterPage() {
    const [username, setUsername] = useState('')
    const [fullname, setFullname] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    const [, navigate] = useHashRoute()

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        setSuccess(false)

        if (!username || !fullname || !email || !password || !confirm) {
            setError('Please fill out all fields!')
            return
        }
        if (!email.includes('@')) {
            setError('Invalid email!')
            return
        }
        if (password.length < 8) {
            setError('Password must be at least 8 characters!')
            return
        }
        if (password !== confirm) {
            setError('Passwords do not match!')
            return
        }

        setLoading(true)
        try {
            const response = await fetch('/api/public/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username,
                    fullName: fullname,
                    email,
                    password
                })
            })

            if (!response.ok) {
                const text = await response.text()
                throw new Error(`Backend error ${response.status}: ${text}`)
            }

            const data = await response.json()
            console.log('User created:', data)
            setSuccess(true)

            // clear form
            setUsername('')
            setFullname('')
            setEmail('')
            setPassword('')
            setConfirm('')
        } catch (err) {
            if (err instanceof Error) {
                console.error('Registration error:', err)
                setError(err.message)
            } else {
                console.error('Unexpected error:', err)
                setError('Unknown error')
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="stack">
            <div className="card">
                <h1>Registration</h1>
                <form className="stack" onSubmit={onSubmit}>
                    <input className="input" type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
                    <input className="input" type="text" placeholder="Full name" value={fullname} onChange={e => setFullname(e.target.value)} />
                    <input className="input" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
                    <input className="input" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
                    <input className="input" type="password" placeholder="Repeat password" value={confirm} onChange={e => setConfirm(e.target.value)} />

                    {error && <p className="muted" style={{ color: '#b91c1c' }}>{error}</p>}
                    {success && (
                        <p className="muted" style={{ color: '#15803d' }}>
                            User successfully created! Redirecting to login...
                        </p>
                    )}

                    <button className="btn" type="submit" disabled={loading}>
                        {loading ? 'Sending…' : 'Create Account'}
                    </button>
                </form>
                <p className="muted">Backend endpoint: <code>POST /api/public/users</code></p>

                <div style={{ marginTop: '16px', textAlign: 'center' }}>
                    <p className="muted">
                        Already have an account?{' '}
                        <a
                            href="#/login"
                            onClick={(e) => { e.preventDefault(); navigate('login'); }}
                            style={{ color: '#2563eb', textDecoration: 'underline' }}
                        >
                            Login here
                        </a>
                    </p>
                </div>
            </div>
        </div>
    )
}

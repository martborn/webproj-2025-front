import { useEffect, useState } from 'react'

type User = {
    id: number
    username: string
    fullName?: string
    email: string
    role: 'USER' | 'ADMIN'
    account?: string
    accountNumber?: string
}

export default function ProfilePage() {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')

    const getToken = () => {
        try {
            return localStorage.getItem('auth_token')
        } catch {
            return null
        }
    }

    useEffect(() => {
        const run = async () => {
            setLoading(true)
            setError(null)
            try {
                const token = getToken()
                if (!token) {
                    setError('Not authenticated')
                    setLoading(false)
                    return
                }

                const res = await fetch('/api/users/me', {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                })

                if (res.status === 401 || res.status === 403) {
                    setError('Unauthorized')
                    setLoading(false)
                    return
                }

                if (!res.ok) {
                    const text = await res.text()
                    throw new Error(`Failed to load profile: ${res.status} ${text}`)
                }

                const data: User = await res.json()
                setUser(data)
                setFullName(data.fullName ?? '')
                setEmail(data.email)
            } catch (e) {
                console.warn('Profile load error:', e)
                setError(e instanceof Error ? e.message : 'Unknown error')
            } finally {
                setLoading(false)
            }
        }
        run()
    }, [])


    const onUpdate = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        try {
            const token = getToken()
            if (!token) {
                setError('Not authenticated')
                return
            }

            const res = await fetch('/api/users/me', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ fullName, email }),
            })

            if (res.status === 401 || res.status === 403) {
                setError('Unauthorized')
                return
            }

            if (!res.ok) {
                const text = await res.text()
                throw new Error(`Update failed: ${res.status} ${text}`)
            }

            const data: User = await res.json()
            setUser(data)
            setFullName(data.fullName ?? '')
            setEmail(data.email)
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Unknown error')
        }
    }

    const onDelete = async () => {
        if (!confirm('Are you sure you want to delete your account?')) return
        setError(null)
        try {
            const token = getToken()
            if (!token) {
                setError('Not authenticated')
                return
            }

            const res = await fetch('/api/users/me', {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })

            if (res.status === 401 || res.status === 403) {
                setError('Unauthorized')
                return
            }

            if (!res.ok) {
                const text = await res.text()
                throw new Error(`Delete failed: ${res.status} ${text}`)
            }

            localStorage.removeItem('auth_token')
            localStorage.removeItem('auth_user')

            alert('Account deleted')
            location.hash = '#/register'
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Unknown error')
        }
    }

    if (loading) return <div className="container page">Loading…</div>
    if (error) return <div className="container page" style={{ color: '#b91c1c' }}>{error}</div>
    if (!user) return <div className="container page">No user</div>

    return (
        <main className="container page">
            <div className="stack">
                <div className="card">
                    <h1>Your profile</h1>
                    <p className="muted">Username: <strong>{user.username}</strong></p>
                    <p className="muted">Role: <strong>{user.role}</strong></p>
                    {user.accountNumber && <p className="muted">Account №: {user.accountNumber}</p>}
                    {user.account && <p className="muted">Balance: {user.account}</p>}
                </div>

                <div className="card">
                    <h2>Update</h2>
                    <form className="stack" onSubmit={onUpdate}>
                        <input
                            className="input"
                            type="text"
                            placeholder="Full name"
                            value={fullName}
                            onChange={e => setFullName(e.target.value)}
                        />
                        <input
                            className="input"
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                        />
                        <button className="btn" type="submit">Save changes</button>
                    </form>
                </div>

                <div className="card">
                    <h2>Danger zone</h2>
                    <button
                        className="btn"
                        onClick={onDelete}
                        style={{ borderColor: '#ef4444', color: '#ef4444' }}
                    >
                        Delete account
                    </button>
                </div>
            </div>
        </main>
    )
}

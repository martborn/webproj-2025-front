import { useEffect, useState } from 'react'
import { getStartup } from './startups.api'
import type { Startup } from './startups.types'
import { useAuth } from '../auth/AuthContext'
import { createInvestment } from '../investments/investments.api'
import '../homepage/Home.css'

function getIdFromHash(): number | null {
    const hash = location.hash // "#/startup?id=101"
    const [, query] = hash.split('?')
    const params = new URLSearchParams(query || '')
    const idStr = params.get('id')
    const id = idStr ? Number(idStr) : NaN
    return Number.isNaN(id) ? null : id
}

export default function StartupDetailsPage() {
    const { user, isAuthenticated } = useAuth()

    const [startup, setStartup] = useState<Startup | null>(null)
    const [amount, setAmount] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [busy, setBusy] = useState(false)

    useEffect(() => {
        const id = getIdFromHash()
        if (id == null) {
            setError('No startup id in URL')
            setLoading(false)
            return
        }

        const run = async () => {
            setLoading(true)
            setError(null)
            try {
                const data = await getStartup(id)
                setStartup(data)
            } catch (e) {
                setError(e instanceof Error ? e.message : 'Failed to load startup')
            } finally {
                setLoading(false)
            }
        }

        run()
    }, [])

    const onInvest = async () => {
        if (!startup) return
        setError(null)
        setSuccess(null)

        if (!isAuthenticated || !user) {
            setError('You must be logged in to invest.')
            return
        }

        const raw = amount
        const val = Number(raw)
        if (!raw || Number.isNaN(val)) { setError('Please enter a number'); return }
        if (val <= 0) { setError('Amount must be positive'); return }
        if (startup.minTicket != null && val < startup.minTicket) { setError(`Min ticket is ${startup.minTicket}`); return }
        if (startup.maxTicket != null && val > startup.maxTicket) { setError(`Max ticket is ${startup.maxTicket}`); return }

        setBusy(true)
        try {
            const res = await createInvestment({
                userId: user.id,
                startupId: startup.id,
                amount: val,
            })
            setSuccess(`Invested ${res.amount.toFixed(2)} €. New raised: ${res.startupNewRaised.toFixed(2)} €`)
            setAmount('')
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to invest')
        } finally {
            setBusy(false)
        }
    }

    if (loading) return <div className="card"><p className="muted">Loading…</p></div>
    if (error) return <div className="card"><p className="muted" style={{ color: '#b91c1c' }}>{error}</p></div>
    if (!startup) return <div className="card"><p className="muted">Startup not found</p></div>

    return (
        <div className="stack">
            <section className="hero" style={{ margin: 0, borderRadius: 16, padding: '36px 24px' }}>
                <div className="hero-content">
                    <h1 className="hero-title" style={{ marginBottom: 10 }}>{startup.name}</h1>
                    <p className="hero-subtitle" style={{ marginBottom: 0 }}>
                        {startup.industry ?? '—'} • {startup.stage ?? '—'}
                    </p>
                </div>
            </section>

            <div className="card">
                {startup.shortDescription && <p className="muted">{startup.shortDescription}</p>}
                <div className="row" style={{ gap: 16, flexWrap: 'wrap', marginTop: 8, justifyContent: 'flex-start' }}>
                    <span className="muted">Raised: <strong>{startup.raised?.toFixed(2) ?? '—'} €</strong></span>
                    <span className="muted">Min ticket: <strong>{startup.minTicket?.toFixed(2) ?? '—'} €</strong></span>
                    <span className="muted">Max ticket: <strong>{startup.maxTicket?.toFixed(2) ?? '—'} €</strong></span>
                </div>
            </div>

            <div className="card">
                <h2 style={{ marginTop: 0 }}>Invest in this startup</h2>

                {!isAuthenticated && <p className="muted">Please log in to invest.</p>}

                <div className="row" style={{ gap: 8, justifyContent: 'flex-start' }}>
                    <input
                        className="input"
                        placeholder="Amount"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        inputMode="decimal"
                        style={{ maxWidth: 180 }}
                    />
                    <button className="btn btn-primary" onClick={onInvest} disabled={!isAuthenticated || busy}>
                        {busy ? 'Investing…' : 'Invest'}
                    </button>
                </div>

                {success && <p className="muted" style={{ color: '#15803d' }}>{success}</p>}
                {error && <p className="muted" style={{ color: '#b91c1c' }}>{error}</p>}
            </div>
        </div>
    )
}

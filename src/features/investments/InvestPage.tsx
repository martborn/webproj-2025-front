import { useState } from 'react'
import StartupsList from '../startups/StartupsList'
import type { Startup } from '../startups/startups.types'
import { createInvestment } from './investments.api'
import { useAuth } from '../auth/AuthContext'
import '../homepage/Home.css'

type AmountMap = Record<number, string>

export default function InvestPage() {
    const [amounts, setAmounts] = useState<AmountMap>({})
    const [busyId, setBusyId] = useState<number | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    const { user, isAuthenticated } = useAuth()

    const onChange = (startupId: number, value: string) => {
        setAmounts(a => ({ ...a, [startupId]: value }))
    }

    const onInvest = async (s: Startup) => {
        setError(null)
        setSuccess(null)

        if (!isAuthenticated || !user) {
            setError('You must be logged in to invest.')
            return
        }

        const raw = amounts[s.id] ?? ''
        const amount = Number(raw)

        if (!raw || Number.isNaN(amount)) { setError('Please enter a number.'); return }
        if (amount <= 0) { setError('Amount must be positive.'); return }
        if (s.minTicket != null && amount < s.minTicket) { setError(`Min ticket is ${s.minTicket}`); return }
        if (s.maxTicket != null && amount > s.maxTicket) { setError(`Max ticket is ${s.maxTicket}`); return }

        setBusyId(s.id)
        try {
            const res = await createInvestment({
                userId: user.id,
                startupId: s.id,
                amount,
            })
            setSuccess(`Invested ${res.amount.toFixed(2)} €. New raised: ${res.startupNewRaised.toFixed(2)} €.`)
            setAmounts(a => ({ ...a, [s.id]: '' }))
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to invest')
        } finally {
            setBusyId(null)
        }
    }

    return (
        <div className="stack">
            {/* HERO */}
            <section className="hero" style={{ margin: 0, borderRadius: 16, padding: '36px 24px' }}>
                <div className="hero-content">
                    <h1 className="hero-title" style={{ marginBottom: 10 }}>
                        🚀 Startups
                    </h1>
                    <p className="hero-subtitle" style={{ marginBottom: 0 }}>
                        Invest in TalTech startups and track your portfolio.
                    </p>
                    <div className="hero-actions" style={{ marginTop: 18 }}>
                        {!isAuthenticated ? (
                            <span className="btn btn-secondary btn-large" style={{ cursor: 'default' }}>
                Log in to invest
              </span>
                        ) : (
                            <span className="btn btn-primary btn-large" style={{ cursor: 'default' }}>
                You’re ready to invest
              </span>
                        )}
                    </div>
                </div>
            </section>

            {/* MESSAGES */}
            {error && <div className="card"><p className="muted" style={{ color: '#b91c1c' }}>{error}</p></div>}
            {success && <div className="card"><p className="muted" style={{ color: '#15803d' }}>{success}</p></div>}

            {!isAuthenticated && (
                <div className="card">
                    <p className="muted">Please log in to make investments.</p>
                </div>
            )}

            {/* LIST */}
            <StartupsList
                renderActions={(s: Startup) => (
                    <div className="row" style={{ gap: 8, justifyContent: 'flex-end' }}>
                        <input
                            className="input"
                            placeholder="Amount"
                            value={amounts[s.id] ?? ''}
                            onChange={e => onChange(s.id, e.target.value)}
                            style={{ width: 140 }}
                            inputMode="decimal"
                        />
                        <button
                            className="btn btn-primary"
                            onClick={() => onInvest(s)}
                            disabled={busyId === s.id || !isAuthenticated}
                        >
                            {busyId === s.id ? 'Investing…' : 'Invest'}
                        </button>
                    </div>
                )}
            />
        </div>
    )
}

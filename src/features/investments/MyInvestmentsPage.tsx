import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { getInvestmentsForUser } from './investments.api'
import type { InvestmentResponse } from './investments.types'
import '../homepage/Home.css'

export default function MyInvestmentsPage() {
    const { user, isAuthenticated } = useAuth()
    const [items, setItems] = useState<InvestmentResponse[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const run = async () => {
            if (!isAuthenticated || !user) return
            setLoading(true)
            setError(null)
            try {
                const page = await getInvestmentsForUser(user.id, 0, 50)
                setItems(page.content)
            } catch (e) {
                setError(e instanceof Error ? e.message : 'Failed to load investments')
            } finally {
                setLoading(false)
            }
        }
        run()
    }, [isAuthenticated, user])

    if (!isAuthenticated) {
        return (
            <div className="stack">
                <section className="hero" style={{ margin: 0, borderRadius: 16, padding: '36px 24px' }}>
                    <div className="hero-content">
                        <h1 className="hero-title" style={{ marginBottom: 10 }}>📈 My investments</h1>
                        <p className="hero-subtitle" style={{ marginBottom: 0 }}>
                            Log in to view your portfolio.
                        </p>
                    </div>
                </section>

                <div className="card">
                    <p className="muted">Please log in to view your portfolio.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="stack">
            <section className="hero" style={{ margin: 0, borderRadius: 16, padding: '36px 24px' }}>
                <div className="hero-content">
                    <h1 className="hero-title" style={{ marginBottom: 10 }}>📈 My investments</h1>
                    <p className="hero-subtitle" style={{ marginBottom: 0 }}>
                        Overview of your startup investments.
                    </p>
                </div>
            </section>

            {loading && <div className="card"><p className="muted">Loading…</p></div>}

            {error && !loading && (
                <div className="card">
                    <p className="muted" style={{ color: '#b91c1c' }}>{error}</p>
                </div>
            )}

            {!loading && !error && items.length === 0 && (
                <div className="card">
                    <p className="muted">You have no investments yet.</p>
                </div>
            )}

            {!loading && !error && items.length > 0 && (
                <div className="stack">
                    {items.map(inv => (
                        <div className="card" key={inv.investmentId}>
                            <div className="row" style={{ justifyContent: 'space-between' }}>
                                <div>
                                    <strong>Startup #{inv.startupId}</strong>
                                    <p className="muted" style={{ marginTop: 4 }}>
                                        Amount: {inv.amount.toFixed(2)} €
                                    </p>
                                </div>
                                <div className="muted">
                                    {new Date(inv.timestamp).toLocaleString()}
                                </div>
                            </div>
                            <p className="muted" style={{ marginTop: 6 }}>
                                Balance after: {inv.userNewBalance.toFixed(2)} €<br />
                                Startup raised: {inv.startupNewRaised.toFixed(2)} €
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

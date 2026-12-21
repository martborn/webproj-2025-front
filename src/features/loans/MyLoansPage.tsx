import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { loansApi } from './loans.api'
import type { LoanDto } from './loans.types'
import '../homepage/Home.css' // reuse homepage hero styles

export default function MyLoansPage() {
    const { isAuthenticated, user } = useAuth()

    const [items, setItems] = useState<LoanDto[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!isAuthenticated) {
            setItems([])
            setError(null)
            setLoading(false)
            return
        }

        const run = async () => {
            setLoading(true)
            setError(null)
            try {
                const data = await loansApi.myLoans()
                setItems(data)
            } catch (e: unknown) {
                const msg = e instanceof Error ? e.message : String(e)
                setError(msg || 'Failed to load loans')
            } finally {
                setLoading(false)
            }
        }

        run()
    }, [isAuthenticated])

    const fmtMoney = (n: number) =>
        Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

    return (
        <div className="stack">
            {/* HERO */}
            <section
                className="hero"
                style={{ margin: 0, borderRadius: 16, padding: '36px 24px' }}
            >
                <div className="hero-content">
                    <h1 className="hero-title" style={{ marginBottom: 10 }}>
                        📄 My loans
                    </h1>
                    <p className="hero-subtitle" style={{ marginBottom: 0 }}>
                        Track your active and past loans with LHT Bank.
                    </p>

                    <div className="hero-actions" style={{ marginTop: 18 }}>
                        {isAuthenticated ? (
                            <span className="btn btn-primary btn-large" style={{ cursor: 'default' }}>
                Borrower: {user?.fullName || user?.username || '—'}
              </span>
                        ) : (
                            <span className="btn btn-secondary btn-large" style={{ cursor: 'default' }}>
                Please log in
              </span>
                        )}
                    </div>
                </div>
            </section>

            {/* Not logged in */}
            {!isAuthenticated && (
                <div className="card">
                    <h1>My loans</h1>
                    <p className="muted">Please log in to see your loans.</p>
                </div>
            )}

            {/* Logged in: status/messages */}
            {isAuthenticated && (
                <>
                    <div className="card">
                        <h1>My loans</h1>
                        <p className="muted">
                            Overview of your active and past loans with LHT Bank.
                            {user && (
                                <>
                                    {' '}
                                    Borrower: <strong>{user.fullName || user.username}</strong>
                                </>
                            )}
                        </p>
                    </div>

                    {loading && (
                        <div className="card">
                            <p className="muted">Loading…</p>
                        </div>
                    )}

                    {error && !loading && (
                        <div className="card">
                            <p className="muted" style={{ color: '#b91c1c' }}>
                                {error}
                            </p>
                        </div>
                    )}

                    {!loading && !error && items.length === 0 && (
                        <div className="card">
                            <p className="muted">You have no loans yet.</p>
                        </div>
                    )}

                    {!loading && !error && items.length > 0 && (
                        <div className="stack">
                            {items.map(loan => (
                                <div key={loan.id} className="card">
                                    <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <strong style={{ fontSize: 16 }}>
                                                {fmtMoney(loan.principal)} € · {loan.termMonths} months
                                            </strong>
                                            <p className="muted" style={{ marginTop: 6, lineHeight: 1.5 }}>
                                                Monthly payment: {fmtMoney(loan.monthlyPayment)} €<br />
                                                Remaining principal: {fmtMoney(loan.remainingPrincipal)} €
                                            </p>
                                        </div>

                                        <div className="muted" style={{ textAlign: 'right', lineHeight: 1.5 }}>
                                            <div>Status: <strong>{loan.status}</strong></div>
                                            <div>
                                                Started:{' '}
                                                <strong>{new Date(loan.createdAt).toLocaleDateString()}</strong>
                                            </div>
                                            <div>
                                                Interest:{' '}
                                                <strong>{(loan.interestRate * 100).toFixed(2)}%</strong>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

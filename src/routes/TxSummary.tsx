import '../features/transactions/Transactions.css'
import { useState } from 'react'
import { transactionsApi } from '../features/transactions'
import type { TransactionSummaryDto } from '../features/transactions'

const toIsoOrUndefined = (v?: string, endOfMinute = false) => {
    if (!v) return undefined
    const d = new Date(v)
    if (Number.isNaN(d.getTime())) return undefined
    if (endOfMinute) d.setSeconds(59, 999)
    return d.toISOString()
}
const fmt = (v?: number | string) => v == null ? '-' : Number(v).toFixed(2)

export default function TxSummaryPage() {
    const [summary, setSummary] = useState<TransactionSummaryDto | null>(null)
    const [fromLocal, setFromLocal] = useState('')
    const [toLocal, setToLocal] = useState('')
    const [loading, setLoading] = useState(false)
    const [err, setErr] = useState<string | null>(null)

    async function load() {
        setErr(null); setLoading(true)
        try {
            const data = await transactionsApi.summary({
                from: toIsoOrUndefined(fromLocal),
                to:   toIsoOrUndefined(toLocal, true),
            })
            setSummary(data)
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : String(e)
            setErr(msg || 'Failed to load summary')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="container page tx-page">
            <div className="stack">
                <div className="card tx-card">
                    <h1>Summary</h1>

                    <div className="row tx-summary-controls">
                        <label className="stack tx-summary-field">
                            <span className="muted">From</span>
                            <input className="input tx-input" type="datetime-local" value={fromLocal}
                                   onChange={e => setFromLocal(e.target.value)} />
                        </label>
                        <label className="stack tx-summary-field">
                            <span className="muted">To</span>
                            <input className="input tx-input" type="datetime-local" value={toLocal}
                                   onChange={e => setToLocal(e.target.value)} />
                        </label>
                        <button className="btn tx-primary" onClick={load}>
                            {loading ? 'Loading…' : 'Show summary'}
                        </button>
                    </div>

                    {err && <p className="muted tx-error">{err}</p>}

                    {summary && (
                        <div className="tx-summary-grid">
                            <div className="tx-item tx-grid">
                                <div className="muted">Sent</div>
                                <strong>{fmt(summary.sent)} €</strong>
                            </div>
                            <div className="tx-item tx-grid">
                                <div className="muted">Received</div>
                                <strong>{fmt(summary.received)} €</strong>
                            </div>
                            <div className="tx-item tx-grid">
                                <div className="muted">Net</div>
                                <strong>{fmt(summary.net)} €</strong>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

import '../features/transactions/Transactions.css'
import { useState } from 'react'
import { transactionsApi } from '../features/transactions'
import type { TransactionDto } from '../features/transactions'

export default function TxHistoryPage() {
    const [account, setAccount] = useState('')
    const [items, setItems] = useState<TransactionDto[]>([])
    const [loading, setLoading] = useState(false)
    const [err, setErr] = useState<string | null>(null)

    async function load() {
        if (!account) { setItems([]); return }
        setLoading(true); setErr(null)
        try {
            const data = await transactionsApi.listByAccount(account.trim())
            setItems(data)
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : String(e)
            setErr(msg || 'Failed to load history')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="container page tx-page">
            <div className="stack">
                <div className="card tx-card">
                    <h1>History</h1>
                    <div className="row tx-history-controls">
                        <input className="input tx-input" placeholder="Account number (EE…)" value={account}
                               onChange={e => setAccount(e.target.value)} />
                        <button className="btn tx-primary" onClick={load}>Refresh</button>
                    </div>

                    {loading ? (
                        <p className="muted">Loading…</p>
                    ) : err ? (
                        <p className="muted tx-error">{err}</p>
                    ) : items.length === 0 ? (
                        <p className="muted">No transactions.</p>
                    ) : (
                        <ul className="stack tx-history-list">
                            {items.map(tx => (
                                <li key={tx.id} className="tx-item">
                                    <div className="row tx-history-header">
                                        <strong className={"tx-amount"}>{Number(tx.amount).toFixed(2)} €</strong>
                                        <span className="muted">{new Date(tx.createdAt).toLocaleString()}</span>
                                    </div>
                                    <div className="muted tx-history-meta">
                                        From #{tx.senderName ?? tx.senderAccount} → To #{tx.recipientName ?? tx.recipientAccount}
                                    </div>
                                    {tx.description && <div className={"tx-history-desc"}>{tx.description}</div>}
                                    <div className="muted tx-history-status">Status: {tx.status}</div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    )
}

import '../features/transactions/Transactions.css'
import { useEffect, useState } from 'react'
import { transactionsApi } from '../features/transactions'
import type { TransactionCreateDto, ContactDto } from '../features/transactions'

export default function TxTransferPage() {
    const [form, setForm] = useState<TransactionCreateDto>({
        senderAccount: '',
        recipientAccount: '',
        amount: 0,
        description: '',
    })
    const [sending, setSending] = useState(false)
    const [sendMsg, setSendMsg] = useState<string | null>(null)
    const [sendErr, setSendErr] = useState<string | null>(null)

    const [contacts, setContacts] = useState<ContactDto[]>([])
    const [contactsErr, setContactsErr] = useState<string | null>(null)
    const [loadingContacts, setLoadingContacts] = useState(false)

    const update = <K extends keyof TransactionCreateDto>(k: K, v: TransactionCreateDto[K]) =>
        setForm(p => ({ ...p, [k]: v }))

    async function submit(e: React.FormEvent) {
        e.preventDefault()
        setSendErr(null); setSendMsg(null); setSending(true)
        try {
            await transactionsApi.create({ ...form, amount: Number(form.amount) })
            setSendMsg('Transfer completed.')
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : String(e)
            setSendErr(msg || 'Transfer failed')
        } finally {
            setSending(false)
        }
    }

    async function loadContacts() {
        setContactsErr(null); setLoadingContacts(true)
        try {
            const list = await transactionsApi.contacts(10)
            setContacts(list)
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : String(e)
            setContactsErr(msg || 'Failed to load contacts')
        } finally {
            setLoadingContacts(false)
        }
    }

    useEffect(() => { loadContacts() }, [])

    const fmt = (v?: number | string) => v == null ? '-' : Number(v).toFixed(2)

    return (
        <div className="container page tx-page">
            <div className="stack tx-grid">
                <div className="card tx-card">
                    <h1>Send money</h1>
                    <form className="stack tx-form" onSubmit={submit}>
                        <input className="input tx-input" placeholder="Sender account (EE…)" value={form.senderAccount}
                               onChange={e => update('senderAccount', e.target.value)} required />
                        <input className="input tx-input" placeholder="Recipient account (EE…)" value={form.recipientAccount}
                               onChange={e => update('recipientAccount', e.target.value)} required />
                        <input className="input tx-input" type="number" step="0.01" min="0.01" placeholder="Amount" value={form.amount}
                               onChange={e => update('amount', Number(e.target.value))} required />
                        <input className="input tx-input" placeholder="Description (optional)" value={form.description ?? ''}
                               onChange={e => update('description', e.target.value)} />
                        <button className="btn tx-primary" type="submit" disabled={sending}>
                            {sending ? 'Sending…' : 'Send'}
                        </button>
                        {sendMsg && <p className="muted tx-success">{sendMsg}</p>}
                        {sendErr && <p className="muted tx-error">{sendErr}</p>}
                    </form>
                </div>

                <div className="card tx-card">
                    <h2>Recent contacts</h2>
                    {loadingContacts ? (
                        <p className="muted">Loading…</p>
                    ) : contactsErr ? (
                        <p className="muted tx-error">{contactsErr}</p>
                    ) : contacts.length === 0 ? (
                        <p className="muted">No contacts yet.</p>
                    ) : (
                        <ul className="stack tx-list">
                            {contacts.map(c => (
                                <li key={c.accountNumber} className="row tx-item tx-contact">
                                    <div>
                                        <strong>{c.fullName || c.accountNumber}</strong>
                                        <div className="muted tx-contact-meta">
                                            {c.accountNumber} • sent {fmt(c.totalSent)} € • {c.times} time(s)
                                        </div>
                                    </div>
                                    <button type='button' className="btn tx-secondary" onClick={() => setForm(p => ({ ...p, recipientAccount: c.accountNumber }))}>
                                        Use
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    )
}

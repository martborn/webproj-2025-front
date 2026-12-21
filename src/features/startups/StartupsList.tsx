import { useEffect, useState, type ReactNode } from 'react'
import type { Startup } from './startups.types'
import { getStartups } from './startups.api'
import '../homepage/Home.css'

type Props = {
    renderActions?: (s: Startup) => ReactNode
}

function formatMoney(n?: number | null) {
    if (n == null) return '—'
    return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function StartupsList({ renderActions }: Props) {
    const [items, setItems] = useState<Startup[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const run = async () => {
            setLoading(true)
            setError(null)
            try {
                const data = await getStartups(0, 10)
                setItems(data.content)
            } catch (e) {
                setError(`GET /startups failed: ${e instanceof Error ? e.message : 'unknown error'}`)
            } finally {
                setLoading(false)
            }
        }
        run()
    }, [])

    if (loading) return <div className="card"><p className="muted">Loading…</p></div>
    if (error) return <div className="card"><p className="muted" style={{ color: '#b91c1c' }}>{error}</p></div>

    return (
        <div className="stack">
            <div className="card">
                <h1>Invest in TalTech Startups</h1>
                <p className="muted">Pick a startup and choose your amount.</p>
            </div>

            {items.map(s => (
                <div className="card" key={s.id}>
                    <div className="row" style={{ gap: 16, alignItems: 'center' }}>
                        <div className="row" style={{ gap: 16, alignItems: 'center', justifyContent: 'flex-start', flex: 1 }}>
                            {s.logoUrl && (
                                <img
                                    src={s.logoUrl}
                                    alt={`${s.name} logo`}
                                    width={44}
                                    height={44}
                                    style={{ borderRadius: 10, objectFit: 'cover' }}
                                />
                            )}
                            <div style={{ flex: 1 }}>
                                <h2 style={{ margin: 0, fontSize: 18 }}>{s.name}</h2>
                                <p className="muted" style={{ margin: 0 }}>
                                    {s.industry ?? '—'} • {s.stage ?? '—'}
                                </p>
                                <p className="muted" style={{ marginTop: 6 }}>
                                    Raised {formatMoney(s.raised)}
                                    {s.minTicket != null && <> • Min {formatMoney(s.minTicket)}</>}
                                    {s.maxTicket != null && <> • Max {formatMoney(s.maxTicket)}</>}
                                </p>
                                {s.shortDescription && <p className="muted">{s.shortDescription}</p>}
                            </div>
                        </div>

                        <div style={{ textAlign: 'right', display: 'grid', gap: 8 }}>
                            {renderActions?.(s)}
                            <a
                                href={`#/startup?id=${s.id}`}
                                style={{ fontSize: 13, color: '#2563eb', textDecoration: 'underline', justifySelf: 'end' }}
                            >
                                Details
                            </a>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

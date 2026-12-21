import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { createStartup } from './startups.api'
import '../homepage/Home.css'

export default function StartupCreatePage() {
    const { isAuthenticated } = useAuth()

    const [name, setName] = useState('')
    const [industry, setIndustry] = useState('')
    const [stage, setStage] = useState('')
    const [valuation, setValuation] = useState('')
    const [minTicket, setMinTicket] = useState('')
    const [maxTicket, setMaxTicket] = useState('')
    const [logoUrl, setLogoUrl] = useState('')
    const [shortDescription, setShortDescription] = useState('')

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    if (!isAuthenticated) {
        return (
            <div className="stack">
                <section className="hero" style={{ margin: 0, borderRadius: 16, padding: '36px 24px' }}>
                    <div className="hero-content">
                        <h1 className="hero-title" style={{ marginBottom: 10 }}>➕ Add startup</h1>
                        <p className="hero-subtitle" style={{ marginBottom: 0 }}>
                            You must be logged in to register a startup.
                        </p>
                    </div>
                </section>

                <div className="card">
                    <p className="muted">Please log in to add a startup.</p>
                </div>
            </div>
        )
    }

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)
        setSuccess(null)

        if (!name.trim()) {
            setError('Name is required')
            return
        }

        setLoading(true)
        try {
            const payload = {
                name: name.trim(),
                industry: industry || null,
                stage: stage || null,
                valuation: valuation ? Number(valuation) : null,
                minTicket: minTicket ? Number(minTicket) : null,
                maxTicket: maxTicket ? Number(maxTicket) : null,
                logoUrl: logoUrl || null,
                shortDescription: shortDescription || null,
            }

            const created = await createStartup(payload)
            setSuccess(`Startup "${created.name}" created! You can now receive investments.`)

            setName('')
            setIndustry('')
            setStage('')
            setValuation('')
            setMinTicket('')
            setMaxTicket('')
            setLogoUrl('')
            setShortDescription('')
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to create startup')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="stack">
            <section className="hero" style={{ margin: 0, borderRadius: 16, padding: '36px 24px' }}>
                <div className="hero-content">
                    <h1 className="hero-title" style={{ marginBottom: 10 }}>➕ Add your startup</h1>
                    <p className="hero-subtitle" style={{ marginBottom: 0 }}>
                        Fill in details so others can invest.
                    </p>
                </div>
            </section>

            <div className="card">
                <h1>Startup details</h1>
                <p className="muted">Share a clear description and realistic ticket sizes.</p>
            </div>

            <div className="card">
                <form className="stack" onSubmit={onSubmit}>
                    <input
                        className="input"
                        placeholder="Startup name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                    />
                    <input
                        className="input"
                        placeholder="Industry (e.g. AI, FOODTECH)"
                        value={industry}
                        onChange={e => setIndustry(e.target.value)}
                    />
                    <input
                        className="input"
                        placeholder="Stage (e.g. SEED, PRESEED)"
                        value={stage}
                        onChange={e => setStage(e.target.value)}
                    />
                    <input
                        className="input"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Valuation (€)"
                        value={valuation}
                        onChange={e => setValuation(e.target.value)}
                    />

                    <div className="row" style={{ gap: 8 }}>
                        <input
                            className="input"
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Min ticket (€)"
                            value={minTicket}
                            onChange={e => setMinTicket(e.target.value)}
                        />
                        <input
                            className="input"
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Max ticket (€)"
                            value={maxTicket}
                            onChange={e => setMaxTicket(e.target.value)}
                        />
                    </div>

                    <input
                        className="input"
                        placeholder="Logo URL (optional)"
                        value={logoUrl}
                        onChange={e => setLogoUrl(e.target.value)}
                    />

                    <textarea
                        className="input"
                        placeholder="Short description"
                        value={shortDescription}
                        onChange={e => setShortDescription(e.target.value)}
                        rows={3}
                    />

                    {error && <p className="muted" style={{ color: '#b91c1c' }}>{error}</p>}
                    {success && <p className="muted" style={{ color: '#15803d' }}>{success}</p>}

                    <button className="btn btn-primary" type="submit" disabled={loading}>
                        {loading ? 'Saving…' : 'Create startup'}
                    </button>
                </form>
            </div>
        </div>
    )
}

import '../features/insurance/Insurance.css'
import { useEffect, useState } from 'react';
import { insuranceApi } from '../features/insurance';
import type { InsurancePolicyDto } from '../features/insurance';

const asMoney = (v: number | string) => Number(v).toFixed(2);

export default function InsuranceListPage() {
    const [items, setItems] = useState<InsurancePolicyDto[]>([]);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState<string | null>(null);
    const [actionMsg, setActionMsg] = useState<string | null>(null);

    async function load() {
        setErr(null); setActionMsg(null); setLoading(true);
        try {
            const data = await insuranceApi.myPolicies();
            setItems(data);
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : String(e);
            setErr(msg || 'Failed to load policies');
        } finally {
            setLoading(false);
        }
    }

    async function cancel(id: number) {
        setErr(null); setActionMsg(null);
        try {
            await insuranceApi.cancel(id);
            setActionMsg('Policy cancelled.');
            await load();
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : String(e);
            setErr(msg || 'Cancel failed');
        }
    }

    useEffect(() => { load(); }, []);

    return (
        <div className="container page ins-page">
            <div className="stack">
                <div className="card ins-card">
                    <h1>My insurance policies</h1>
                    <div className="row">
                        <button className="btn ins-secondary" onClick={load} disabled={loading}>
                            {loading ? 'Loading…' : 'Refresh'}
                        </button>
                    </div>

                    {err && <p className="muted ins-error">{err}</p>}
                    {actionMsg && <p className="muted ins-success">{actionMsg}</p>}

                    {items.length === 0 ? (
                        <p className="muted">No policies yet.</p>
                    ) : (
                        <ul className="stack">
                            {items.map(p => (
                                <li key={p.id} className="ins-item">
                                    <div className="row ins-policy-header">
                                        <strong>{p.provider}</strong>
                                        <span className="muted">{new Date(p.createdAt).toLocaleDateString()}</span>
                                    </div>

                                    <div className="row ins-policy-meta">
                                        <span className="muted">Policy #: <strong>{p.policyNumber}</strong></span>
                                        <span className="muted">Premium: <strong>{asMoney(p.premium)} €</strong></span>
                                        <span className="muted">Coverage: <strong>{asMoney(p.coverageAmount)} €</strong></span>
                                        <span className="muted">Status: <strong>{p.status}</strong></span>
                                        <span className="muted">
                      Valid: <strong>{new Date(p.startDate).toLocaleDateString()}</strong>
                                            {p.endDate && <> – <strong>{new Date(p.endDate).toLocaleDateString()}</strong></>}
                    </span>
                                    </div>

                                    <div className="row oms-policy-actions">
                                        <button
                                            className="btn ins-danger"
                                            disabled={!(p.status === 'ACTIVE' || p.status === 'PENDING')}
                                            onClick={() => cancel(p.id)}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}

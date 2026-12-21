import '../features/insurance/Insurance.css'
import { useMemo, useState } from 'react';
import { insuranceApi } from '../features/insurance';
import type { InsuranceCreateDto } from '../features/insurance';

// Simple local pricing table to show a preview (backend still validates & calculates)
const PRODUCTS = {
    ACCIDENT: { label: 'Accident', rate: 0.005, min: 500,  max: 50000 },
    TRAVEL:   { label: 'Travel',   rate: 0.003, min: 200,  max: 20000 },
    DEVICE:   { label: 'Device',   rate: 0.010, min: 100,  max: 5000  },
} as const;
type ProductCode = keyof typeof PRODUCTS;

const toIsoOrUndefined = (v?: string) => {
    if (!v) return undefined;
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
};

const money = (n: number) => n.toFixed(2);

export default function InsuranceBuyPage() {
    // Form state
    const [productCode, setProductCode] = useState<ProductCode>('ACCIDENT');
    const [coverageAmount, setCoverageAmount] = useState<number>(1000);
    const [startLocal, setStartLocal] = useState<string>(''); // datetime-local
    const [endLocal, setEndLocal] = useState<string>('');     // datetime-local

    // UX state
    const [sending, setSending] = useState(false);
    const [msg, setMsg] = useState<string | null>(null);
    const [err, setErr] = useState<string | null>(null);

    const product = PRODUCTS[productCode];
    const premiumPreview = useMemo(() => {
        const c = Number(coverageAmount) || 0;
        if (c <= 0) return 0;
        return Math.round(c * product.rate * 100) / 100;
    }, [coverageAmount, product]);

    const clampCoverage = (raw: number) => {
        if (Number.isNaN(raw)) return product.min;
        return Math.min(product.max, Math.max(product.min, Math.round(raw)));
    };

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setErr(null); setMsg(null); setSending(true);
        try {
            // Validate bounds on FE (BE still enforces)
            const bounded = clampCoverage(coverageAmount);
            if (bounded !== coverageAmount) {
                setCoverageAmount(bounded);
            }

            const payload: InsuranceCreateDto = {
                productCode,
                coverageAmount: bounded,
                startDate: toIsoOrUndefined(startLocal) ?? new Date().toISOString(),
                endDate: toIsoOrUndefined(endLocal),
            };

            await insuranceApi.create(payload);
            setMsg('Policy created.');
        } catch (e: unknown) {
            const m = e instanceof Error ? e.message : String(e);
            setErr(m || 'Failed to create policy');
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="container page ins-page">
            <div className="stack">
                <div className="card ins-card">
                    <h1>Buy insurance</h1>

                    <form className="stack ins-form" onSubmit={submit}>
                        {/* Product select */}
                        <label className="stack">
                            <span className="muted">Product</span>
                            <select
                                className="input ins-input"
                                value={productCode}
                                onChange={e => setProductCode(e.target.value as ProductCode)}
                            >
                                {Object.entries(PRODUCTS).map(([code, p]) => (
                                    <option key={code} value={code}>{p.label}</option>
                                ))}
                            </select>
                            <span className="muted ins-hint">
                Coverage range: €{money(product.min)} – €{money(product.max)} • Rate: {Math.round(product.rate * 10000) / 100}% of coverage
              </span>
                        </label>

                        {/* Coverage input */}
                        <label className="stack">
                            <span className="muted">Coverage (€)</span>
                            <input
                                className="input ins-input"
                                type="number"
                                step="1"
                                min={product.min}
                                max={product.max}
                                value={coverageAmount}
                                onChange={e => setCoverageAmount(Number(e.target.value))}
                            />
                        </label>

                        {/* Dates */}
                        <div className="row ins-row">
                            <label className="stack ins-field">
                                <span className="muted">Valid from</span>
                                <input
                                    className="input ins-input"
                                    type="datetime-local"
                                    value={startLocal}
                                    onChange={e => setStartLocal(e.target.value)}
                                />
                            </label>
                            <label className="stack ins-field">
                                <span className="muted">Valid to (optional)</span>
                                <input
                                    className="input ins-input"
                                    type="datetime-local"
                                    value={endLocal}
                                    onChange={e => setEndLocal(e.target.value)}
                                />
                            </label>
                        </div>

                        {/* Premium preview (read-only) */}
                        <div className="ins-item ins-preview">
                            <div className="muted">Estimated premium (charged now)</div>
                            <strong style={{ fontSize: 20 }}>{money(premiumPreview)} €</strong>
                            <div className="muted ins-preview-note">
                                Final premium is calculated and validated on the server.
                            </div>
                        </div>

                        <button className="btn ins-primary" type="submit" disabled={sending}>
                            {sending ? 'Creating…' : 'Create policy'}
                        </button>

                        {msg && <p className="muted ins-success">{msg}</p>}
                        {err && <p className="muted ins-error">{err}</p>}
                    </form>
                </div>
            </div>
        </div>
    );
}

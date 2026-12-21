import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { loansApi } from './loans.api'
import type { LoanOfferResponse } from './loans.types'
import '../homepage/Home.css' // reuse hero styles

type LoanForm = {
    monthlyIncome: string
    monthlyExpenses: string
    existingLoanPayments: string
    amount: string
    termMonths: string
    purpose: string
}

const parseNum = (v: string) => {
    if (!v) return 0
    const n = Number(v.replace(',', '.'))
    return Number.isFinite(n) ? n : 0
}

export default function LoanPage() {
    const { isAuthenticated } = useAuth()

    const [form, setForm] = useState<LoanForm>({
        monthlyIncome: '',
        monthlyExpenses: '',
        existingLoanPayments: '',
        amount: '',
        termMonths: '120',
        purpose: '',
    })

    const [offer, setOffer] = useState<LoanOfferResponse | null>(null)
    const [offerLoading, setOfferLoading] = useState(false)
    const [offerError, setOfferError] = useState<string | null>(null)

    const [submitLoading, setSubmitLoading] = useState(false)
    const [submitError, setSubmitError] = useState<string | null>(null)
    const [submitSuccess, setSubmitSuccess] = useState<string | null>(null)

    const update = <K extends keyof LoanForm>(key: K, value: LoanForm[K]) =>
        setForm(prev => ({ ...prev, [key]: value }))

    const monthlyIncomeNum = parseNum(form.monthlyIncome)
    const monthlyExpensesNum = parseNum(form.monthlyExpenses)
    const existingLoansNum = parseNum(form.existingLoanPayments)
    const desiredAmountNum = parseNum(form.amount)
    const termMonthsNum = Math.max(1, Math.floor(parseNum(form.termMonths) || 1))

    const disposableIncome = monthlyIncomeNum - monthlyExpensesNum - existingLoansNum

    const calcMonthlyPayment = (principal: number, yearlyRate: number, months: number) => {
        if (!principal || !months) return 0
        const r = yearlyRate / 12
        if (r <= 0) return principal / months
        const x = Math.pow(1 + r, months)
        return (principal * r * x) / (x - 1)
    }

    const estimatedPayment = useMemo(() => {
        if (!offer) return 0
        return calcMonthlyPayment(desiredAmountNum, offer.interestRate, termMonthsNum)
    }, [offer, desiredAmountNum, termMonthsNum])

    const overMax =
        !!offer && desiredAmountNum > 0 && desiredAmountNum > offer.maxLoanAmount

    const utilizationPct = offer && offer.maxLoanAmount > 0
        ? Math.min(100, (desiredAmountNum / offer.maxLoanAmount) * 100)
        : 0

    useEffect(() => {
        setOfferError(null)
        setOffer(null)

        if (monthlyIncomeNum <= 0) return
        if (disposableIncome <= 0) return
        if (!termMonthsNum) return

        const handle = setTimeout(async () => {
            try {
                setOfferLoading(true)
                const data = await loansApi.getOffer({
                    monthlyIncome: monthlyIncomeNum,
                    monthlyExpenses: monthlyExpensesNum,
                    existingLoanPayments: existingLoansNum,
                    desiredAmount: desiredAmountNum || 0,
                    termMonths: termMonthsNum,
                })
                setOffer(data)
            } catch (e) {
                const msg = e instanceof Error ? e.message : String(e)
                setOfferError(msg || 'Failed to calculate offer')
            } finally {
                setOfferLoading(false)
            }
        }, 400)

        return () => clearTimeout(handle)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [monthlyIncomeNum, monthlyExpensesNum, existingLoansNum, desiredAmountNum, termMonthsNum, disposableIncome])

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitError(null)
        setSubmitSuccess(null)

        if (!isAuthenticated) {
            setSubmitError('Please log in to apply for a loan.')
            return
        }
        if (!offer) {
            setSubmitError('Please fill in your income and expenses so we can calculate an offer.')
            return
        }
        if (overMax) {
            setSubmitError('Requested amount is above the allowed maximum.')
            return
        }
        if (!desiredAmountNum || desiredAmountNum <= 0) {
            setSubmitError('Please enter a valid loan amount.')
            return
        }
        if (!form.purpose.trim()) {
            setSubmitError('Please enter the purpose of the loan.')
            return
        }

        try {
            setSubmitLoading(true)
            const loan = await loansApi.apply({
                amount: desiredAmountNum,
                termMonths: termMonthsNum,
                purpose: form.purpose.trim(),
                monthlyIncome: monthlyIncomeNum,
                monthlyExpenses: monthlyExpensesNum,
                existingLoanPayments: existingLoansNum,
            })
            setSubmitSuccess(
                `Loan created: ${loan.principal.toFixed(2)} €, monthly payment ${loan.monthlyPayment.toFixed(2)} €.`
            )
            update('amount', '')
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e)
            setSubmitError(msg || 'Failed to create loan')
        } finally {
            setSubmitLoading(false)
        }
    }

    const fmtMoney = (n: number) =>
        Number.isFinite(n)
            ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
            : '0.00'

    const fmtPercent = (n: number) => `${(n * 100).toFixed(2)}%`

    return (
        <div className="stack">
            {/* HERO */}
            <section
                className="hero"
                style={{ margin: 0, borderRadius: 16, padding: '36px 24px' }}
            >
                <div className="hero-content">
                    <h1 className="hero-title" style={{ marginBottom: 10 }}>
                        💳 Loans
                    </h1>
                    <p className="hero-subtitle" style={{ marginBottom: 0 }}>
                        Calculate a safe offer instantly and apply when you’re ready.
                    </p>
                    <div className="hero-actions" style={{ marginTop: 18 }}>
            <span className="btn btn-secondary btn-large" style={{ cursor: 'default' }}>
              Live offer preview
            </span>
                        <span className="btn btn-primary btn-large" style={{ cursor: 'default' }}>
              Simple application
            </span>
                    </div>
                </div>
            </section>

            {/* CONTENT */}
            <div className="card">
                <h1>Loan calculator & application</h1>
                <p className="muted">
                    Enter your monthly income, expenses and existing loans to see what LHT Bank can offer you.
                </p>
                {offerLoading && <p className="muted">Calculating offer…</p>}
            </div>

            <div className="card">
                <form className="stack" onSubmit={onSubmit}>
                    <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
                        <label className="stack" style={{ flex: 1, minWidth: 180 }}>
                            <span className="muted">Monthly income</span>
                            <input
                                className="input"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.monthlyIncome}
                                onChange={e => update('monthlyIncome', e.target.value)}
                                placeholder="e.g. 1500"
                                required
                            />
                        </label>
                        <label className="stack" style={{ flex: 1, minWidth: 180 }}>
                            <span className="muted">Monthly expenses</span>
                            <input
                                className="input"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.monthlyExpenses}
                                onChange={e => update('monthlyExpenses', e.target.value)}
                                placeholder="Rent, food, etc."
                            />
                        </label>
                        <label className="stack" style={{ flex: 1, minWidth: 180 }}>
                            <span className="muted">Existing loan payments</span>
                            <input
                                className="input"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.existingLoanPayments}
                                onChange={e => update('existingLoanPayments', e.target.value)}
                                placeholder="Monthly sum"
                            />
                        </label>
                    </div>

                    <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
                        <label className="stack" style={{ flex: 1, minWidth: 180 }}>
                            <span className="muted">Desired loan amount</span>
                            <input
                                className="input"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.amount}
                                onChange={e => update('amount', e.target.value)}
                                placeholder="e.g. 5000"
                            />
                            {offer && (
                                <span className="muted" style={{ fontSize: 12 }}>
                  Max allowed: {fmtMoney(offer.maxLoanAmount)} €
                </span>
                            )}
                        </label>

                        <label className="stack" style={{ width: 200 }}>
                            <span className="muted">Term (months)</span>
                            <input
                                className="input"
                                type="number"
                                min="6"
                                max="360"
                                step="6"
                                value={form.termMonths}
                                onChange={e => update('termMonths', e.target.value)}
                            />
                        </label>

                        <label className="stack" style={{ flex: 1, minWidth: 240 }}>
                            <span className="muted">Purpose</span>
                            <input
                                className="input"
                                value={form.purpose}
                                onChange={e => update('purpose', e.target.value)}
                                placeholder="e.g. Car, studies, renovation…"
                            />
                        </label>
                    </div>

                    <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
                        <div className="card" style={{ flex: 1, minWidth: 200 }}>
                            <div className="muted">Disposable income</div>
                            <strong>{fmtMoney(disposableIncome)} € / month</strong>
                        </div>

                        <div className="card" style={{ flex: 1, minWidth: 200 }}>
                            <div className="muted">Estimated monthly payment</div>
                            <strong>{fmtMoney(estimatedPayment)} € / month</strong>
                            {offer && (
                                <p className="muted">
                                    Bank allows up to {fmtMoney(offer.maxMonthlyPayment)} € / month.
                                </p>
                            )}
                        </div>

                        {offer && (
                            <div className="card" style={{ flex: 1, minWidth: 220 }}>
                                <div className="muted">Interest & risk</div>
                                <strong>{fmtPercent(offer.interestRate)}</strong>
                                <p className="muted">DTI: {(offer.dtiRatio * 100).toFixed(1)}%</p>
                            </div>
                        )}
                    </div>

                    {offer && desiredAmountNum > 0 && (
                        <div className="stack">
                            <div className="muted">
                                Loan size vs maximum: {utilizationPct.toFixed(1)}%
                            </div>
                            <div
                                style={{
                                    width: '100%',
                                    height: 10,
                                    borderRadius: 999,
                                    background: '#e5e7eb',
                                    overflow: 'hidden',
                                }}
                            >
                                <div
                                    style={{
                                        width: `${utilizationPct}%`,
                                        height: '100%',
                                        transition: 'width 0.2s ease',
                                        background: overMax ? '#ef4444' : utilizationPct > 80 ? '#f97316' : '#22c55e',
                                    }}
                                />
                            </div>
                        </div>
                    )}

                    {offerError && <p className="muted" style={{ color: '#b91c1c' }}>{offerError}</p>}
                    {submitError && <p className="muted" style={{ color: '#b91c1c' }}>{submitError}</p>}
                    {submitSuccess && <p className="muted" style={{ color: '#15803d' }}>{submitSuccess}</p>}

                    {!isAuthenticated && (
                        <p className="muted">
                            You can freely play with the calculator, but you must log in to apply.
                        </p>
                    )}

                    <button
                        className="btn btn-primary"
                        type="submit"
                        disabled={submitLoading || !offer || overMax || !desiredAmountNum || !form.purpose.trim()}
                    >
                        {submitLoading ? 'Submitting…' : overMax ? 'Amount above limit' : 'Apply for loan'}
                    </button>
                </form>
            </div>
        </div>
    )
}

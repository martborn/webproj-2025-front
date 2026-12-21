import { useState } from 'react'
import { useHashRoute } from '../lib/router'
import { useAuth } from '../features/auth/AuthContext'

export default function Header() {
    const [, navigate] = useHashRoute()
    const { isAuthenticated, user, logout } = useAuth()
    const [openTransfers, setOpenTransfers] = useState(false)
    const [openInsurance, setOpenInsurance] = useState(false)

    const handleLogout = () => {
        logout()
        navigate('home')
    }

    // simple inline styles for the dropdown.
    const ddWrap: React.CSSProperties = { position: 'relative', display: 'inline-block' }
    const ddBtn: React.CSSProperties = { cursor: 'pointer' }
    const ddMenu: React.CSSProperties = {
        position: 'absolute',
        top: '100%',
        left: 0,
        minWidth: 180,
        background: 'white',
        border: '1px solid #e5e7eb',
        borderRadius: 8,
        padding: 8,
        boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
        zIndex: 20
    }
    const ddItem: React.CSSProperties = {
        display: 'block',
        padding: '8px 10px',
        borderRadius: 6
    }

    const go = (route: string) => {
        setOpenTransfers(false)
        setOpenInsurance(false)
        navigate(route as never)
    }

    return (
        <header>
            <div className="container row">
                <a href="#/home" className="logo" onClick={e => { e.preventDefault(); navigate('home') }}>
                    <strong>LHT</strong>
                </a>

                <nav className="row" style={{ gap: 8 }}>
                    <a href="#/home" onClick={e => { e.preventDefault(); navigate('home') }}>Home</a>
                    <a href="#/dashboard" onClick={e => { e.preventDefault(); navigate('dashboard') }}>Dashboard</a>

                    {isAuthenticated && (
                        <>
                            <a href="#/loan" onClick={e => { e.preventDefault(); navigate('loan'); }}>
                                Loans
                            </a>
                            <a href="#/my-loans" onClick={e => { e.preventDefault(); navigate('my-loans') }}>
                                My loans
                            </a>
                            <a href="#/invest" onClick={e => { e.preventDefault(); navigate('invest') }}>Startups</a>
                            <a
                                href="#/my-investments"
                                onClick={e => { e.preventDefault(); navigate('my-investments') }}
                            >
                                My investments
                            </a>

                            <a
                                href="#/add-startup"
                                onClick={e => { e.preventDefault(); navigate('add-startup') }}
                            >
                                Add startup
                            </a>

                            <a href="#/support"
                               onClick={e => { e.preventDefault(); navigate('support') }}
                            >
                                Tech Support
                            </a>

                            {/* Insurance dropdown */}
                            <span
                                style={ddWrap}
                                onMouseEnter={() => setOpenInsurance(true)}
                                onMouseLeave={() => setOpenInsurance(false)}
                            >
                                <a
                                    href="#/insurance"
                                    style={ddBtn}
                                    onClick={e => {
                                        e.preventDefault()
                                        setOpenInsurance(v => !v)
                                    }}
                                    aria-haspopup="menu"
                                    aria-expanded={openInsurance}
                                >
                                    Insurance ▾
                                </a>

                                {openInsurance && (
                                    <div role="menu" style={ddMenu}>
                                        <a
                                            href="#/insurance"
                                            role="menuitem"
                                            style={ddItem}
                                            onClick={e => { e.preventDefault(); go('insurance') }}
                                        >
                                            My insurance
                                        </a>
                                        <a
                                            href="#/insurance"
                                            role="menuitem"
                                            style={ddItem}
                                            onClick={e => { e.preventDefault(); go('insurance-buy') }}
                                        >
                                            Buy insurance
                                        </a>
                                    </div>
                                )}
                            </span>


                            {/* Transfers dropdown */}
                            <span
                                style={ddWrap}
                                onMouseEnter={() => setOpenTransfers(true)}
                                onMouseLeave={() => setOpenTransfers(false)}
                            >
                                <a
                                    href="#/tx/transfer"
                                    style={ddBtn}
                                    onClick={e => {
                                        e.preventDefault()
                                        setOpenTransfers(v => !v)
                                    }}
                                    aria-haspopup="menu"
                                    aria-expanded={openTransfers}
                                >
                                    Transactions ▾
                                </a>

                                {openTransfers && (
                                    <div role="menu" style={ddMenu}>
                                        <a
                                            href="#/tx/transfer"
                                            role="menuitem"
                                            style={ddItem}
                                            onClick={e => { e.preventDefault(); go('tx-transfer') }}
                                        >
                                            Send & Contacts
                                        </a>
                                        <a
                                            href="#/tx/history"
                                            role="menuitem"
                                            style={ddItem}
                                            onClick={e => { e.preventDefault(); go('tx-history') }}
                                        >
                                            History
                                        </a>
                                        <a
                                            href="#/tx/summary"
                                            role="menuitem"
                                            style={ddItem}
                                            onClick={e => { e.preventDefault(); go('tx-summary') }}
                                        >
                                            Summary
                                        </a>
                                    </div>
                                )}
                            </span>
                        </>
                    )}

                    {isAuthenticated ? (
                        <>
                            <a href="#/profile" onClick={e => { e.preventDefault(); navigate('profile') }}>
                                Profile
                            </a>
                            <button
                                className="btn"
                                onClick={handleLogout}
                                style={{ marginLeft: 4 }}
                            >
                                Logout {user?.username && `(${user.username})`}
                            </button>
                        </>
                    ) : (
                        <>
                            <a href="#/login" onClick={e => { e.preventDefault(); navigate('login') }}>Login</a>
                            <a href="#/register" onClick={e => { e.preventDefault(); navigate('register') }}>Register</a>
                        </>
                    )}
                </nav>
            </div>
        </header>
    )
}
import { useHashRoute } from '../lib/router'
import { useAuth } from '../features/auth/AuthContext'
import '../features/homepage/Home.css'

export default function HomePage() {
    const [, navigate] = useHashRoute()
    const { isAuthenticated, user } = useAuth()

    return (
        <div className="home-container">
            <section className="hero">
                <div className="hero-content">
                    <h1 className="hero-title">
                        Welcome to LHT Bank
                        {isAuthenticated && user && (
                            <span className="hero-greeting">, {user.fullName}!</span>
                        )}
                    </h1>
                    <p className="hero-subtitle">
                        Your partner in modern banking
                    </p>
                    <div className="hero-actions">
                        {!isAuthenticated ? (
                            <>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => navigate('register')}
                                >
                                    Get Started
                                </button>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => navigate('login')}
                                >
                                    Sign In
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => navigate('dashboard')}
                                >
                                    View Dashboard
                                </button>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => navigate('register')}
                                >
                                    Start Investing
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </section>

            <section className="features">
                <h2 className="section-title">What We Offer</h2>
                <div className="features-grid">
                    <div
                        className="feature-card"
                        onClick={() => navigate('register')}
                    >
                        <div className="feature-icon">💰</div>
                        <h3>Smart Investing</h3>
                        <p>Invest in startups and companies with confidence. Track your portfolio in real-time.</p>
                    </div>

                    <div
                        className="feature-card"
                        onClick={() => navigate('register')}
                    >
                        <div className="feature-icon">💸</div>
                        <h3>Easy Transfers</h3>
                        <p>Send money instantly. Secure transactions with complete transparency.</p>
                    </div>

                    <div
                        className="feature-card"
                        onClick={() => navigate('dashboard')}
                    >
                        <div className="feature-icon">📊</div>
                        <h3>Live Dashboard</h3>
                        <p>Monitor bank statistics and stock prices in real-time. Stay informed.</p>
                    </div>

                    <div
                        className="feature-card"
                        onClick={() => navigate('register')}
                    >
                        <div className="feature-icon">👤</div>
                        <h3>Manage Account</h3>
                        <p>Complete control over your account. Update settings anytime.</p>
                    </div>
                </div>
            </section>

            <section className="stats">
                <div className="stat-item">
                    <div className="stat-value">1,543</div>
                    <div className="stat-label">Active Users</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value">$1.2B</div>
                    <div className="stat-label">Assets Under Management</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value">1,234</div>
                    <div className="stat-label">Partner Companies</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value">99.9%</div>
                    <div className="stat-label">Uptime</div>
                </div>
            </section>

            {!isAuthenticated && (
                <section className="cta">
                    <div className="cta-content">
                        <h2>Ready to get started?</h2>
                        <p>Join thousands of users who trust LHT Bank</p>
                        <button
                            className="btn btn-primary btn-large"
                            onClick={() => navigate('register')}
                        >
                            Create Free Account
                        </button>
                    </div>
                </section>
            )}
        </div>
    )
}
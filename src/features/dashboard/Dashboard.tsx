import {useDashboardSSE} from "./useDashboardSSE.ts"
import './Dashboard.css'

/**
 * Real-time Bank Dashboard
 *
 * Displays live bank statistics updated every 5 seconds via SSE
 * - Stock price and total bank value (center, large display)
 * - User, company, and employee counts
 * - Live connection indicator
 */
export default function Dashboard() {
    const { data, isConnected, error, lastUpdate } = useDashboardSSE()

    // Format large numbers with commas
    const formatNumber = (num: number | undefined) => {
        if (num === undefined) return '0'
        return num.toLocaleString()
    }

    // Format currency
    const formatCurrency = (num: number | undefined) => {
        if (num === undefined) return '0.00'
        return `$${num.toFixed(2)}`
    }

    // Format large value (millions/billions)
    const formatValue = (num: number | undefined) => {
        if (num === undefined) return '0'
        if (num >= 1_000_000_000) {
            return `$${(num / 1_000_000_000).toFixed(2)}B`
        }
        if (num >= 1_000_000) {
            return `$${(num / 1_000_000).toFixed(2)}M`
        }
        return `$${num.toLocaleString()}`
    }

    // Format percentage
    const formatPercent = (num: number | undefined) => {
        if (num === undefined) return '0%'
        const sign = num >= 0 ? '+' : ''
        return `${sign}${num.toFixed(2)}%`
    }

    // Get CSS class for positive/negative change
    const getChangeClass = (num: number | undefined) => {
        if (num === undefined) return ''
        return num >= 0 ? 'positive' : 'negative'
    }

    // Calculate seconds since last update
    const getSecondsSinceUpdate = () => {
        if (!lastUpdate) return null
        return Math.floor((Date.now() - lastUpdate.getTime()) / 1000)
    }

    return (
        <div className="dashboard-container">
            {/* Header */}
            <div className="dashboard-header">
                <h1>🏦 Bank Dashboard</h1>
                <div className="connection-status">
                    <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
                        {isConnected ? '🟢' : '🔴'}
                    </span>
                    <span className="status-text">
                        {isConnected ? 'Live' : 'Disconnected'}
                    </span>
                </div>
            </div>

            {/* Error message */}
            {error && (
                <div className="error-banner">
                    {error}
                </div>
            )}

            {/* Main metrics */}
            <div className="main-metrics">
                {/* Stock Price */}
                <div className="metric-card large">
                    <div className="metric-label">Stock Price</div>
                    <div className="metric-value">
                        {data ? formatCurrency(data.stockPrice) : '---'}
                    </div>
                    <div className={`metric-change ${getChangeClass(data?.stockChangePercent)}`}>
                        {data && formatPercent(data.stockChangePercent)}
                    </div>
                </div>

                {/* Total Value */}
                <div className="metric-card large">
                    <div className="metric-label">Total Value</div>
                    <div className="metric-value">
                        {data ? formatValue(data.totalValue) : '---'}
                    </div>
                    <div className={`metric-change ${getChangeClass(data?.valueChangePercent)}`}>
                        {data && formatPercent(data.valueChangePercent)}
                    </div>
                </div>
            </div>

            {/* Statistics grid */}
            <div className="stats-grid">
                {/* Total Users */}
                <div className="stat-card">
                    <div className="stat-icon">👥</div>
                    <div className="stat-content">
                        <div className="stat-label">Total Users</div>
                        <div className="stat-value">
                            {data ? formatNumber(data.totalUsers) : '---'}
                        </div>
                        {data && data.usersChange !== 0 && (
                            <div className={`stat-change ${getChangeClass(data.usersChange)}`}>
                                {data.usersChange > 0 ? '▲' : '▼'} {Math.abs(data.usersChange)}
                            </div>
                        )}
                    </div>
                </div>

                {/* Total Companies */}
                <div className="stat-card">
                    <div className="stat-icon">🏢</div>
                    <div className="stat-content">
                        <div className="stat-label">Companies</div>
                        <div className="stat-value">
                            {data ? formatNumber(data.totalCompanies) : '---'}
                        </div>
                        {data && data.companiesChange !== 0 && (
                            <div className={`stat-change ${getChangeClass(data.companiesChange)}`}>
                                {data.companiesChange > 0 ? '▲' : '▼'} {Math.abs(data.companiesChange)}
                            </div>
                        )}
                    </div>
                </div>

                {/* Total Employees */}
                <div className="stat-card">
                    <div className="stat-icon">👔</div>
                    <div className="stat-content">
                        <div className="stat-label">Staff</div>
                        <div className="stat-value">
                            {data ? formatNumber(data.totalEmployees) : '---'}
                        </div>
                        {data && data.employeesChange !== 0 && (
                            <div className={`stat-change ${getChangeClass(data.employeesChange)}`}>
                                {data.employeesChange > 0 ? '▲' : '▼'} {Math.abs(data.employeesChange)}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Footer with last update time */}
            <div className="dashboard-footer">
                <span>
                    Last updated: {
                    lastUpdate
                        ? `${getSecondsSinceUpdate()} seconds ago`
                        : 'Waiting for data...'
                }
                </span>
            </div>
        </div>
    )
}

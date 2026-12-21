import type {ReactNode} from 'react'
import { useAuth } from '../features/auth/AuthContext'
import { useHashRoute } from '../lib/router'
import { useEffect } from 'react'

interface ProtectedRouteProps {
    children: ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { isAuthenticated } = useAuth()
    const [, navigate] = useHashRoute()

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('login')
        }
    }, [isAuthenticated, navigate])

    if (!isAuthenticated) {
        return (
            <div className="stack">
                <div className="card">
                    <h1>Access Denied</h1>
                    <p className="muted">Please log in to access this page.</p>
                </div>
            </div>
        )
    }

    return <>{children}</>
}
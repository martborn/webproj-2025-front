import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

export interface User {
    id: number
    username: string
    fullName: string
    email: string
    role: 'USER' | 'ADMIN'
    account?: string
    accountNumber?: string
}

interface AuthContextType {
    user: User | null
    token: string | null
    login: (username: string, password: string) => Promise<void>
    logout: () => void
    isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [token, setToken] = useState<string | null>(null)

    // laadime localStoragest
    useEffect(() => {
        const savedToken = localStorage.getItem('auth_token')
        const savedUser = localStorage.getItem('auth_user')

        if (savedToken && savedUser) {
            try {
                setToken(savedToken)
                setUser(JSON.parse(savedUser))
            } catch (e) {
                console.error('Failed to load saved auth data:', e)
                localStorage.removeItem('auth_token')
                localStorage.removeItem('auth_user')
            }
        }
    }, [])

    const login = async (username: string, password: string) => {
        try {
            // 1) küsi token
            const response = await fetch('/api/public/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            })

            if (!response.ok) {
                const text = await response.text().catch(() => '')
                throw new Error(`Login failed: ${text || response.statusText}`)
            }

            const data = await response.json()
            const authToken: string | undefined = data.token

            if (!authToken) {
                throw new Error('Login failed: no token returned from backend')
            }

            // 2) salvesta token
            setToken(authToken)
            localStorage.setItem('auth_token', authToken)

            // 3) küsi /api/users/me, et saada päris user
            const meRes = await fetch('/api/users/me', {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${authToken}`,
                },
            })

            if (!meRes.ok) {
                const text = await meRes.text().catch(() => '')
                throw new Error(`Failed to load user profile: ${text || meRes.statusText}`)
            }

            const userData: User = await meRes.json()
            setUser(userData)
            localStorage.setItem('auth_user', JSON.stringify(userData))

        } catch (error) {
            console.error('Login error:', error)
            // kui login või /me feilib, puhasta igaks juhuks kõik
            setUser(null)
            setToken(null)
            localStorage.removeItem('auth_token')
            localStorage.removeItem('auth_user')
            throw error
        }
    }

    const logout = () => {
        setUser(null)
        setToken(null)
        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_user')
    }

    return (
        <AuthContext.Provider value={{
            user,
            token,
            login,
            logout,
            isAuthenticated: !!user && !!token
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

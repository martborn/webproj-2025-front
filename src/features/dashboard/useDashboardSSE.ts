import { useEffect, useState, useRef } from 'react'

/**
 * Dashboard statistics interface matching backend DTO
 */
export interface DashboardStats {
    stockPrice: number
    stockChangePercent: number
    totalValue: number
    valueChangePercent: number
    totalUsers: number
    usersChange: number
    totalCompanies: number
    companiesChange: number
    totalEmployees: number
    employeesChange: number
    timestamp: string
}

export function useDashboardSSE(url: string = '/api/dashboard/stream') {
    const [data, setData] = useState<DashboardStats | null>(null)
    const [isConnected, setIsConnected] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
    const eventSourceRef = useRef<EventSource | null>(null)

    useEffect(() => {
        console.log('Connecting to SSE endpoint:', url)
        const eventSource = new EventSource(url)
        eventSourceRef.current = eventSource

        eventSource.onopen = () => {
            console.log('SSE connection opened')
            setIsConnected(true)
            setError(null)
        }

        eventSource.addEventListener('dashboard-update', (event) => {
            try {
                const stats: DashboardStats = JSON.parse(event.data)
                console.log('Received dashboard update:', stats)
                setData(stats)
                setLastUpdate(new Date())
                setError(null)
            } catch (err) {
                console.error('Error parsing dashboard data:', err)
                setError('Failed to parse dashboard data')
            }
        })

        eventSource.onmessage = (event) => {
            console.log('Received SSE message:', event.data)
        }

        eventSource.onerror = (err) => {
            console.error('SSE connection error:', err)
            setIsConnected(false)
            setError('Connection lost. Reconnecting...')
        }

        return () => {
            console.log('Closing SSE connection')
            eventSource.close()
            setIsConnected(false)
        }
    }, [url])


    return {
        data,
        isConnected,
        error,
        lastUpdate
    }
}
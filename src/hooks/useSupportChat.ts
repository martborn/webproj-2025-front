import { useEffect, useRef, useState } from 'react'
import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

interface Message {
    id: number
    ticketId: number
    senderUserId: number
    senderFullName: string
    body: string
    createdAt: string
}

interface SendMessageDTO {
    ticketId: number
    senderUserId: number
    body: string
    clientMsgId: string
}

/**
 * Get the WebSocket URL based on environment
 * - Development (npm run dev): Uses Vite dev server, but WS goes directly to backend
 * - Production (Docker): Uses relative URL that nginx will proxy
 */
function getWebSocketUrl(): string {
    // In development with Vite proxy
    if (import.meta.env.DEV) {
        // WebSocket cannot be proxied by Vite, so connect directly to backend
        return 'http://localhost:8080/ws'
    }

    // In production (Docker/nginx), use relative URL
    // nginx will proxy /ws to backend
    return '/ws'
}

/**
 * Custom hook for WebSocket support chat
 * CORRECT VERSION - Works with both Vite proxy and Docker/nginx
 *
 * @param ticketId - Current ticket ID to subscribe to
 * @param token - JWT token for authentication
 * @param onMessage - Callback when new message received
 * @returns { sendMessage, isConnected }
 */
export function useSupportChat(
    ticketId: number | null,
    token: string | null,
    onMessage: (message: Message) => void
) {
    const [isConnected, setIsConnected] = useState(false)
    const stompClient = useRef<Client | null>(null)
    const currentSubscription = useRef<StompSubscription>(null)
    const isCleaningUp = useRef(false)

    useEffect(() => {
        if (!token) {
            console.log('No token provided, skipping WebSocket connection')
            return
        }

        const wsUrl = getWebSocketUrl()
        console.log('Initializing WebSocket connection to:', wsUrl)
        isCleaningUp.current = false

        // Create STOMP client over SockJS
        const client = new Client({
            webSocketFactory: () => {
                try {
                    return new SockJS(wsUrl)
                } catch (error) {
                    console.error('Error creating SockJS:', error)
                    throw error
                }
            },

            connectHeaders: {
                Authorization: `Bearer ${token}`
            },

            debug: (str) => {
                // Only log important messages
                if (!str.includes('PING') && !str.includes('PONG')) {
                    console.log('STOMP:', str)
                }
            },

            // Reconnection settings
            reconnectDelay: 5000,
            heartbeatIncoming: 10000,
            heartbeatOutgoing: 10000,

            onConnect: () => {
                if (isCleaningUp.current) return

                console.log('✅ WebSocket connected successfully')
                setIsConnected(true)

                // Subscribe to ticket topic if ticketId is set
                if (ticketId && !isCleaningUp.current) {
                    subscribeToTicket(ticketId, client)
                }
            },

            onDisconnect: () => {
                if (!isCleaningUp.current) {
                    console.log('❌ WebSocket disconnected')
                    setIsConnected(false)
                }
            },

            onStompError: (frame) => {
                if (!isCleaningUp.current) {
                    console.error('❌ STOMP error:', frame.headers['message'])
                    setIsConnected(false)
                }
            },

            onWebSocketError: () => {
                if (!isCleaningUp.current) {
                    console.error('❌ WebSocket error')
                    setIsConnected(false)
                }
            }
        })

        stompClient.current = client

        // Activate connection
        try {
            client.activate()
        } catch (error) {
            console.error('Error activating WebSocket:', error)
            setIsConnected(false)
        }

        // Cleanup on unmount
        return () => {
            console.log('Cleaning up WebSocket connection...')
            isCleaningUp.current = true

            if (currentSubscription.current) {
                try {
                    currentSubscription.current.unsubscribe()
                } catch (error) {
                    console.error('Error unsubscribing:', error)
                }
                currentSubscription.current = null
            }

            if (client.active) {
                try {
                    client.deactivate()
                } catch (error) {
                    console.error('Error deactivating client:', error)
                }
            }

            setIsConnected(false)
        }
    }, [token])

    // Subscribe to different ticket when ticketId changes
    useEffect(() => {
        if (!ticketId || !stompClient.current?.connected || isCleaningUp.current) {
            return
        }

        subscribeToTicket(ticketId, stompClient.current)

        return () => {
            if (currentSubscription.current) {
                try {
                    currentSubscription.current.unsubscribe()
                } catch (error) {
                    console.error('Error unsubscribing from ticket:', error)
                }
                currentSubscription.current = null
            }
        }
    }, [ticketId])

    const subscribeToTicket = (ticketId: number, client: Client) => {
        if (isCleaningUp.current) return

        // Unsubscribe from previous ticket
        if (currentSubscription.current) {
            try {
                currentSubscription.current.unsubscribe()
            } catch (error) {
                console.error('Error unsubscribing from previous ticket:', error)
            }
        }

        console.log(`📡 Subscribing to /topic/support.${ticketId}`)

        try {
            currentSubscription.current = client.subscribe(
                `/topic/support.${ticketId}`,
                (message: IMessage) => {
                    if (isCleaningUp.current) return

                    try {
                        const msg = JSON.parse(message.body)
                        console.log('📨 Received message:', msg)
                        onMessage(msg)
                    } catch (error) {
                        console.error('Error parsing message:', error)
                    }
                }
            )
            console.log('✅ Successfully subscribed to ticket', ticketId)
        } catch (error) {
            console.error('Error subscribing to ticket:', error)
        }
    }

    const sendMessage = (dto: SendMessageDTO) => {
        if (!stompClient.current?.connected) {
            console.error('❌ Cannot send message: not connected')
            alert('Not connected to chat server. Please refresh the page.')
            return
        }

        if (isCleaningUp.current) {
            console.error('❌ Cannot send message: component is unmounting')
            return
        }

        console.log('📤 Sending message:', dto)

        try {
            stompClient.current.publish({
                destination: '/app/support.send',
                body: JSON.stringify(dto)
            })
            console.log('✅ Message sent successfully')
        } catch (error) {
            console.error('❌ Error sending message:', error)
            alert('Failed to send message. Please try again.')
        }
    }

    return {
        sendMessage,
        isConnected
    }
}
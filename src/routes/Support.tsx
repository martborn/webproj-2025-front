import { useState, useEffect } from 'react'
import { useAuth } from '../features/auth/AuthContext'
import { useSupportChat } from '../hooks/useSupportChat'
const token = localStorage.getItem('token')
import "../features/support/Support.css"

interface Ticket {
    id: number
    userId: number
    userFullName: string
    subject: string
    status: string
    createdAt: string
    lastMessagePreview: string | null
    unreadCount: number
}

interface Message {
    id: number
    ticketId: number
    senderUserId: number
    senderFullName: string
    body: string
    createdAt: string
}

export default function SupportPage() {
    const { user, isAuthenticated, token } = useAuth()
    const [tickets, setTickets] = useState<Ticket[]>([])
    const [selectedTicket, setSelectedTicket] = useState<number | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [messageInput, setMessageInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [showNewTicketForm, setShowNewTicketForm] = useState(false)

    // New ticket form state
    const [newTicketSubject, setNewTicketSubject] = useState('')
    const [newTicketMessage, setNewTicketMessage] = useState('')

    const isAdmin = user?.role === 'ADMIN'

    // DEBUG: Log authentication state
    useEffect(() => {
        console.log('🔍 AUTH DEBUG:')
        console.log('  isAuthenticated:', isAuthenticated)
        console.log('  user:', user)
        console.log('  token:', token ? `${token.substring(0, 20)}...` : 'NULL/EMPTY')
        console.log('  token length:', token?.length || 0)
    }, [isAuthenticated, user, token])

    // WebSocket connection - only when ticket is selected
    const { sendMessage, isConnected } = useSupportChat(
        selectedTicket,
        token,
        (message: Message) => {
            console.log('New message received:', message)
            if (message.ticketId === selectedTicket) {
                setMessages(prev => {
                    if (prev.some(m => m.id === message.id)) {
                        return prev
                    }
                    return [...prev, message]
                })
            }
        }
    )

    // Load tickets on mount
    useEffect(() => {
        if (isAuthenticated) {
            loadTickets()
        }
    }, [isAuthenticated, isAdmin])

    // Load tickets
    const loadTickets = async () => {
        try {
            const endpoint = isAdmin
                ? '/api/support/tickets'
                : '/api/support/tickets/my'

            console.log('Loading tickets from:', endpoint)
            console.log('Using token:', token ? 'Present' : 'MISSING')

            const response = await fetch(endpoint, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.ok) {
                const data = await response.json()
                setTickets(data)
                console.log('✅ Loaded tickets:', data.length)
            } else {
                console.error('❌ Failed to load tickets:', response.status, response.statusText)
                alert('Failed to load tickets. Check console for details.')
            }
        } catch (error) {
            console.error('❌ Error loading tickets:', error)
            alert('Error loading tickets. Is the backend running?')
        }
    }

    // Load ticket details and messages
    const loadTicketDetails = async (ticketId: number) => {
        try {
            setLoading(true)
            setMessages([])

            const url = `/api/support/tickets/${ticketId}`
            console.log('Loading ticket details from:', url)
            console.log('Using token:', token ? 'Present' : 'MISSING')

            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.ok) {
                const data = await response.json()
                setMessages(data.messages || [])
                setSelectedTicket(ticketId)
                console.log('✅ Loaded ticket details:', data)
            } else {
                console.error('❌ Failed to load ticket:', response.status)
                alert('Failed to load ticket details')
            }
        } catch (error) {
            console.error('❌ Error loading ticket:', error)
            alert('Error loading ticket details')
        } finally {
            setLoading(false)
        }
    }

    // Create new ticket
    const createTicket = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newTicketSubject.trim()) return

        try {
            setLoading(true)

            const url = '/api/support/ticket'
            console.log('Creating ticket at:', url)
            console.log('Using token:', token ? 'Present' : 'MISSING')

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId: user?.id,
                    subject: newTicketSubject,
                    initialMessage: newTicketMessage || undefined
                })
            })

            if (response.ok) {
                const data = await response.json()
                console.log('✅ Created ticket:', data)
                setShowNewTicketForm(false)
                setNewTicketSubject('')
                setNewTicketMessage('')
                await loadTickets()
                await loadTicketDetails(data.ticketId)
            } else {
                console.error('❌ Failed to create ticket:', response.status)
                alert('Failed to create ticket')
            }
        } catch (error) {
            console.error('❌ Error creating ticket:', error)
            alert('Error creating ticket')
        } finally {
            setLoading(false)
        }
    }

    // Send message via WebSocket
    const handleSendMessage = () => {
        if (!messageInput.trim() || !selectedTicket) return

        if (!isConnected) {
            alert('Not connected to chat. Please wait or refresh the page.')
            return
        }

        const messageDto = {
            ticketId: selectedTicket,
            senderUserId: user!.id,
            body: messageInput.trim(),
            clientMsgId: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        }

        console.log('📤 Sending message:', messageDto)
        sendMessage(messageDto)
        setMessageInput('')
    }

    // Close ticket
    const closeTicket = async (ticketId: number) => {
        if (!confirm('Are you sure you want to close this ticket?')) return

        try {
            const url = `/api/support/tickets/${ticketId}/close`
            console.log('Closing ticket:', url)

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.ok) {
                console.log('✅ Ticket closed')
                await loadTickets()
                if (selectedTicket === ticketId) {
                    await loadTicketDetails(ticketId)
                }
            } else {
                console.error('❌ Failed to close ticket')
                alert('Failed to close ticket')
            }
        } catch (error) {
            console.error('❌ Error closing ticket:', error)
            alert('Error closing ticket')
        }
    }

    if (!isAuthenticated) {
        return (
            <div className="support-page">
                <div className="support-empty">
                    <h2>Please log in to access support</h2>
                </div>
            </div>
        )
    }

    return (
        <div className="support-page">
            {/* DEBUG INFO */}
            <div style={{
                position: 'fixed',
                top: 0,
                right: 0,
                background: '#000',
                color: '#0f0',
                padding: '10px',
                fontSize: '10px',
                zIndex: 9999,
                maxWidth: '300px'
            }}>
                <div>Auth: {isAuthenticated ? '✅' : '❌'}</div>
                <div>User: {user?.username || 'None'}</div>
                <div>Token: {token ? `${token.substring(0, 15)}...` : '❌ NULL'}</div>
                <div>WS: {isConnected ? '🟢' : '🔴'}</div>
            </div>

            {/* Ticket List Sidebar */}
            <div className="support-sidebar">
                <div className="support-sidebar-header">
                    <h2>{isAdmin ? 'All Tickets' : 'My Tickets'}</h2>
                    {!isAdmin && (
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={() => setShowNewTicketForm(true)}
                        >
                            + New Ticket
                        </button>
                    )}
                </div>

                <div className="ticket-list">
                    {tickets.length === 0 && (
                        <div className="ticket-list-empty">
                            <p>No tickets yet</p>
                        </div>
                    )}
                    {tickets.map(ticket => (
                        <div
                            key={ticket.id}
                            className={`ticket-item ${selectedTicket === ticket.id ? 'active' : ''}`}
                            onClick={() => loadTicketDetails(ticket.id)}
                        >
                            <div className="ticket-item-header">
                                <span className="ticket-subject">{ticket.subject}</span>
                                <span className={`ticket-status ticket-status-${ticket.status.toLowerCase()}`}>
                                    {ticket.status}
                                </span>
                            </div>
                            {isAdmin && (
                                <div className="ticket-user">User: {ticket.userFullName}</div>
                            )}
                            {ticket.lastMessagePreview && (
                                <div className="ticket-preview">{ticket.lastMessagePreview}</div>
                            )}
                            <div className="ticket-date">
                                {new Date(ticket.createdAt).toLocaleDateString()}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Chat Window */}
            <div className="support-chat">
                {showNewTicketForm ? (
                    <div className="new-ticket-form">
                        <div className="new-ticket-header">
                            <h3>Create New Ticket</h3>
                            <button
                                className="btn-close"
                                onClick={() => setShowNewTicketForm(false)}
                            >
                                ×
                            </button>
                        </div>
                        <form onSubmit={createTicket}>
                            <input
                                type="text"
                                className="input"
                                placeholder="Subject"
                                value={newTicketSubject}
                                onChange={e => setNewTicketSubject(e.target.value)}
                                required
                            />
                            <textarea
                                className="input textarea"
                                placeholder="Describe your issue (optional)"
                                value={newTicketMessage}
                                onChange={e => setNewTicketMessage(e.target.value)}
                                rows={5}
                            />
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                            >
                                {loading ? 'Creating...' : 'Create Ticket'}
                            </button>
                        </form>
                    </div>
                ) : selectedTicket ? (
                    <>
                        {/* Chat Header */}
                        <div className="chat-header">
                            <div>
                                <h3>{tickets.find(t => t.id === selectedTicket)?.subject}</h3>
                                {isAdmin && (
                                    <p className="chat-user-info">
                                        User: {tickets.find(t => t.id === selectedTicket)?.userFullName}
                                    </p>
                                )}
                            </div>
                            <div className="chat-header-actions">
                                <span className={`connection-status ${isConnected ? 'connected' : ''}`}>
                                    {isConnected ? '🟢 Live' : '🔴 Connecting...'}
                                </span>
                                <button
                                    className="btn btn-sm"
                                    onClick={() => closeTicket(selectedTicket)}
                                >
                                    Close Ticket
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="chat-messages">
                            {loading ? (
                                <div className="chat-loading">Loading messages...</div>
                            ) : messages.length === 0 ? (
                                <div className="chat-empty">No messages yet. Start the conversation!</div>
                            ) : (
                                messages.map(msg => (
                                    <div
                                        key={msg.id}
                                        className={`chat-message ${msg.senderUserId === user?.id ? 'own' : 'other'}`}
                                    >
                                        <div className="message-sender">{msg.senderFullName}</div>
                                        <div className="message-body">{msg.body}</div>
                                        <div className="message-time">
                                            {new Date(msg.createdAt).toLocaleTimeString()}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Message Input */}
                        <div className="chat-input">
                            <input
                                type="text"
                                className="input"
                                placeholder="Type your message..."
                                value={messageInput}
                                onChange={e => setMessageInput(e.target.value)}
                                onKeyPress={e => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault()
                                        handleSendMessage()
                                    }
                                }}
                                disabled={!isConnected}
                            />
                            <button
                                className="btn btn-primary"
                                onClick={handleSendMessage}
                                disabled={!isConnected || !messageInput.trim()}
                            >
                                Send
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="chat-empty-state">
                        <h3>Select a ticket to start chatting</h3>
                        <p>or create a new ticket to get support</p>
                    </div>
                )}
            </div>
        </div>
    )
}
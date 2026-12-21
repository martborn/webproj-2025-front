// generic fetch helper.

function getAuthToken(): string | null {
    try {
        return localStorage.getItem('auth_token')
    } catch {
        return null
    }
}

export async function api<T>(url: string, options: RequestInit = {}): Promise<T> {
    const authToken = getAuthToken()

    const defaultHeaders: HeadersInit = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    }

    if (authToken) {
        defaultHeaders['Authorization'] = `Bearer ${authToken}`
    }

    const res = await fetch(url, {
        ...options,
        headers: {
            ...defaultHeaders,
            ...(options.headers || {}),
        },
    })

    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`${res.status} ${res.statusText}: ${text}`);
    }

    return res.json() as Promise<T>
}

// --- base path ---
export const API_BASE = '/api';
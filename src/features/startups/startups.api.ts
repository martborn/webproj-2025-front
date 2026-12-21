// src/features/startups/startups.api.ts
import { api, API_BASE } from '../../lib/api';
import type { Startup } from './startups.types';

export type StartupPage = {
    content: Startup[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
};

// Startups list (startups page)
export const getStartups = (page = 0, size = 10) =>
    api<StartupPage>(`${API_BASE}/startups?page=${page}&size=${size}`);

// Single startup (details page)
export const getStartup = (id: number) =>
    api<Startup>(`${API_BASE}/startups/${id}`);

export type StartupCreateRequest = {
    name: string;
    industry?: string | null;
    stage?: string | null;
    valuation?: number | null;
    minTicket?: number | null;
    maxTicket?: number | null;
    logoUrl?: string | null;
    shortDescription?: string | null;
};

export const createStartup = (payload: StartupCreateRequest) =>
    api<Startup>(`${API_BASE}/startups`, {
        method: 'POST',
        body: JSON.stringify(payload),
    });
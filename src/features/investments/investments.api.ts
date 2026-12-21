// src/features/investments/investments.api.ts
import { api, API_BASE } from '../../lib/api';
import type { InvestmentRequest, InvestmentResponse } from './investments.types';

export const createInvestment = (payload: InvestmentRequest) =>
    api<InvestmentResponse>(`${API_BASE}/investments`, {
        method: 'POST',
        body: JSON.stringify(payload),
    });

// Page wrapper backendist
export type InvestmentPage = {
    content: InvestmentResponse[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
};

// My investments – filtreerime userId järgi
export const getInvestmentsForUser = (userId: number, page = 0, size = 20) =>
    api<InvestmentPage>(
        `${API_BASE}/investments?userId=${userId}&page=${page}&size=${size}&sort=createdAt,desc`
    );

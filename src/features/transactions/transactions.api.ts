import { api, API_BASE } from '../../lib/api';
import type {
    TransactionCreateDto,
    TransactionDto,
    TransactionSummaryDto,
    ContactDto,
} from './transactions.types';

export const transactionsApi = {
    create(payload: TransactionCreateDto) {
        return api<TransactionDto>(`${API_BASE}/transactions`, {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },

    listByAccount(account: string) {
        const url = new URL(`${API_BASE}/transactions`, location.origin);
        url.searchParams.set('account', account);
        return api<TransactionDto[]>(url.toString().replace(location.origin, ''));
    },

    summary(params?: { from?: string; to?: string }) {
        const url = new URL(`${API_BASE}/transactions/summary`, location.origin);
        if (params?.from) url.searchParams.set('from', params.from);
        if (params?.to)   url.searchParams.set('to', params.to);
        return api<TransactionSummaryDto>(url.toString().replace(location.origin, ''));
    },

    contacts(limit = 20) {
        const url = new URL(`${API_BASE}/transactions/contacts`, location.origin);
        url.searchParams.set('limit', String(limit));
        return api<ContactDto[]>(url.toString().replace(location.origin, ''));
    },
};

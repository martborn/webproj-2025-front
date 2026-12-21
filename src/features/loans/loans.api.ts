// src/features/loans/loans.api.ts
import { api, API_BASE } from '../../lib/api';
import type {
    LoanOfferRequest,
    LoanOfferResponse,
    LoanApplicationRequest,
    LoanDto,
} from './loans.types';

export const loansApi = {
    getOffer(payload: LoanOfferRequest) {
        return api<LoanOfferResponse>(`${API_BASE}/loans/offer`, {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },

    apply(payload: LoanApplicationRequest) {
        return api<LoanDto>(`${API_BASE}/loans/apply`, {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },

    myLoans() {
        return api<LoanDto[]>(`${API_BASE}/loans/my`);
    },
};

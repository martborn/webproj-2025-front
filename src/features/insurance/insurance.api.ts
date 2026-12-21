import { api, API_BASE } from '../../lib/api';
import type { InsuranceCreateDto, InsurancePolicyDto } from './insurance.types';

export const insuranceApi = {
    myPolicies() {
        return api<InsurancePolicyDto[]>(`${API_BASE}/insurance/policies`);
    },
    create(payload: InsuranceCreateDto) {
        return api<InsurancePolicyDto>(`${API_BASE}/insurance/policies`, {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },
    cancel(id: number) {
        // align with controller
        return api<InsurancePolicyDto>(`${API_BASE}/insurance/policies/${id}/cancel`, {
            method: 'POST',
        });
    },
};

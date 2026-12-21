export type InsuranceStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'PENDING';

export interface InsuranceCreateDto {
    productCode: string;
    coverageAmount: number;
    startDate: string;     // ISO
    endDate?: string;
}

export interface InsurancePolicyDto {
    id: number;
    provider: string;
    policyNumber: string;
    premium: number;
    coverageAmount: number;
    startDate: string;
    endDate?: string;
    status: InsuranceStatus;
    createdAt: string;
}

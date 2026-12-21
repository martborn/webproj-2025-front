// src/features/loans/loans.types.ts
export type LoanOfferRequest = {
    monthlyIncome: number;
    monthlyExpenses: number;
    existingLoanPayments: number;
    desiredAmount?: number;
    termMonths: number;
};

export type LoanOfferResponse = {
    maxLoanAmount: number;
    maxMonthlyPayment: number;
    interestRate: number;   // 0.0675 = 6.75%
    dtiRatio: number;
};

export type LoanApplicationRequest = {
    amount: number;
    termMonths: number;
    purpose: string;
    monthlyIncome: number;
    monthlyExpenses: number;
    existingLoanPayments: number;
};

export type LoanStatus = 'APPROVED' | 'REJECTED' | 'CLOSED';

export type LoanDto = {
    id: number;
    principal: number;
    interestRate: number;
    termMonths: number;
    monthlyPayment: number;
    remainingPrincipal: number;
    status: LoanStatus;
    createdAt: string;
};

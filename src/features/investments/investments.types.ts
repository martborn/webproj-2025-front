export type InvestmentRequest = {
    userId: number;     // for now you pass 1 in dev
    startupId: number;
    amount: number;
};

export type InvestmentResponse = {
    investmentId: number;
    userId: number;
    startupId: number;
    amount: number;
    timestamp: string;        // ISO string from backend
    userNewBalance: number;
    startupNewRaised: number;
};

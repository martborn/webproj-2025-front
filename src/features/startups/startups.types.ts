export type Stage = 'PRESEED' | 'SEED' | 'SERIES_A' | 'SERIES_B' | string;

export type Startup = {
    id: number;
    name: string;
    industry?: string | null;
    stage?: Stage | null;
    shortDescription?: string | null;
    logoUrl?: string | null;
    valuation?: number | null;
    raised?: number | null;
    minTicket?: number | null;
    maxTicket?: number | null;
};

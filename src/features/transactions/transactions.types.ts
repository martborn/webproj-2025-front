export type TxStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

export interface TransactionCreateDto {
    senderAccount: string;
    recipientAccount: string;
    amount: number;           // 2 decimals
    description?: string;
}

export interface TransactionDto {
    id: number;
    senderAccount?: string;
    recipientAccount?: string;
    senderName?: string;
    recipientName?: string;
    amount: number | string;
    description?: string;
    status: TxStatus;
    createdAt: string;        // ISO string
}

export interface TransactionSummaryDto {
    sent: number | string;             // BigDecimal serialized as string
    received: number | string;
    net: number | string;
}

export interface ContactDto {
    accountNumber: string;
    fullName: string;
    lastUsed: string;         // ISO string
    times: number;
    totalSent: number | string;
}

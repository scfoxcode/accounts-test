import type { Transaction } from './transaction.ts'

export type Account = {
    id: number,
    transactions: Transaction[],
};

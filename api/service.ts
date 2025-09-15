import type { Transaction } from "./models/transaction.ts";
import type { QueryFilter } from "./models/queryfilter.ts";

export interface DataService {
    hello(): void;

    // TODO add pagination
    transactions_history(account_id: number, filter: QueryFilter): null | Transaction[]; 
};

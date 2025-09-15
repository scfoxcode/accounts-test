import type { DataService } from './service.ts'
import type { Account } from './models/account.ts';
import type { Transaction } from "./models/transaction.ts";
import type { QueryFilter } from "./models/queryfilter.ts";

export class MockDataService implements DataService {
    state: {
        accounts: Account[],
    }
    /*
    id: number,
    debit_account_id: number,
    credit_account_id: number,
    amount: number,
    time_stamp: number,
        */
    constructor() {
        this.state = {
            accounts: [
                {
                    id: 1,
                    transactions: [
                        {
                            id: 1,
                            debit_account_id: 1,
                            credit_account_id: 2,
                            amount: 100,
                            time_stamp: 1000, 
                        },
                        {
                            id: 2,
                            debit_account_id: 1,
                            credit_account_id: 2,
                            amount: 200,
                            time_stamp: 900, 
                        },
                        {
                            id: 3,
                            debit_account_id: 1,
                            credit_account_id: 2,
                            amount: 500,
                            time_stamp: 788, 
                        },
                        {
                            id: 4,
                            debit_account_id: 1,
                            credit_account_id: 2,
                            amount: 78,
                            time_stamp: 787, 
                        },
                        {
                            id: 5,
                            debit_account_id: 1,
                            credit_account_id: 2,
                            amount: 2400,
                            time_stamp: 786, 
                        },
                        {
                            id: 6,
                            debit_account_id: 1,
                            credit_account_id: 2,
                            amount: 78234,
                            time_stamp: 785, 
                        },
                        {
                            id: 7,
                            debit_account_id: 1,
                            credit_account_id: 2,
                            amount: 323,
                            time_stamp: 750, 
                        },
                        {
                            id: 8,
                            debit_account_id: 1,
                            credit_account_id: 2,
                            amount: 150,
                            time_stamp: 1, 
                        },
                    ],
                }
            ],
        }
    }

    hello(): void {
        console.log("Hello"); 
    }

    transactions_history(account_id: number, filter: QueryFilter): null | Transaction[] {
        const account = this.state.accounts.find((acc) => acc.id === account_id);
        if (!account) {
            return null;
        }
        let transactions = account.transactions.filter((trans) => {
            // Would refactor
            return !(filter.timestamp_max != null && trans.time_stamp >= filter.timestamp_max);
        });
        //console.log("Transactions after filter", transactions);
        let subset = transactions.slice(0, filter.limit);
        //console.log("Transactions after limit", subset);
        return subset;
    }
}

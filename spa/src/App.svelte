<script lang="ts">
    import { onMount } from 'svelte'
    import Transaction from "./Transaction.svelte"

    type QueryFilter = {
        timestamp_min?: number,
        timestamp_max?: number,
        limit: number,
    }

    const query_limit = 3;
   
    const target = "http://127.0.0.1:3000/";

    let hard_coded_account_ids  = [1, 4];
   
    let visible_transactions = $state([]);

    let query_filters = $state(
        hard_coded_account_ids.map((id) => ({
            id,
            has_more: true,
            filter: {
                limit: query_limit,
                timestamp_max: Number.MAX_SAFE_INTEGER,
            } as QueryFilter,
            transactions: []
        })
    ));

    onMount(async () => {
        await fetch_more();
    })

    const fetch_for_account = async (account_info) => {
        let response = await fetch(`${target}transactions`,
        { 
            method: "POST",
            body: JSON.stringify({
                account_id: account_info.id,
                filter: $state.snapshot(account_info.filter),
            }),
            headers: {
                "content-type": "application/json",
            },
        });
        response = await response.json();


        if (response.error) {
            alert(response.error);
            return;
        }

        account_info.transactions.push(...response.transactions);

        if (response.transactions.length > 0) {
            account_info.filter.timestamp_max = 
                response.transactions[response.transactions.length - 1].time_stamp;
        } else {
            account_info.has_more = false;
        }

        //return response.transactions;
    }

    const fetch_more = async () => {
        // Expensive, but I don't know svelte well enough yet to deal with the 
        // complex reactivity involved, popping items from the front of deeply nested
        // lists in state. Hoping we care more about the idea of the algorithm itself here :)
        let state = structuredClone($state.snapshot(query_filters));

        let unfinished_filters = state.filter((qf) => 
            qf.has_more &&
            qf.transactions.length < query_limit // only need to get more when under limit
        );

        // Populate the lists for accounts that require more transactions fetching 
        await Promise.all(unfinished_filters.map((qf) => fetch_for_account(qf)));

        // Loop over our data for each account, each time selecting the
        // transaction with the largest timestamp across all accounts,
        // popping it from the front of the list, and repeating until we have
        // the limit value, or there are no more transactions available for any account
        let count = 0;
        let done = false;

        while (!done) {
            // Look at the data for each account 
            let largest_index = 0;
            let largest_timestamp = -1;
            for (let i=0; i<state.length; i++) {
                let account = state[i];
                
                if (account.transactions[0]) {
                    if (account.transactions[0].time_stamp > largest_timestamp) {
                        largest_timestamp = account.transactions[0].time_stamp;
                        largest_index = i;
                    }
                }
            }

            // We found a transaction to make visible
            if (largest_timestamp !== -1) {
                visible_transactions.push(
                    structuredClone((state[largest_index].transactions[0]))
                );

                state[largest_index].transactions.shift(); // pop first element

                count += 1;

                if (count >= query_limit) {
                    done = true; // We have popped enough from the stack
                }

            } else {
                done = true; // no more transactions available
            }
        }

        // Replace the state
        query_filters = state;
    };


</script>

<main>
    <h1>Transactions</h1>
    <ol class="transactions_list">
        <span>T_ID</span>
        <span>Amount</span>
        <span>Timestamp</span>
        <span>Debit Id</span>
        <span>Credit Id</span>
        
       {#each visible_transactions as transaction}
            <Transaction
                id={transaction.id}
                amount={transaction.amount}
                timestamp={transaction.time_stamp}
                debit_account_id={transaction.debit_account_id}
                credit_account_id={transaction.credit_account_id}
            /> 
        {/each}
    </ol>
    <button onclick={fetch_more}>Load more</button>
</main>

<style>
</style>

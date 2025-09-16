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
        let unfinished_filters = query_filters.filter((qf) => qf.has_more);
        

        // I don't know if my state updates will finish by after this line, new to svelte
        const newly_queried = await Promise.all(
            unfinished_filters.map((qf) => fetch_for_account(qf))
        );

        // After this has updated, we need to trigger
        // looping over all accounts, poping front until limit
        let count = 0;
        let done = false;

        while (!done) {
            // Look at the data for each account 
            let largest_index = 0;
            let largest_timestamp = -1;
            for (let i=0; i<query_filters.length; i++) {
                let entry = query_filters[i];
                
                if (entry.transactions[0]) {
                    if (entry.transactions[0].time_stamp > largest_timestamp) {
                        largest_timestamp = entry.transactions[0].time_stamp;
                        largest_index = i;
                    }
                }
            }

            // We found a transaction to make visible
            if (largest_timestamp !== -1) {
                visible_transactions.push(
                    // Quick and dirty clone 
                    JSON.parse(JSON.stringify(query_filters[largest_index].transactions[0]))
                )

                count += 1;
                if (count >= query_limit) {
                    done = true; // We have popped enough from the stack
                }
            } else {
                done = true;
            }
        }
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

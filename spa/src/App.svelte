<script lang="ts">
    import { onMount } from 'svelte'
    import Transaction from "./Transaction.svelte"

    type QueryFilter = {
        timestamp_min?: number,
        timestamp_max?: number,
        limit: number,
    }
   
    const target = "http://127.0.0.1:3000/";

    let hard_coded_account_ids  = [1, 4];
   
    let transactions = $state([]);
    let fetched_all_for_account_id = $state([]);

    let query_filters = $state(
        hard_coded_account_ids.map((id) => ({
            id,
            done: false,
            filter: {
                limit: 3,
                timestamp_max: Number.MAX_SAFE_INTEGER,
            } as QueryFilter,
        })
    ));

    onMount(async () => {
        await fetch_more();
    })

    const fetch_for_account = async (account_id, filter) => {
        let response = await fetch(`${target}transactions`,
        { 
            method: "POST",
            body: JSON.stringify({
                account_id,
                filter: $state.snapshot(filter),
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

        return response.transactions;
    }

    const fetch_more = async () => {
        let unfinished_filters = query_filters.filter((qf) => !qf.done);
        

        const all_transactions = await Promise.all(
            unfinished_filters.map((qf) => fetch_for_account(qf.id, qf.filter))
        );

        const account_transactions_mapping = unfinished_filters.map((qf, i) => ({
            id: qf.id,
            transactions: all_transactions[i],
        }));

        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER

        let newly_queried_transactions = [];

        for (let account of account_transactions_mapping) {
            // Should never fail to find but technically possible 
            let qf = query_filters.find((qf) => qf.id == account.id);

            if (account.transactions.length === 0) {
                qf.done = true;
                continue;
            }

            const last = account.transactions[account.transactions.length-1];
            qf.filter.timestamp_max = last.time_stamp;

            newly_queried_transactions.push(...account.transactions);
        }

        newly_queried_transactions.sort((a, b) => b.time_stamp - a.time_stamp);
        transactions.push(...newly_queried_transactions);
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
        
       {#each transactions as transaction}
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

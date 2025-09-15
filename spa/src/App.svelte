<script lang="ts">
import { onMount } from 'svelte'
import Transaction from "./Transaction.svelte"
    type QueryFilter = {
        timestamp_min?: number,
        timestamp_max?: number,
        limit: number,
    }
   
   const target = "http://127.0.0.1:3000/";
   
    let transactions = $state([]);

    let filter_state: QueryFilter = $state({
        limit: 3,
        timestamp_max: 0,
    });

    onMount(async () => {
        await fetch_more({
            limit: 3,
        });
    })

    const fetch_more = async (filter) => {
        let response = await fetch(`${target}transactions`,
        { 
            method: "POST",
            body: JSON.stringify({
                account_id: 1,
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

        // Minus -1 index beware 
        const last = response.transactions[response.transactions.length-1];
        filter_state.timestamp_max = last.time_stamp;
        console.log("Filter = ", filter_state.timestamp_max, last.time_stamp);

        transactions.push(...response.transactions);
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
    <button onclick={() => fetch_more(filter_state)}>Load more</button>
</main>

<style>
</style>

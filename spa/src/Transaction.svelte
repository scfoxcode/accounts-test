<script>
    const transaction = $props();
</script>

<div>{transaction.id}</div>
<div>{transaction.amount}</div>
<div>{transaction.timestamp}</div>
<div>{transaction.debit_account_id}</div>
<div>{transaction.credit_account_id}</div>

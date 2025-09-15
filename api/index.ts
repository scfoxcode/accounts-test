import express from 'express';
import cors from 'cors';
import { MockDataService } from './mock-dataservice.ts'
import type { DataService } from './service.ts';
import type { QueryFilter } from './models/queryfilter.ts';

const app = express()

const service: DataService = new MockDataService();

app.use(express.json());
app.use(cors({
    origin: ['http://localhost:5173']
}));

app.post('/transactions', (req, res) => {
    //req.body.filter
    console.log("BODY", req.body);
    const account_id = req.body.account_id;
    const filter: QueryFilter = req.body.filter;

    const transactions = service.transactions_history(account_id, filter);

    if (transactions === null) {
        return res.json({
            error: "Failed to find account" 
        });
    } else {
        return res.json({
            transactions,
        })
    }
})

app.get('/health', (req, res) => {
    res.send('Hello World')
})

app.listen(3000)

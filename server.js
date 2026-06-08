require('dotenv').config();
const express = require('express');
const db = require('./db');
const app = express();

app.use(express.json());

//rota get de teste
app.get('/', (req, res) => {
    res.send('API funcionando!')
});

//servidor na porta definida
const port = process.env.PORT;
app.listen(port, () => {
    console.log(`Servidor rodando na porta${port}`);
});
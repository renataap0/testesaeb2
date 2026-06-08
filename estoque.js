const router = express.Router();

//rota get produtos
router.get('/produtos', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM produtos');
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro no servidor'});
    }
});

//rota post produtos
router.post('/produtos', async (req, res) => {
    try {
        const { nome, valor, quantidade, categoria } = req.body;
        if (!nome || valor == null || quantidade == null || !categoria) {
            return res.status(400).json({ error: 'Dados incompletos'});
        }
    const sql = 'INSERT INTO produtos (nome, valor, quantidade, categoria) VALUES (?, ?, ?, ?)';
    const [result] = await db.query(sql, [nome, valor, quantidade, categoria]);
    res.status(201).json({
        message: 'Produto criado',
        produtoId: result.insertId
    });
    } catch (error) {
        console.error(error);
        res.status(500).jon({ error: 'Erro ao criar produto'});
    }
});

//rota de entrada
router.post('/produtos/:id/entrada', async (req, res) => {
    try {
        const id = req.params.id;
        const { quantidade } = req.body;
        if (quantidade == null) {
            return res.status(400).json({ error: 'Quantidade não informada'});
        }
        const insertSql = 'INSERT INTO movimentacoes (dt, tipo, quantidade, id_produto) VALUES (CURDATE(), ?, ?, ?)';

        await db.query(insertSql, ['entrada', quantidade, id]);

        const updateSql = 'UPDATE produtos SET quantidade = quantidade + ? WHERE id = ?'
        await db.query(updateSql, [quantidade,id]);
        res.status(201).json({ message: 'Entrada registrada'});
    } catch (error) {
        console.error(error);
        res.statis(500).json({ error: 'Erro ao registrar entrada'});
    }
});

//valor por categoria
router.get('/valor-por-categoria', async (req, res) => {
    try {
        const [rows] = await db.query(
           `SELECT categoria, SUM(quantidade * valor) AS total
            FROM produtos
            GROUP BY categoria`
        );
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao calcular valor por categoria'});
    }
});

//rota de saida
router.get('saidas', async (req, res) => {
    try {
        const [rows] = await db.query(
           `SELECT *
            FROM movimentacoes
            WHERE tipo = 'saida'
            ORDER BY dt DESC`
        );
        res.status(200).json(rows);
    } catch (error) { 
        console.error(error);
        res.status(500).json({ error: 'Erro ao listar saídas'});
    }
});

//rota de limites estoque
router.get('/limites-estoque', async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT
                id,
                nome,
                quantidade,
                CASE
                  WHEN quantidade <= 0 THEN 'abaixo do medio'
                  WHEN quantidade >= 100 'acima do medio'
                  ELSE 'normal'
                END AS situacao,
                CONCAT(ROUND((quantidade / 100) * 100,2), '%') AS percentual
            `
        );
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao listar limites de estoque'});
    }
});

//rota movimentações
router.get('/movimentacoes', async (req, res) => {
    try {
        const { dataInicio, dataFim } = req.query;
        if (!dataInicio || !dataFim) {
            return res.status (400).json ({ error: 'Período não informado'});
        }
        const [rows] = await db.query(
            `SELECT
                p.nome,
                p.categoria AS unidade_de_medida,
                SUM(CASE WHEN m.tipo = 'entrada' THEN m.quantidade
                ELSE 0 END) AS total_entrada,
                SUM(CASE WHEN m.tipo = 'saida' THEN m.quantidade ELSE 0 END) AS total_saida,
                (SUM(CASE WHEN m.tipo = 'entrada' THEN m.quantidade ELSE 0 END) - SUM(CASE WHEN m.tipo = 'saida' THEN m.quantidade ELSE 0 END)) AS saldo_periodo,
                SUM(CASE WHEN m.tipo = 'entrada' THEN m>.quantidade * p.valor ELSE 0 END) AS valor_entrada,
                SUM(CASE WHEN m.tipo = 'saida' THEN m.quantidade * p.valor ELSE 0 END) AS valor_saidas,
                FROM produtos p
                LEFT JOIN movimentacoes m 
                ON p.id = m.id_produto AND m.dt BETWEEN ? AND ?
                GROUP BY p.id, p.nome, p.categoria`,
                [dataInicio, dataFim]
        );
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao listar movimentações'});
    }
});

//rota volume de saida
router.get('/maior-saida', async (req, res) => {
    try {
        const { dataInicio, dataFim } = req.query;
        if (!dataInicio || !dataFim) {
            return res.status(400).json({ error: 'Período não informado'});
        }
        const [rows] = await db.query(
            `SELECT 
                p.nome,
                SUM(m.quantidade) AS total_saida,
                SUM(m.quantidade * p.valor) AS valor_saida
            FROM movimentacoes m
            JOIN produtos p ON p.id = m.id_produto
            WHERE m.tipo = 'saida'
             AND m.dt BETWEEN ? AND ?
            GROUP BY p.id, p.nome
            ORDER BY total_saida DESC
            LIMIT 1`,
            [dataInicio, dataFim]
        );
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Nenhuma saída encontrada no período informado'});
        }
        res.status(200).json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Erro ao calcular maior saída'});
    } 
});



app.use(router);
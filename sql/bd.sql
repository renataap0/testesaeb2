CREATE DATABASE renatinhavw;
USE renatinhavw;

CREATE TABLE produtos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(255) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    quantidade INT NOT NULL,
    categoria VARCHAR(255) NOT NULL,
);

CREATE TABLE movimentacoes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    dt DATE NOT NULL,
    tipo VARCHAR(255) NOT NULL,
    quantidade INT NOT NULL,
    id_produto INT NOT NULL,
    FOREIGN KEY (id_produto) REFERENCES produtos(id)
);

DESCRIBE produtos;
DESCRIBE movimentacoes;

INSERT INTO produtos(nome, valor, quantidade, categoria) VALUES
('Camiseta', 29.99, 100, 'Roupas'),
('Calça Jeans', 79.99, 50, 'Roupas'),
('Tênis Esportivo', 149.99, 30, 'Calçados');

INSERT INTO movimentacoes (dt, tipo, quantidade, id_produto) VALUES
('2026-01-01', 'Entrada', 50, 1),
('2026-01-02', 'Saída', 20, 1),
('2026-01-03', 'Entrada', 30, 2);

SELECT * FROM produtos;
SELECT * FROM movimentacoes;

CREATE VIEW vw_estoque AS
SELECT
    id,
    nome,
    valor,
    quantidade,
    (quantidade * valor) AS valor_total
FROM produtos;

SELECT * FROM vw_estoque;

SELECT 
    id,
    nome,
    quantidade,
    CASE 
      WHEN quantidade <= 0 THEN 'abaixo do mínimo'
      WHEN quantidade >= 100 THEN 'acima do máximo'
      ELSE 'dentro do limite'
    END AS situacao,
    CONCAT(ROUND((quantidade/100)*100,2), '%') AS percentual
FROM produtos;



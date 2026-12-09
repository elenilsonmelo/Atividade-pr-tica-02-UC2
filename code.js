const { PGlite } = require('@electric-sql/pglite'); // Importa o banco
const db = new PGlite('./dados'); // Abre ou cria o banco local
const acao = process.argv[2]; // Lê a ação digitada no terminal
async function executar() { // Inicia a função principal
try { // Protege as operações do banco
await db.waitReady; // Aguarda o banco ficar pronto
if (acao === 'criar') { // Verifica a ação solicitada
await db.exec(` -- Executa a estrutura SQL
CREATE TABLE IF NOT EXISTS clientes ( -- Cria clientes
id_cliente INTEGER PRIMARY KEY, -- Código único
nome VARCHAR(100) NOT NULL, -- Nome obrigatório
email VARCHAR(150) NOT NULL UNIQUE -- E-mail único
); -- Encerra a primeira tabela
CREATE TABLE IF NOT EXISTS pedidos ( -- Cria pedidos
id_pedido INTEGER PRIMARY KEY, -- Código único
id_cliente INTEGER NOT NULL REFERENCES clientes(id_cliente), -- FK
data_pedido DATE NOT NULL, -- Data obrigatória
valor NUMERIC(10,2) NOT NULL CHECK (valor > 0) -- Valor válido
); -- Encerra a segunda tabela
`); // Aguarda a criação
console.log('Tabelas prontas!'); // Confirma a operação
} // Encerra a ação criar

if (acao === 'cadastrar') { // Escolhe a ação de cadastro
await db.exec(` -- Envia os comandos SQL
INSERT INTO clientes VALUES -- Cadastra clientes
(1, 'Ana', 'ana@exemplo.com'), -- Cliente 1
(2, 'Bruno', 'bruno@exemplo.com'), -- Cliente 2
(3, 'Clara', 'clara@exemplo.com') -- Cliente 3
ON CONFLICT (id_cliente) DO NOTHING; -- Evita duplicar ID
INSERT INTO pedidos VALUES -- Cadastra pedidos
(101, 1, '2026-12-01', 100.00), -- Pedido de Ana
(102, 1, '2026-12-02', 150.00), -- Pedido de Ana
(103, 2, '2026-12-03', 200.00), -- Pedido de Bruno
(104, 2, '2026-12-04', 50.00) -- Pedido de Bruno
ON CONFLICT (id_pedido) DO NOTHING; -- Evita duplicar ID
`); // Aguarda o cadastro
console.log('Cadastro concluído!'); // Confirma
} // Encerra a ação cadastrar

if (acao === 'listar') { // Escolhe a consulta
const r = await db.query( // Consulta os pedidos
'SELECT * FROM pedidos ORDER BY id_pedido' // SQL
); // Aguarda os registros
console.table(r.rows); // Exibe as linhas retornadas
} // Encerra a ação listar

if (acao === 'relacionar') { // Escolhe a consulta integrada
const r = await db.query(` -- Envia a consulta SQL
SELECT c.nome, p.id_pedido, p.valor -- Colunas desejadas
FROM clientes c -- Apelido da tabela clientes
JOIN pedidos p ON c.id_cliente = p.id_cliente -- Relaciona
ORDER BY p.id_pedido; -- Ordena pelo código do pedido
`); // Aguarda os registros
console.table(r.rows); // Exibe o resultado
} // Encerra a ação relacionar

if (acao === 'filtrar') { // Escolhe a consulta filtrada
const r = await db.query(` -- Envia SQL
SELECT id_pedido, valor FROM pedidos -- Escolhe colunas
WHERE valor > 100 -- Filtra pedidos acima de 100
ORDER BY valor DESC; -- Ordena do maior ao menor
`); // Aguarda a consulta
console.table(r.rows); // Mostra o resultado
} // Encerra a ação filtrar

if (acao === 'atualizar') { // Escolhe a atualização
await db.query( // Envia a alteração
'UPDATE pedidos SET valor = $1 WHERE id_pedido = $2', // SQL
[70, 101] // Valor novo e código do pedido
); // Aguarda a alteração
console.log('Atualização executada!'); // Confirma
} // Encerra a ação atualizar

if (acao === 'excluir') { // Escolhe a exclusão
await db.query( // Envia a exclusão
'DELETE FROM pedidos WHERE id_pedido = $1', // SQL
[104] // Código do pedido cancelado
); // Aguarda a exclusão

console.log('Exclusão executada!'); // Confirma
} // Encerra a ação excluir

if (acao === 'resumo') { // Escolhe os indicadores
const r = await db.query(` -- Envia a consulta
SELECT COUNT(*) AS total_pedidos, -- Conta pedidos
SUM(valor) AS total, -- Soma valores
ROUND(AVG(valor), 2) AS media, -- Calcula média
MIN(valor) AS menor, -- Menor valor
MAX(valor) AS maior -- Maior valor
FROM pedidos; -- Tabela consultada
`); // Aguarda os cálculos
console.table(r.rows); // Mostra indicadores
} // Encerra a ação resumo

if (acao === 'agrupar') { // Escolhe o agrupamento
const r = await db.query(` -- Envia SQL
SELECT c.nome, COUNT(p.id_pedido) AS quantidade, -- Conta
COALESCE(SUM(p.valor), 0) AS total -- Soma ou usa zero
FROM clientes c -- Tabela principal
LEFT JOIN pedidos p ON c.id_cliente = p.id_cliente -- Une
GROUP BY c.id_cliente, c.nome -- Agrupa por cliente
ORDER BY c.nome; -- Ordena por nome
`); // Aguarda a consulta
console.table(r.rows); // Exibe os grupos
} // Encerra a ação agrupar

if (acao === 'testar') { // Escolhe os testes
const testes = [ // Lista de comandos inválidos
"INSERT INTO pedidos VALUES (901, 1, CURRENT_DATE, -10)", // CHECK
"INSERT INTO pedidos VALUES (902, 999, CURRENT_DATE, 10)", // FK
"INSERT INTO clientes VALUES (99, 'Teste', 'ana@exemplo.com')" // UNIQUE
]; // Encerra a lista de testes
for (const sql of testes) { // Percorre os testes
try { // Tenta executar o comando
await db.exec(sql); // Envia SQL inválido
console.log('Falha: registro aceito'); // Alerta
} catch (erro) { // Captura a rejeição
console.log('Rejeitado:', erro.code); // Mostra código
} // Encerra o tratamento
} // Encerra o laço
} // Encerra a ação testar

// INSIRA OS NOVOS BLOCOS AQUI
} finally { // Executa mesmo se houver erro
await db.close(); // Fecha o banco e libera os recursos
} // Encerra finally
} // Encerra a função
executar().catch(console.error); // Executa e mostra erros
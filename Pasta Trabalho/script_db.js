const DATABASE_URL ="postgresql://neondb_owner:npg_ELlzKWJy7Nm2@ep-red-salad-acw636q5-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

//Print/Escreva no JavaScript
console.log("Minha string de conexão é: ", DATABASE_URL);

const host = new URL(DATABASE_URL).host;
const neonHttpEndPoint = `https://${host}/sql`;

async function executarQueryNeon(querySQL, parametros = []) {
    try {
        const resposta = await fetch(neonHttpEndPoint, {
           method: 'POST', 
           headers: {
            'Neon-Connection-String': DATABASE_URL,
            'Content-Type': 'application/json'
           },
           body: JSON.stringify({
            query:querySQL, 
            params: parametros 
           })
        });

        if(!resposta.ok) {
            // Resposta do Servidor do Neon
            const erroTexto = await resposta.text();
            throw new Error(`Erro HTTP ${resposta.turma}: ${erroTexto}`)
        }

        const dados = await resposta.json();
        return dados.rows; 

    } catch (erro) {
        console.error("Falha ao comunicar com o banco de dados", erro);
        return null;
    }
}


export async function insertPresenca(nome_aluno, turma) {
    console.log("Cadastrando usuário no banco: ", {nome_aluno, turma} );
    const query = 'INSERT INTO presencas (nome, turma) VALUES ($1, $2) RETURNING *';

    //Dados que serão inseridos
    const params = [nome_aluno, turma];

    // Linhas que o RETURNING irá retornar
    const linhas = await executarQueryNeon(query, params);
    return linhas !== null;
}

// R - Read / Leitura
export async function consultarDiretoComFetch() {
    console.log("Buscando todos os usuários...");
    const query = 'SELECT * FROM presencas ORDER BY data_registro DESC';

    const linhas = await executarQueryNeon(query);
    return linhas || [];
}

// U - Update / Atualizar
export async function sqlAtualizarPresenca(id, nome_aluno, turma) {
    console.log("Atualizando usuário no banco. ID: ", id);
    const query = 'UPDATE presencas SET nome = $1, turma = $2 WHERE id = $3 RETURNING *';

    const params = [nome_aluno, turma, id];

    const linhas = await executarQueryNeon(query, params);
    return linhas !==null;
}

// D - Delete / Deletar
export async function sqlDeletarPresenca(id) {
    console.log("Deletando usuário no banco. ID: ", id);

    const query = 'DELETE FROM presencas WHERE id = $1 RETURNING *';

    const params = [id];

    const linhas = await executarQueryNeon(query, params);

    return linhas !==null; 
}
// Importar todas as funções que foram exportadas do script_db.js
import {
    consultarDiretoComFetch,
    insertPresenca,
    sqlAtualizarPresenca,
    sqlDeletarPresenca
} from './script_db.js';


const formPresenca = document .getElementById('form-presenca');
const tabelaUsuarios = document.getElementById('tabela-corpo');
const btnCancelar = document.getElementById('btn-cancelar');
const formTitulo = document.getElementById('form-titulo');
const btnSalvarPresenca = document.getElementById('btn-salvar-text');


function limparFormulario() {
    formPresenca.reset();
    document.getElementById('presenca-id').value = '';

    formTitulo.textContent = "Registrar Presença"; // Resetar título
    btnSalvarPresenca.textContent = "Registrar Presença"; // Resetar btn Salvar
    btnCancelar.classList.add('hidden'); // Resetar visibilidade
}

function mostrarToast(mensagem, tipo = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');

    const cores = {success: 'bg-green-600', 
          error: 'bg-rose-600', 
          info: 'bg-blue-600'
        };
    const icones = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-triangle',
            info: 'fa-info.circle'
        }

        // Estamos adicionando classes na nova div que foi criada
        toast.className = `toast-enter ${cores[tipo]} toast-message`;
        
        // Estamos criando um Icone e um Span dentro da div para exibir uma mensagem que pode ser [Sucesso, Erro, Informação]
        toast.innerHTML = `
          <i class="fas ${icones[tipo]} text-lg"></i>
          <span>${mensagem}</span>
        `;

        container.appendChild(toast);

        // Fazer o toast sumir depois de 3 segundos
        setTimeout (() => {
            toast.style.opacity + '0';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000 );
}



async function criarTabelaPresencass() {
    const dados = await consultarDiretoComFetch();

    tabelaUsuarios.innerHTML = '';

//Chegar se a
    if (!dados || dados.length === 0) {
        tabelaUsuarios.innerHTML = `
        <tr>
            <td colspan="4" class="empty-state">
                Nehum usuário encontrado
        </td>
    <tr>`;
    return;
    }

    dados.forEach(aluno => {
        const linha = document.createElement('tr');



        // Criando uma linha na tabela com dados do usuario
        linha.innerHTML = `
         <td class="cell-id">#${aluno.id}</td>
         <td>
           <p class="cell-name">${aluno.nome}</p>
           <p class="cell-date">${new Date(aluno.data_registro).toLocaleString('pt-BR',  {timeZone: "America/Sao_Paulo"})}</p>
        </td>
        <td><span class="badge badge-active">${aluno.turma}</span></td>
        <td>
          <div class="action-container">
              <button onClick="prepararEdicao(${aluno.id}, '${aluno.nome}', '${aluno.turma}')"
              class="btn-action btn-edit" title="Editar">
                <i class="fas fa-pen"></i>
              </button>
              <button onclick="deletarPresenca(${aluno.id})"
              class="btn-action btn-delete" title="Excluir">
                <i class="fas fa-trash"></i>
              </button>
            </div>
        </td>
        `;
        tabelaUsuarios.appendChild(linha);
    });
}

window.criarTabelaPresencass = criarTabelaPresencass;

window.prepararEdicao = function(id,nome,turma) {
    document.getElementById('presenca-id').value = id;
    document.getElementById('user-nome').value = nome;
    document.getElementById('user-turma').value = turma;

    formTitulo.textContent = "Editar Presença";
    btnSalvarPresenca.textContent = "Salvar Correção";
    btnCancelar.classList.remove('hidden');
}

async function lidarComEnvioDoFormulario(event) {
    event.preventDefault();

    const id = document.getElementById('presenca-id').value
    const nome = document.getElementById('user-nome').value
    const turma = document.getElementById('user-turma').value

    let sucesso = false;

    if (id) {
        console.log("Atualizando presença: ", {id, nome, turma});
        sucesso = await sqlAtualizarPresenca(id, nome, turma);
        
        if (sucesso) {
            mostrarToast("Presença atualizada com sucesso!", "success");
        } 
    } else {
        console.log("Colocando presença: ",{nome,turma});
        sucesso = await insertPresenca(nome,turma);
        if (sucesso) {
            mostrarToast("Presença marcada com sucesso", "success");
        }
    }
    if (!sucesso) {
        mostrarToast("Ocorreu um erro na operação.", "error");
        return;
    }

    limparFormulario();
    criarTabelaPresencass();
}



window.deletarPresenca = async function(id) {
    if (confirm("tem certeza que deseja excluir esta presença?")) {
        const sucesso = await sqlDeletarPresenca(id);

        if (sucesso) {
            mostrarToast("Usuário excluído com sucesso", "sucess");
            criarTabelaPresencass();
        } else {
            mostrarToast("Erro ao excluir usuário.", "error");
        }
    }
}

// Liga a função de enviar formulário com o evento Submit
formPresenca.addEventListener('submit', lidarComEnvioDoFormulario);

// Liga a limpeza do formulário ao botão de cancelar
btnCancelar.addEventListener('click', limparFormulario);

criarTabelaPresencass();



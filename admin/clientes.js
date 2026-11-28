
// CONEXÃO COM SUPABASE

const SUPABASE_URL =
    "https://irkrtzvdlcyujubivdew.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_5_P6RDxknLXEvIe4pRciEg_umSAlBe6";

const banco = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ELEMENTOS DA PÁGINA

const formulario = document.getElementById("form-cliente");
const mensagem = document.getElementById("mensagem");
const salvar = document.getElementById("salvar");
const pesquisa = document.getElementById("pesquisa");

let clientes = [];
let usuario = null;
let clienteEditando = null;
let ocupado = false;

const campos = [
    "nome",
    "empresa",
    "email",
    "telefone",
    "cidade",
    "endereco",
    "status",
    "observacoes"
];

// BOTÃO CANCELAR EDIÇÃO

const cancelar = document.createElement("button");

cancelar.type = "button";
cancelar.textContent = "Cancelar edição";
cancelar.className = "btn-editar";
cancelar.hidden = true;

salvar.after(cancelar);

cancelar.addEventListener("click", () => {
    if (ocupado) return;
    limparFormulario();
    mostrarMensagem("");
});

// VERIFICAR AUTENTICAÇÃO

async function iniciar() {

    const { data, error } = await banco.auth.getUser();

    if (error || !data?.user) {
        window.location.replace("index.html");
        return;
    }

    usuario = data.user;

    document.getElementById("carregando").hidden = true;
    document.getElementById("sistema").hidden = false;

    await carregarClientes();
}

// MENSAGENS

function mostrarMensagem(texto, erro = false) {

    mensagem.textContent = texto;
    mensagem.className = erro ? "erro" : "sucesso";

}

// CADASTRAR E ATUALIZAR CLIENTES

formulario.addEventListener("submit", async event => {

    event.preventDefault();

    if (!usuario || ocupado) return;

    const cliente = {};

    campos.forEach(campo => {
        cliente[campo] =
            document.getElementById(campo).value.trim();
    });

    if (!cliente.nome) {
        mostrarMensagem("Informe o nome do cliente.", true);
        return;
    }

    ocupado = true;
    salvar.disabled = true;
    cancelar.disabled = true;
    salvar.textContent = "Salvando...";

    const editando = clienteEditando !== null;

    try {

        let resultado;

        if (editando) {

            resultado = await banco
                .from("clientes")
                .update(cliente)
                .eq("id", clienteEditando)
                .eq("usuario_id", usuario.id)
                .select("id")
                .single();

        } else {

            resultado = await banco
                .from("clientes")
                .insert({
                    ...cliente,
                    usuario_id: usuario.id
                })
                .select("id")
                .single();

        }

        if (resultado.error) throw resultado.error;

        limparFormulario();

        mostrarMensagem(
            editando
                ? "Cliente atualizado com sucesso!"
                : "Cliente cadastrado com sucesso!"
        );

        await carregarClientes();

    } catch (error) {

        mostrarMensagem("Erro: " + error.message, true);

    } finally {

        ocupado = false;
        salvar.disabled = false;
        cancelar.disabled = false;

        salvar.textContent = clienteEditando
            ? "Atualizar cliente"
            : "Salvar cliente";

    }

});

// CONSULTAR CLIENTES

async function carregarClientes() {

    const { data, error } = await banco
        .from("clientes")
        .select("*")
        .eq("usuario_id", usuario.id)
        .order("criado_em", { ascending: false });

    if (error) {
        mostrarMensagem(error.message, true);
        return;
    }

    clientes = data;

    atualizarIndicadores();
    pesquisarClientes();

}

// INDICADORES

function atualizarIndicadores() {

    document.getElementById("total-clientes").textContent =
        clientes.length;

    document.getElementById("total-ativos").textContent =
        clientes.filter(c => c.status === "Ativo").length;

    document.getElementById("total-prospectos").textContent =
        clientes.filter(c => c.status === "Prospecto").length;

}

// EXIBIR CLIENTES

function exibirClientes(lista) {

    const tabela = document.getElementById("lista-clientes");

    tabela.replaceChildren();

    if (!lista.length) {

        const linha = tabela.insertRow();
        const celula = linha.insertCell();

        celula.colSpan = 5;
        celula.textContent = "Nenhum cliente encontrado.";

        return;

    }

    lista.forEach(cliente => {

        const linha = tabela.insertRow();

        linha.insertCell().textContent = cliente.nome;
        linha.insertCell().textContent = cliente.empresa || "--";
        linha.insertCell().textContent = cliente.telefone || "--";

        const status = document.createElement("span");

        status.className = "status status-" +
            (cliente.status || "").toLowerCase();

        status.textContent = cliente.status || "--";

        linha.insertCell().appendChild(status);

        const acoes = linha.insertCell();

        // BOTÃO EDITAR

        const editar = document.createElement("button");

        editar.textContent = "Editar";
        editar.className = "btn-editar";

        editar.addEventListener("click", () => {
            editarCliente(cliente.id);
        });

        // BOTÃO EXCLUIR

        const excluir = document.createElement("button");

        excluir.textContent = "Excluir";
        excluir.className = "btn-excluir";

        excluir.addEventListener("click", () => {
            excluirCliente(cliente.id);
        });

        acoes.append(editar, excluir);

    });

}

// EDITAR CLIENTE

function editarCliente(id) {

    if (ocupado) return;

    const cliente = clientes.find(c => c.id === id);

    if (!cliente) return;

    clienteEditando = id;

    campos.forEach(campo => {

        document.getElementById(campo).value =
            cliente[campo] ?? "";

    });

    salvar.textContent = "Atualizar cliente";
    cancelar.hidden = false;

    mostrarMensagem("Editando: " + cliente.nome);

    formulario.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

// EXCLUIR CLIENTE

async function excluirCliente(id) {

    if (ocupado || !usuario) return;

    const cliente = clientes.find(c => c.id === id);

    if (!cliente) return;

    const confirmar = window.confirm(
        "Deseja realmente excluir " + cliente.nome + "?"
    );

    if (!confirmar) return;

    ocupado = true;
    salvar.disabled = true;

    try {

        const { error } = await banco
            .from("clientes")
            .delete()
            .eq("id", id)
            .eq("usuario_id", usuario.id)
            .select("id")
            .single();

        if (error) throw error;

        if (clienteEditando === id) {
            limparFormulario();
        }

        mostrarMensagem("Cliente excluído com sucesso!");

        await carregarClientes();

    } catch (error) {

        mostrarMensagem(
            error.code === "23503"
                ? "Este cliente possui registros vinculados e não pode ser excluído."
                : "Erro ao excluir: " + error.message,
            true
        );

    } finally {

        ocupado = false;
        salvar.disabled = false;

    }

}

// LIMPAR FORMULÁRIO

function limparFormulario() {

    formulario.reset();
    clienteEditando = null;
    salvar.textContent = "Salvar cliente";
    cancelar.hidden = true;

}

// PESQUISAR CLIENTES

function pesquisarClientes() {

    const termo = pesquisa.value.toLowerCase().trim();

    const filtrados = clientes.filter(cliente =>

        (cliente.nome || "").toLowerCase().includes(termo) ||
        (cliente.empresa || "").toLowerCase().includes(termo) ||
        (cliente.telefone || "").includes(termo)

    );

    exibirClientes(filtrados);

}

pesquisa.addEventListener("input", pesquisarClientes);

// INICIAR SISTEMA

iniciar();

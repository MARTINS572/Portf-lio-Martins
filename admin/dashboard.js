
// CONFIGURAÇÃO DO SUPABASE

const SUPABASE_URL =
    "https://irkrtzvdlcyujubivdew.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_5_P6RDxknLXEvIe4pRciEg_umSAlBe6";

const banco = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// VERIFICAR AUTENTICAÇÃO

async function iniciarSistema() {

    const { data, error } = await banco.auth.getUser();

    if (error || !data.user) {
        window.location.replace("index.html");
        return;
    }

    document.getElementById("usuario").textContent =
        data.user.email;

    document.getElementById("carregando").hidden = true;
    document.getElementById("sistema").hidden = false;

    await carregarDashboard();
}

// CARREGAR INDICADORES

async function carregarDashboard() {

    const [clientes, projetos, orcamentos] =
        await Promise.all([

            banco.from("clientes")
                .select("id", { count: "exact", head: true }),

            banco.from("projetos")
                .select("id", { count: "exact", head: true })
                .in("status", ["Pendente", "Em desenvolvimento"]),

            banco.from("orcamentos")
                .select("id", { count: "exact", head: true })
                .eq("status", "Pendente")

        ]);

    atualizarIndicador("total-clientes", clientes);
    atualizarIndicador("total-projetos", projetos);
    atualizarIndicador("total-orcamentos", orcamentos);

    document.getElementById("total-receita").textContent =
        "--";

    document.getElementById("grafico").textContent =
        "Módulo financeiro ainda não configurado.";

    await carregarProjetos();
}

function atualizarIndicador(id, resultado) {

    document.getElementById(id).textContent =
        resultado.error ? "Erro" : resultado.count ?? "--";

    if (resultado.error) {
        console.error(resultado.error.message);
    }
}

// CARREGAR PROJETOS RECENTES

async function carregarProjetos() {

    const { data, error } = await banco
        .from("projetos")
        .select("nome, valor, status, data_entrega, clientes(nome)")
        .order("criado_em", { ascending: false })
        .limit(5);

    const tabela = document.getElementById("lista-projetos");

    tabela.replaceChildren();

    if (error || !data.length) {

        const linha = tabela.insertRow();
        const celula = linha.insertCell();

        celula.colSpan = 5;
        celula.textContent = error
            ? "Erro ao carregar projetos."
            : "Nenhum projeto cadastrado.";

        if (error) console.error(error.message);

        return;
    }

    data.forEach(projeto => {

        const linha = tabela.insertRow();

        const valor = Number(projeto.valor || 0)
            .toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            });

        const campos = [
            projeto.nome,
            projeto.clientes?.nome || "Não informado",
            valor,
            projeto.status,
            projeto.data_entrega
                ? projeto.data_entrega.split("-").reverse().join("/")
                : "Sem prazo"
        ];

        campos.forEach(campo => {
            linha.insertCell().textContent = campo ?? "--";
        });
    });
}

// MENU ADMINISTRATIVO 


// MENU ADMINISTRATIVO

document.querySelectorAll(".menu-item").forEach(botao => {

    botao.addEventListener("click", () => {

        const pagina = botao.dataset.pagina;

        if (pagina === "dashboard") {
            return;
        }

        if (pagina === "clientes") {
            window.location.href = "./clientes.html";
            return;
        }

        alert("Este módulo ainda está em desenvolvimento.");

    });

});

// SAIR DO SISTEMA

document.getElementById("logout")
    .addEventListener("click", async () => {

        const { error } = await banco.auth.signOut();

        if (error) {
            alert("Não foi possível sair da conta.");
            return;
        }

        window.location.replace("index.html");
    });

iniciarSistema();

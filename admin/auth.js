
// Configuração do Supabase
const SUPABASE_URL =
    "https://irkrtzvdlcyujubivdew.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_5_P6RDxknLXEvIe4pRciEg_umSAlBe6";

// Conexão com o banco de dados
const banco = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// Elementos do HTML
const formulario = document.getElementById("login-form");
const mensagem = document.getElementById("mensagem");
const sair = document.getElementById("sair");
const botao = formulario.querySelector("button");

// Atualizar a interface
function atualizarTela(sessao) {function atualizarTela(sessao) {

    if (sessao) {
        window.location.replace("dashboard.html");
        return;
    }

    formulario.hidden = false;
    sair.hidden = true;
    mensagem.textContent = "";
}

    formulario.hidden = Boolean(sessao);
    sair.hidden = !sessao;

    mensagem.textContent = sessao
        ? "Login realizado com sucesso!"
        : "";

    mensagem.style.color = "#22c55e";
}

// Realizar login
formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("senha").value;

    botao.disabled = true;
    botao.textContent = "Autenticando...";

    try {
        const { data, error } =
            await banco.auth.signInWithPassword({
                email,
                password
            });

        if (error) throw error;

        formulario.reset();
        window.location.replace("./dashboard.html");

    } catch (error) {
        mensagem.style.color = "#ef4444";
        mensagem.textContent =
            "Não foi possível entrar. Verifique suas credenciais.";

    } finally {
        botao.disabled = false;
        botao.textContent = "Acessar sistema";
    }
});

// Encerrar sessão
sair.addEventListener("click", async () => {
    const { error } = await banco.auth.signOut();

    if (error) {
        mensagem.textContent = "Não foi possível sair.";
        return;
    }

    atualizarTela(null);
});

// Verificar se existe uma sessão ativa
banco.auth.getSession().then(({ data, error }) => {
    if (!error && data.session) {
        window.location.replace("./dashboard.html");
    }
});

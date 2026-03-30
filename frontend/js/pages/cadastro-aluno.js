import { api } from "../api.js";
import { setButtonLoading, setStatus, populateSelect, attachBackNavigation } from "../ui.js";
import { redirectTo } from "../session.js";

const form = document.querySelector("#cadastro-aluno-form");
const generoSelect = document.querySelector("#aluno-genero");
const objetivoSelect = document.querySelector("#aluno-objetivo");
const statusElement = document.querySelector("#cadastro-aluno-status");
const submitButton = document.querySelector("#cadastro-aluno-submit");

async function carregarOpcoes() {
    try {
        const [generos, objetivos] = await Promise.all([
            api.get("/generos"),
            api.get("/objetivos")
        ]);

        populateSelect(generoSelect, generos, { placeholder: "Escolha um genero" });
        populateSelect(objetivoSelect, objetivos, { placeholder: "Escolha um objetivo" });
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel carregar os dados do formulario.", "error");
    }
}

async function handleSubmit(event) {
    event.preventDefault();

    const payload = {
        nome: document.querySelector("#aluno-nome")?.value.trim(),
        email: document.querySelector("#aluno-email")?.value.trim(),
        senha: document.querySelector("#aluno-senha")?.value,
        genero_id: Number(document.querySelector("#aluno-genero")?.value),
        objetivo_id: Number(document.querySelector("#aluno-objetivo")?.value),
        problema_saude: document.querySelector("#aluno-problema-saude")?.value.trim() || null
    };

    const repetirSenha = document.querySelector("#aluno-senha-confirmacao")?.value;

    if (!payload.nome || !payload.email || !payload.senha || !payload.genero_id || !payload.objetivo_id) {
        setStatus(statusElement, "Preencha todos os campos obrigatorios.", "error");
        return;
    }

    if (payload.senha !== repetirSenha) {
        setStatus(statusElement, "As senhas nao conferem.", "error");
        return;
    }

    setButtonLoading(submitButton, true, "Cadastrando...");
    setStatus(statusElement, "Criando cadastro...", "loading");

    try {
        await api.post("/alunos", payload);
        setStatus(statusElement, "Cadastro realizado com sucesso. Voce ja pode entrar.", "success");
        form.reset();
        await carregarOpcoes();
        window.setTimeout(() => redirectTo("/"), 1200);
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel cadastrar o aluno.", "error");
    } finally {
        setButtonLoading(submitButton, false);
    }
}

attachBackNavigation();
carregarOpcoes();

if (form) {
    form.addEventListener("submit", handleSubmit);
}

import { api } from "../api.js";
import { setButtonLoading, setStatus, populateSelect, attachBackNavigation } from "../ui.js";
import { redirectTo } from "../session.js";

const form = document.querySelector("#cadastro-personal-form");
const generoSelect = document.querySelector("#personal-genero");
const statusElement = document.querySelector("#cadastro-personal-status");
const submitButton = document.querySelector("#cadastro-personal-submit");

async function carregarOpcoes() {
    try {
        const generos = await api.get("/generos");
        populateSelect(generoSelect, generos, { placeholder: "Escolha um genero" });
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel carregar os generos.", "error");
    }
}

async function handleSubmit(event) {
    event.preventDefault();

    const payload = {
        cref: document.querySelector("#personal-cref")?.value.trim(),
        nome: document.querySelector("#personal-nome")?.value.trim(),
        email: document.querySelector("#personal-email")?.value.trim(),
        senha: document.querySelector("#personal-senha")?.value,
        genero_id: Number(document.querySelector("#personal-genero")?.value)
    };

    const repetirSenha = document.querySelector("#personal-senha-confirmacao")?.value;

    if (!payload.cref || !payload.nome || !payload.email || !payload.senha || !payload.genero_id) {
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
        await api.post("/personais", payload);
        setStatus(statusElement, "Cadastro realizado com sucesso. Voce ja pode entrar.", "success");
        form.reset();
        await carregarOpcoes();
        window.setTimeout(() => redirectTo("/"), 1200);
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel cadastrar o personal.", "error");
    } finally {
        setButtonLoading(submitButton, false);
    }
}

attachBackNavigation();
carregarOpcoes();

if (form) {
    form.addEventListener("submit", handleSubmit);
}

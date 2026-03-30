import { api } from "../api.js";
import { getSession, redirectTo } from "../session.js";
import { attachBackNavigation, populateSelect, setButtonLoading, setStatus } from "../ui.js";

const form = document.querySelector("#editar-personal-form");
const statusElement = document.querySelector("#editar-personal-status");
const submitButton = document.querySelector("#editar-personal-submit");

async function carregarFormulario() {
    const session = getSession();

    if (!session || session.role !== "personal") {
        redirectTo("/");
        return;
    }

    try {
        const [personal, generos] = await Promise.all([
            api.get(`/personais/${session.user.id}`),
            api.get("/generos")
        ]);

        document.querySelector("#editar-personal-nome").value = personal.nome || "";
        document.querySelector("#editar-personal-cref").value = personal.cref || "";

        populateSelect(document.querySelector("#editar-personal-genero"), generos, {
            placeholder: "Escolha um genero",
            selectedValue: personal.genero_id
        });
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel carregar os dados do personal.", "error");
    }
}

async function handleSubmit(event) {
    event.preventDefault();

    const session = getSession();
    if (!session || session.role !== "personal") {
        redirectTo("/");
        return;
    }

    const payload = {
        nome: document.querySelector("#editar-personal-nome")?.value.trim(),
        cref: document.querySelector("#editar-personal-cref")?.value.trim(),
        genero_id: Number(document.querySelector("#editar-personal-genero")?.value)
    };

    const senha = document.querySelector("#editar-personal-senha")?.value;
    if (senha) {
        payload.senha = senha;
    }

    if (!payload.nome || !payload.cref || !payload.genero_id) {
        setStatus(statusElement, "Preencha os campos obrigatorios.", "error");
        return;
    }

    setButtonLoading(submitButton, true, "Salvando...");
    setStatus(statusElement, "Atualizando cadastro...", "loading");

    try {
        await api.patch(`/personais/${session.user.id}`, payload);
        setStatus(statusElement, "Perfil atualizado com sucesso.", "success");
        window.setTimeout(() => redirectTo("/pages/personal/PerfildoPersonal.html"), 1200);
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel atualizar o perfil.", "error");
    } finally {
        setButtonLoading(submitButton, false);
    }
}

attachBackNavigation();
carregarFormulario();

if (form) {
    form.addEventListener("submit", handleSubmit);
}

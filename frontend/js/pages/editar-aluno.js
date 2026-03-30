import { api } from "../api.js";
import { getSession, redirectTo } from "../session.js";
import { attachBackNavigation, populateSelect, setButtonLoading, setStatus } from "../ui.js";

const form = document.querySelector("#editar-aluno-form");
const statusElement = document.querySelector("#editar-aluno-status");
const submitButton = document.querySelector("#editar-aluno-submit");

async function carregarFormulario() {
    const session = getSession();

    if (!session || session.role !== "aluno") {
        redirectTo("/");
        return;
    }

    try {
        const [aluno, generos, objetivos] = await Promise.all([
            api.get(`/alunos/${session.user.id}`),
            api.get("/generos"),
            api.get("/objetivos")
        ]);

        document.querySelector("#editar-aluno-nome").value = aluno.nome || "";
        document.querySelector("#editar-aluno-saude").value = aluno.problema_saude || "";

        populateSelect(document.querySelector("#editar-aluno-genero"), generos, {
            placeholder: "Escolha um genero",
            selectedValue: aluno.genero_id
        });

        populateSelect(document.querySelector("#editar-aluno-objetivo"), objetivos, {
            placeholder: "Escolha um objetivo",
            selectedValue: aluno.objetivo_id
        });
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel carregar os dados do aluno.", "error");
    }
}

async function handleSubmit(event) {
    event.preventDefault();

    const session = getSession();
    if (!session || session.role !== "aluno") {
        redirectTo("/");
        return;
    }

    const payload = {
        nome: document.querySelector("#editar-aluno-nome")?.value.trim(),
        problema_saude: document.querySelector("#editar-aluno-saude")?.value.trim(),
        genero_id: Number(document.querySelector("#editar-aluno-genero")?.value),
        objetivo_id: Number(document.querySelector("#editar-aluno-objetivo")?.value)
    };

    const senha = document.querySelector("#editar-aluno-senha")?.value;
    if (senha) {
        payload.senha = senha;
    }

    if (!payload.nome || !payload.genero_id || !payload.objetivo_id) {
        setStatus(statusElement, "Preencha os campos obrigatorios.", "error");
        return;
    }

    setButtonLoading(submitButton, true, "Salvando...");
    setStatus(statusElement, "Atualizando cadastro...", "loading");

    try {
        await api.patch(`/alunos/${session.user.id}`, payload);
        setStatus(statusElement, "Perfil atualizado com sucesso.", "success");
        window.setTimeout(() => redirectTo("/pages/aluno/PerfildoAluno.html"), 1200);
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

import { api } from "../api.js";
import { clearSession, getSession, redirectTo } from "../session.js";
import { createLookup, setStatus, valueOrFallback, attachRouteTargets } from "../ui.js";

const statusElement = document.querySelector("#perfil-aluno-status");
const logoutButton = document.querySelector("#perfil-aluno-logout");

function preencherTexto(id, value) {
    const element = document.querySelector(id);
    if (element) {
        element.textContent = valueOrFallback(value);
    }
}

async function carregarPerfil() {
    const session = getSession();

    if (!session || session.role !== "aluno" || !session.user?.id) {
        redirectTo("/");
        return;
    }

    setStatus(statusElement, "Carregando perfil...", "loading");

    try {
        const [aluno, generos, objetivos] = await Promise.all([
            api.get(`/alunos/${session.user.id}`),
            api.get("/generos"),
            api.get("/objetivos")
        ]);

        const generosPorId = createLookup(generos);
        const objetivosPorId = createLookup(objetivos);

        preencherTexto("#perfil-aluno-nome", aluno.nome);
        preencherTexto("#perfil-aluno-email", aluno.email);
        preencherTexto("#perfil-aluno-altura", aluno.altura);
        preencherTexto("#perfil-aluno-massa", aluno.massa);
        preencherTexto("#perfil-aluno-saude", aluno.problema_saude);
        preencherTexto("#perfil-aluno-genero", generosPorId[aluno.genero_id]);
        preencherTexto("#perfil-aluno-objetivo", objetivosPorId[aluno.objetivo_id]);

        setStatus(statusElement, "", "info");
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel carregar o perfil.", "error");
    }
}

if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        clearSession();
        redirectTo("/");
    });
}

attachRouteTargets();
carregarPerfil();

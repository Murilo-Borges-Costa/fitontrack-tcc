import { api } from "../api.js";
import { clearSession, getSession, redirectTo } from "../session.js";
import { createLookup, setStatus, valueOrFallback, attachRouteTargets } from "../ui.js";

const statusElement = document.querySelector("#perfil-personal-status");
const logoutButton = document.querySelector("#perfil-personal-logout");

function preencherTexto(id, value) {
    const element = document.querySelector(id);
    if (element) {
        element.textContent = valueOrFallback(value);
    }
}

async function carregarPerfil() {
    const session = getSession();

    if (!session || session.role !== "personal" || !session.user?.id) {
        redirectTo("/");
        return;
    }

    setStatus(statusElement, "Carregando perfil...", "loading");

    try {
        const [personal, generos] = await Promise.all([
            api.get(`/personais/${session.user.id}`),
            api.get("/generos")
        ]);

        const generosPorId = createLookup(generos);

        preencherTexto("#perfil-personal-nome", personal.nome);
        preencherTexto("#perfil-personal-email", personal.email);
        preencherTexto("#perfil-personal-certificados", personal.certificados);
        preencherTexto("#perfil-personal-especialidade", personal.especialidade);
        preencherTexto("#perfil-personal-genero", generosPorId[personal.genero_id]);
        preencherTexto("#perfil-personal-cref", personal.cref);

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

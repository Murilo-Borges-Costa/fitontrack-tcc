import { api } from "../api.js";
import { getSession, redirectTo } from "../session.js";
import { attachBackNavigation, attachRouteTargets, resolveImagePath, setStatus, valueOrFallback } from "../ui.js";

const titleElement = document.querySelector("#treino-detalhe-titulo");
const statusElement = document.querySelector("#treino-detalhe-status");
const gridElement = document.querySelector("#treino-detalhe-grid");
const role = document.body.dataset.role;

function getTreinoId() {
    const url = new URL(window.location.href);
    return url.searchParams.get("treino");
}

function renderExercicios(exercicios) {
    if (!gridElement) return;

    gridElement.innerHTML = exercicios.map((exercicio) => {
        const configuracao = exercicio.treino_exercicios || {};

        return `
            <div class="card">
                <div class="text-center mb-md">
                    <img
                        src="${resolveImagePath(exercicio.imagem, "assets/images/visualizar.png")}"
                        alt="${valueOrFallback(exercicio.nome, "Exercicio")}"
                        height="100"
                        width="100"
                        style="border-radius: var(--radius-md); object-fit: cover;"
                    />
                </div>
                <div class="text-center">
                    <h3 style="margin-bottom: var(--spacing-sm);">${valueOrFallback(exercicio.nome, "Exercicio")}</h3>
                    <p class="text-left">
                        <strong>Series:</strong> ${valueOrFallback(configuracao.series)}<br/>
                        <strong>Repeticoes:</strong> ${valueOrFallback(configuracao.repeticoes)}<br/>
                        <strong>Carga:</strong> ${valueOrFallback(configuracao.carga, "0")}<br/>
                        <strong>Descanso:</strong> ${valueOrFallback(configuracao.descanso)}s
                    </p>
                    <p class="text-secondary">${valueOrFallback(exercicio.descricao, "Sem descricao cadastrada.")}</p>
                </div>
            </div>
        `;
    }).join("");
}

async function carregarTreino() {
    const session = getSession();
    const treinoId = getTreinoId();

    if (!session || session.role !== role) {
        redirectTo("/");
        return;
    }

    if (!treinoId) {
        setStatus(statusElement, "Nenhum treino foi informado.", "error");
        return;
    }

    setStatus(statusElement, "Carregando treino...", "loading");

    try {
        const treino = await api.get(`/treinos/${treinoId}`);

        const pertenceAoUsuario = role === "personal"
            ? String(treino.personal_id) === String(session.user.id)
            : String(treino.aluno_id) === String(session.user.id);

        if (!pertenceAoUsuario) {
            redirectTo(role === "personal" ? "/pages/personal/TreinosdoPersonal.html" : "/pages/aluno/treinos_aluno.html");
            return;
        }

        if (titleElement) {
            titleElement.textContent = valueOrFallback(treino.nome, "Treino");
        }

        renderExercicios(treino.exercicios || []);
        setStatus(statusElement, (treino.exercicios || []).length ? "" : "Nenhum exercicio cadastrado neste treino.", "info");
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel carregar o treino.", "error");
    }
}

attachBackNavigation();
attachRouteTargets();
carregarTreino();

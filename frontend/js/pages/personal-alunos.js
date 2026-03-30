import { api } from "../api.js";
import { getSession, redirectTo, saveSelectedAlunoId } from "../session.js";
import { createLookup, setStatus, valueOrFallback, attachBackNavigation, attachRouteTargets, resolveImagePath } from "../ui.js";

const grid = document.querySelector("#alunos-grid");
const statusElement = document.querySelector("#alunos-status");
const saveButton = document.querySelector("#aluno-escolher-submit");
const pageMode = document.body.dataset.pageMode || "listar";

function renderAlunos(alunos, objetivosPorId) {
    grid.innerHTML = alunos.map((aluno) => `
        <button class="card aluno-card" type="button" data-aluno-id="${aluno.id}">
            <div class="flex-center gap-md" style="flex-direction: column;">
                <img
                    src="${resolveImagePath(aluno.imagem, "assets/images/PerfildoAluno.png")}"
                    alt="Aluno"
                    height="120"
                    width="120"
                    style="border-radius: var(--radius-md); object-fit: cover;"
                />
                <div class="text-center">
                    <h3 class="mb-sm">${valueOrFallback(aluno.nome)}</h3>
                    <p class="mt-0">${valueOrFallback(objetivosPorId[aluno.objetivo_id])}</p>
                </div>
            </div>
        </button>
    `).join("");
}

function setupInteractions() {
    const cards = Array.from(document.querySelectorAll(".aluno-card"));
    let selectedAlunoId = null;

    cards.forEach((card) => {
        card.addEventListener("click", () => {
            const alunoId = card.dataset.alunoId;

            if (pageMode === "escolher") {
                selectedAlunoId = alunoId;
                cards.forEach((item) => item.classList.remove("card-selected"));
                card.classList.add("card-selected");
                saveSelectedAlunoId(alunoId);
                setStatus(statusElement, "Aluno selecionado para o treino.", "success");
                return;
            }

            saveSelectedAlunoId(alunoId);
            redirectTo(`/pages/personal/alunoDoPersonal.html?aluno=${alunoId}`);
        });
    });

    if (saveButton) {
        saveButton.addEventListener("click", () => {
            if (!selectedAlunoId) {
                setStatus(statusElement, "Selecione um aluno antes de continuar.", "error");
                return;
            }

            redirectTo("/pages/personal/criarTreinos.html");
        });
    }
}

async function carregarAlunos() {
    const session = getSession();

    if (!session || session.role !== "personal") {
        redirectTo("/");
        return;
    }

    setStatus(statusElement, "Carregando alunos...", "loading");

    try {
        const [alunos, objetivos] = await Promise.all([
            api.get("/alunos"),
            api.get("/objetivos")
        ]);

        const objetivosPorId = createLookup(objetivos);
        renderAlunos(alunos, objetivosPorId);
        setupInteractions();
        setStatus(statusElement, alunos.length ? "" : "Nenhum aluno cadastrado ainda.", "info");
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel carregar os alunos.", "error");
    }
}

attachBackNavigation();
attachRouteTargets();
carregarAlunos();

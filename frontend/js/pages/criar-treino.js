import { api } from "../api.js";
import { clearSelectedAlunoId, getSelectedAlunoId, getSession, redirectTo } from "../session.js";
import { setButtonLoading, setStatus, populateSelect, attachBackNavigation, attachRouteTargets } from "../ui.js";

const form = document.querySelector("#criar-treino-form");
const statusElement = document.querySelector("#criar-treino-status");
const submitButton = document.querySelector("#criar-treino-submit");
const alunoSelect = document.querySelector("#treino-aluno");
const exerciciosGrid = document.querySelector("#exercicios-grid");

function renderExercicios(exercicios) {
    exerciciosGrid.innerHTML = exercicios.map((exercicio) => `
        <label class="card exercicio-card">
            <div class="flex-between gap-md">
                <div>
                    <h3 class="mb-sm">${exercicio.nome}</h3>
                    <p class="mt-0">${exercicio.descricao || "Sem descricao cadastrada."}</p>
                </div>
                <input type="checkbox" data-exercicio-id="${exercicio.id}" />
            </div>
            <div class="grid grid-2 mt-lg">
                <input class="form-control" type="number" min="1" value="3" data-field="series" data-exercicio-id="${exercicio.id}" placeholder="Series" />
                <input class="form-control" type="number" min="1" value="12" data-field="repeticoes" data-exercicio-id="${exercicio.id}" placeholder="Repeticoes" />
                <input class="form-control" type="number" min="0" step="0.5" value="0" data-field="carga" data-exercicio-id="${exercicio.id}" placeholder="Carga" />
                <input class="form-control" type="number" min="0" value="60" data-field="descanso" data-exercicio-id="${exercicio.id}" placeholder="Descanso" />
            </div>
        </label>
    `).join("");
}

function getExercisePayloads(treinoId) {
    const checkedBoxes = Array.from(document.querySelectorAll("input[type='checkbox'][data-exercicio-id]:checked"));

    return checkedBoxes.map((checkbox) => {
        const exercicioId = checkbox.dataset.exercicioId;
        const series = document.querySelector(`[data-field='series'][data-exercicio-id='${exercicioId}']`)?.value;
        const repeticoes = document.querySelector(`[data-field='repeticoes'][data-exercicio-id='${exercicioId}']`)?.value;
        const carga = document.querySelector(`[data-field='carga'][data-exercicio-id='${exercicioId}']`)?.value;
        const descanso = document.querySelector(`[data-field='descanso'][data-exercicio-id='${exercicioId}']`)?.value;

        return {
            treino_id: treinoId,
            exercicio_id: Number(exercicioId),
            series: Number(series),
            repeticoes: Number(repeticoes),
            carga: Number(carga),
            descanso: Number(descanso)
        };
    });
}

async function carregarDadosIniciais() {
    const session = getSession();

    if (!session || session.role !== "personal") {
        redirectTo("/");
        return;
    }

    try {
        const [alunos, exercicios] = await Promise.all([
            api.get("/alunos"),
            api.get("/exercicios")
        ]);

        populateSelect(alunoSelect, alunos, {
            placeholder: "Escolha um aluno",
            selectedValue: getSelectedAlunoId() || ""
        });

        renderExercicios(exercicios);
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel carregar os dados do treino.", "error");
    }
}

async function handleSubmit(event) {
    event.preventDefault();

    const session = getSession();
    const nome = document.querySelector("#treino-nome")?.value.trim();
    const alunoId = Number(alunoSelect?.value);

    if (!nome || !alunoId) {
        setStatus(statusElement, "Informe o nome do treino e o aluno.", "error");
        return;
    }

    const exerciciosSelecionados = getExercisePayloads(0);

    if (!exerciciosSelecionados.length) {
        setStatus(statusElement, "Selecione pelo menos um exercicio.", "error");
        return;
    }

    setButtonLoading(submitButton, true, "Salvando...");
    setStatus(statusElement, "Criando treino...", "loading");

    try {
        const treino = await api.post("/treinos", {
            nome,
            aluno_id: alunoId,
            personal_id: session.user.id
        });

        const payloads = getExercisePayloads(treino.id);
        await Promise.all(payloads.map((payload) => api.post("/treino-exercicios", payload)));

        setStatus(statusElement, "Treino criado com sucesso.", "success");
        form.reset();
        clearSelectedAlunoId();
        await carregarDadosIniciais();
        window.setTimeout(() => redirectTo("/pages/personal/TreinosdoPersonal.html"), 1200);
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel criar o treino.", "error");
    } finally {
        setButtonLoading(submitButton, false);
    }
}

attachBackNavigation();
attachRouteTargets();
carregarDadosIniciais();

if (form) {
    form.addEventListener("submit", handleSubmit);
}

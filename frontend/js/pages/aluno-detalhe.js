import { api } from "../api.js";
import { getSelectedAlunoId, getSession, redirectTo } from "../session.js";
import { createLookup, setStatus, valueOrFallback, attachBackNavigation, attachRouteTargets, resolveImagePath } from "../ui.js";

const statusElement = document.querySelector("#aluno-detalhe-status");

function getAlunoId() {
    const url = new URL(window.location.href);
    return url.searchParams.get("aluno") || getSelectedAlunoId();
}

function preencherTexto(id, value) {
    const element = document.querySelector(id);
    if (element) {
        element.textContent = valueOrFallback(value);
    }
}

async function carregarAluno() {
    const session = getSession();
    const alunoId = getAlunoId();

    if (!session || session.role !== "personal") {
        redirectTo("/");
        return;
    }

    if (!alunoId) {
        setStatus(statusElement, "Nenhum aluno foi selecionado.", "error");
        return;
    }

    setStatus(statusElement, "Carregando aluno...", "loading");

    try {
        const [aluno, generos, objetivos] = await Promise.all([
            api.get(`/alunos/${alunoId}`),
            api.get("/generos"),
            api.get("/objetivos")
        ]);

        const generosPorId = createLookup(generos);
        const objetivosPorId = createLookup(objetivos);

        preencherTexto("#aluno-detalhe-nome", aluno.nome);
        preencherTexto("#aluno-detalhe-email", aluno.email);
        preencherTexto("#aluno-detalhe-altura", aluno.altura);
        preencherTexto("#aluno-detalhe-massa", aluno.massa);
        preencherTexto("#aluno-detalhe-saude", aluno.problema_saude);
        preencherTexto("#aluno-detalhe-genero", generosPorId[aluno.genero_id]);
        preencherTexto("#aluno-detalhe-objetivo", objetivosPorId[aluno.objetivo_id]);

        const imageElement = document.querySelector("img[alt='Aluno']");
        if (imageElement) {
            imageElement.src = resolveImagePath(aluno.imagem, "assets/images/PerfildoAluno.png");
        }

        setStatus(statusElement, "", "info");
    } catch (error) {
        setStatus(statusElement, error.message || "Nao foi possivel carregar o aluno.", "error");
    }
}

attachBackNavigation();
attachRouteTargets();
carregarAluno();

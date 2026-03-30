import { Treino } from "../models/treinoM.js";
import { Aluno } from "../models/alunoM.js";
import { Personal } from "../models/personalM.js";
import { Exercicio } from "../models/exercicioM.js";

export async function listar(req, res) {
    const treinos = await Treino.findAll({
        order: [["id", "DESC"]]
    });

    res.json(treinos);
}

export async function buscarPorId(req, res) {
    const treino = await Treino.findByPk(req.params.id, {
        include: [
            {
                model: Aluno,
                attributes: ["id", "nome", "email", "imagem"]
            },
            {
                model: Personal,
                attributes: ["id", "nome", "email", "imagem", "cref"]
            },
            {
                model: Exercicio,
                attributes: ["id", "nome", "descricao", "imagem", "grupo_muscular_id"],
                through: {
                    attributes: ["id", "series", "repeticoes", "carga", "descanso"]
                }
            }
        ]
    });

    if (!treino) {
        return res.status(404).json({ erro: "Nao encontrado" });
    }

    res.json(treino);
}

export async function criar(req, res) {
    const treino = await Treino.create(req.body);
    res.status(201).json(treino);
}

export async function deletar(req, res) {
    const linhas = await Treino.destroy({ where: { id: req.params.id } });

    if (!linhas) {
        return res.status(404).json({ erro: "Nao encontrado" });
    }

    res.json();
}

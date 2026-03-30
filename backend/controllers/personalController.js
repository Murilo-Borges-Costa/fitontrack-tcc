import { Personal } from "../models/personalM.js";
import bcrypt from "bcryptjs";

export async function listar(req, res) {
    res.json(await Personal.findAll());
}

export async function buscarPorId(req, res) {
    const dado = await Personal.findByPk(req.params.id);
    if (!dado) return res.status(404).json({ erro: "Nao encontrado" });
    res.json(dado);
}

export async function criar(req, res) {
    const { cref, nome, email, senha, genero_id, imagem } = req.body;

    const existentePorEmail = await Personal.findOne({ where: { email } });
    if (existentePorEmail) {
        return res.status(400).json({ erro: "Email ja cadastrado" });
    }

    const existentePorCref = await Personal.findOne({ where: { cref } });
    if (existentePorCref) {
        return res.status(400).json({ erro: "CREF ja cadastrado" });
    }

    const hash = await bcrypt.hash(senha, 10);

    const personal = await Personal.create({
        cref, nome, email, senha: hash, genero_id, imagem
    });

    res.status(201).json(personal);
}

export async function atualizar(req, res) {
    const dados = req.body;

    if (dados.senha) {
        dados.senha = await bcrypt.hash(dados.senha, 10);
    }

    const [linhas] = await Personal.update(dados, {
        where: { id: req.params.id }
    });

    if (!linhas) return res.status(404).json({ erro: "Nao encontrado" });

    res.json();
}

export async function deletar(req, res) {
    const linhas = await Personal.destroy({ where: { id: req.params.id } });
    if (!linhas) return res.status(404).json({ erro: "Nao encontrado" });
    res.json();
}

export async function login(req, res) {
    const { email, senha } = req.body;

    const user = await Personal.findOne({ where: { email } });
    if (!user) return res.status(401).json({ erro: "Invalido" });

    const ok = await bcrypt.compare(senha, user.senha);
    if (!ok) return res.status(401).json({ erro: "Invalido" });

    res.json({ id: user.id, nome: user.nome, email: user.email });
}

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import { sequelize } from "./config/banco.js";
import "./models/associations.js";

import alunoRoutes from "./routes/aluno.js";
import personalRoutes from "./routes/personal.js";
import exercicioRoutes from "./routes/exercicio.js";
import treinoRoutes from "./routes/treino.js";
import avaliacaoRoutes from "./routes/avaliacao.js";
import treinoExercicioRoutes from "./routes/treinoExercicio.js";
import execucaoRoutes from "./routes/execucao.js";
import objetivoRoutes from "./routes/objetivo.js";
import generoRoutes from "./routes/genero.js";
import grupoMuscularRoutes from "./routes/grupoMuscular.js";

const app = express();
const port = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.join(__dirname, "../frontend");
const frontendPagesDir = path.join(frontendDir, "pages");
const frontendAssetsDir = path.join(frontendDir, "assets");
const frontendJsDir = path.join(frontendDir, "js");

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

app.use("/pages", express.static(frontendPagesDir));
app.use("/assets", express.static(frontendAssetsDir));
app.use("/js", express.static(frontendJsDir));
app.use(express.static(frontendDir));

app.use("/api", alunoRoutes);
app.use("/api", personalRoutes);
app.use("/api", exercicioRoutes);
app.use("/api", treinoRoutes);
app.use("/api", avaliacaoRoutes);
app.use("/api", treinoExercicioRoutes);
app.use("/api", execucaoRoutes);
app.use("/api", objetivoRoutes);
app.use("/api", generoRoutes);
app.use("/api", grupoMuscularRoutes);

app.get("/views/cadastro/inicial.html", (req, res) => {
    res.redirect(301, "/");
});

app.get(/^\/views\/(.+)$/, (req, res) => {
    res.redirect(301, `/pages/${req.params[0]}`);
});

app.get("/", (req, res) => {
    res.sendFile(path.join(frontendDir, "index.html"));
});

sequelize.sync({ alter: true })
    .then(() => {
        console.log("Sincronizacao do banco concluida (alter).");
        app.listen(port, () => {
            console.log(`Servidor rodando na porta ${port}`);
        });
    })
    .catch((err) => {
        console.error("Erro ao sincronizar o banco:", err);
        process.exit(1);
    });

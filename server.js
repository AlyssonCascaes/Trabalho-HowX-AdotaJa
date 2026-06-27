const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const sharp = require("sharp");

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, "data", "db.json");
const UPLOADS_DIR = path.join(__dirname, "public", "uploads");

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(session({
  secret: "adotaja-secret-2026",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 }
}));

app.get("/", (req, res) => {
  if (req.session.usuarioId) {
    return res.redirect("/index.html");
  }

  return res.redirect("/login.html");
});

app.use(express.static(path.join(__dirname, "public")));

function lerDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

function salvarDB(dados) {
  fs.writeFileSync(DB_PATH, JSON.stringify(dados, null, 2), "utf-8");
}

function gerarId(lista) {
  if (!lista || lista.length === 0) return 1;
  return Math.max(...lista.map((i) => i.id)) + 1;
}

function requerLogin(req, res, next) {

  console.log("SESSION:", req.session);

  if (!req.session.usuarioId) {
    console.log("Usuário não autenticado");
    return res.status(401).json({ erro: "Não autenticado" });
  }

  next();
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────

app.post("/api/auth/registro", async (req, res) => {
  const { nome, email, senha } = req.body;
  const emailNormalizado = email.trim().toLowerCase();
  if (!nome || !email || !senha) return res.status(400).json({ erro: "Campos obrigatórios ausentes" });

  const db = lerDB();
  if (!db.usuarios) db.usuarios = [];
  if (db.usuarios.find((u) => u.email === emailNormalizado)) {
    return res.status(409).json({ erro: "E-mail já cadastrado" });
  }

  const hash = await bcrypt.hash(senha, 10);
  const novoUsuario = {
    id: gerarId(db.usuarios),
    nome,
    email: emailNormalizado,
    senhaHash: hash,
    criadoEm: new Date().toISOString(),
  };

  db.usuarios.push(novoUsuario);
  salvarDB(db);
  req.session.usuarioId = novoUsuario.id;
  req.session.usuarioNome = novoUsuario.nome;
  res.status(201).json({ id: novoUsuario.id, nome: novoUsuario.nome, email: novoUsuario.email });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, senha } = req.body;
  const emailNormalizado = email.trim().toLowerCase();
  if (!email || !senha) return res.status(400).json({ erro: "Campos obrigatórios ausentes" });

  const db = lerDB();
  if (!db.usuarios) return res.status(401).json({ erro: "E-mail ou senha incorretos" });
  const usuario = db.usuarios.find(
  (u) => u.email === emailNormalizado);
 if (!usuario) {
    return res.status(404).json({
        erro: "Nenhuma conta foi encontrada com este e-mail."
    });
}

  const ok = await bcrypt.compare(senha, usuario.senhaHash);
  if (!ok) {
    return res.status(401).json({
        erro: "Senha incorreta."
    });
}

  req.session.usuarioId = usuario.id;
  req.session.usuarioNome = usuario.nome;
  res.json({ id: usuario.id, nome: usuario.nome, email: usuario.email });
});

app.get("/api/auth/me", (req, res) => {
  if (!req.session.usuarioId) return res.status(401).json({ erro: "Não autenticado" });
  const db = lerDB();
  const usuario = (db.usuarios || []).find((u) => u.id === req.session.usuarioId);
  if (!usuario) return res.status(401).json({ erro: "Usuário não encontrado" });
  res.json({ id: usuario.id, nome: usuario.nome, email: usuario.email });
});

app.post("/api/auth/logout", (req, res) => {

    req.session.destroy((erro) => {

        if (erro) {
            return res.status(500).json({
                erro: "Erro ao encerrar sessão."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            mensagem: "Logout realizado com sucesso."
        });

    });

});

// ─── UPLOAD DE IMAGEM ─────────────────────────────────────────────────────────

app.post("/api/upload", requerLogin, upload.single("imagem"), async (req, res) => {
  if (!req.file) return res.status(400).json({ erro: "Nenhuma imagem enviada" });
  const nomeArquivo = `img_${Date.now()}.jpg`;
  const caminhoSaida = path.join(UPLOADS_DIR, nomeArquivo);
  await sharp(req.file.buffer)
    .resize(600, 400, { fit: "cover", position: "center" })
    .jpeg({ quality: 85 })
    .toFile(caminhoSaida);
  res.json({ url: `/uploads/${nomeArquivo}` });
});

// ─── ANIMAIS ──────────────────────────────────────────────────────────────────

app.get("/api/animais", (req, res) => {
  const db = lerDB();
  let animais = db.animais;
  const { especie, status, cidade, porte } = req.query;
  if (especie) animais = animais.filter((a) => a.especie === especie);
  if (status) animais = animais.filter((a) => a.status === status);
  if (cidade) animais = animais.filter((a) => a.cidade.toLowerCase().includes(cidade.toLowerCase()));
  if (porte) animais = animais.filter((a) => a.porte === porte);
  res.json(animais);
});

app.get("/api/animais/recentes", (req, res) => {
  const db = lerDB();
  const recentes = db.animais
    .filter((a) => a.status === "disponivel")
    .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm))
    .slice(0, 6);
  res.json(recentes);
});

app.get("/api/animais/:id", (req, res) => {
  const db = lerDB();
  const animal = db.animais.find((a) => a.id === parseInt(req.params.id));
  if (!animal) return res.status(404).json({ erro: "Animal não encontrado" });
  res.json(animal);
});

app.post("/api/animais", requerLogin, (req, res) => {
  const { nome, especie, idade, porte, cidade, bairro, descricao, imagemUrl, nomeDenunciante, telefoneDenunciante } = req.body;
  if (!nome || !especie || !idade || !porte || !cidade || !descricao || !nomeDenunciante || !telefoneDenunciante) {
    return res.status(400).json({ erro: "Campos obrigatórios ausentes" });
  }
  const db = lerDB();
  const novoAnimal = {
    id: gerarId(db.animais),
    nome, especie, idade, porte,
    status: "disponivel",
    cidade,
    bairro: bairro || null,
    descricao,
    imagemUrl: imagemUrl || null,
    nomeDenunciante,
    telefoneDenunciante,
    usuarioId: req.session.usuarioId,
    criadoEm: new Date().toISOString(),
    atualizadoEm: new Date().toISOString(),
  };
  db.animais.push(novoAnimal);
  salvarDB(db);
  res.status(201).json(novoAnimal);
});

app.put("/api/animais/:id", requerLogin, (req, res) => {
  const db = lerDB();
  const idx = db.animais.findIndex((a) => a.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ erro: "Animal não encontrado" });
  if (db.animais[idx].usuarioId && db.animais[idx].usuarioId !== req.session.usuarioId) {
    return res.status(403).json({ erro: "Sem permissão para editar este animal" });
  }
  db.animais[idx] = {
    ...db.animais[idx],
    ...req.body,
    id: db.animais[idx].id,
    usuarioId: db.animais[idx].usuarioId,
    atualizadoEm: new Date().toISOString(),
  };
  salvarDB(db);
  res.json(db.animais[idx]);
});

app.delete("/api/animais/:id", requerLogin, (req, res) => {
  const db = lerDB();
  const idx = db.animais.findIndex((a) => a.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ erro: "Animal não encontrado" });
  if (db.animais[idx].usuarioId && db.animais[idx].usuarioId !== req.session.usuarioId) {
  return res.status(403).json({ erro: "Sem permissão para excluir este animal" });
  }
  db.animais.splice(idx, 1);
  salvarDB(db);
  res.status(204).send();
});

// ─── DENÚNCIAS ────────────────────────────────────────────────────────────────

app.get("/api/denuncias", (req, res) => {
  const db = lerDB();
  let denuncias = db.denuncias;
  const { status } = req.query;
  if (status) denuncias = denuncias.filter((d) => d.status === status);
  res.json(denuncias.sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm)));
});

app.get("/api/denuncias/:id", (req, res) => {
  const db = lerDB();
  const d = db.denuncias.find((d) => d.id === parseInt(req.params.id));
  if (!d) return res.status(404).json({ erro: "Denúncia não encontrada" });
  res.json(d);
});

app.post("/api/denuncias", requerLogin, (req, res) => {
  const { local, descricao, nomeDenunciante, contatoDenunciante, imagemUrl } = req.body;
  if (!local || !descricao || !nomeDenunciante || !contatoDenunciante) {
    return res.status(400).json({ erro: "Campos obrigatórios ausentes" });
  }
  const db = lerDB();
  const novaDenuncia = {
    id: gerarId(db.denuncias),
     local, descricao, nomeDenunciante, contatoDenunciante,
    status: "pendente",
    imagemUrl: imagemUrl || null,
    usuarioId: req.session.usuarioId,
    criadoEm: new Date().toISOString(),
    atualizadoEm: new Date().toISOString(),
  };
  db.denuncias.push(novaDenuncia);
  salvarDB(db);
  res.status(201).json(novaDenuncia);
});

app.put("/api/denuncias/:id", requerLogin, (req, res) => {
    const db = lerDB();

    const idx = db.denuncias.findIndex(
        d => d.id === parseInt(req.params.id)
    );

    if (idx === -1) {
        return res.status(404).json({ erro: "Denúncia não encontrada" });
    }

    db.denuncias[idx] = {
        ...db.denuncias[idx],
        ...req.body,
        id: db.denuncias[idx].id,
        usuarioId: db.denuncias[idx].usuarioId,
        atualizadoEm: new Date().toISOString(),
    };

    salvarDB(db);

    res.json(db.denuncias[idx]);
});

app.delete("/api/denuncias/:id", requerLogin, (req, res) => {
  const db = lerDB();
  const idx = db.denuncias.findIndex((d) => d.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ erro: "Denúncia não encontrada" });
  if (db.denuncias[idx].usuarioId && db.denuncias[idx].usuarioId !== req.session.usuarioId) {
    return res.status(403).json({ erro: "Sem permissão para excluir esta denúncia" });
  }
  db.denuncias.splice(idx, 1);
  salvarDB(db);
  res.status(204).send();
});

// ─── MAUS TRATOS ──────────────────────────────────────────────────────────────
app.get("/api/maustratos", (req, res) => {

    const db = lerDB();

    let registros = db.mausTratos || [];

    const { status } = req.query;

    if (status) {
        registros = registros.filter(m => m.status === status);
    }

    registros.sort(
        (a,b) =>
            new Date(b.criadoEm) -
            new Date(a.criadoEm)
    );

    res.json(registros);

});
app.post("/api/maustratos", requerLogin, (req, res) => {
  const { localizacao, descricao, tiposMausTratos, imagemUrl, nomeDenunciante, contatoDenunciante } = req.body;
  if (!localizacao || !descricao || !nomeDenunciante || !contatoDenunciante) {
    return res.status(400).json({ erro: "Campos obrigatórios ausentes" });
  }
  const db = lerDB();
  if (!db.mausTratos) db.mausTratos = [];
  const novoRegistro = {
    id: gerarId(db.mausTratos),
    localizacao,
    descricao,
    tiposMausTratos: tiposMausTratos || [],
    imagemUrl: imagemUrl || null,
    nomeDenunciante,
    contatoDenunciante,
    status: "pendente",
    usuarioId: req.session.usuarioId,
    criadoEm: new Date().toISOString(),
    atualizadoEm: new Date().toISOString(),
  };
  db.mausTratos.push(novoRegistro);
  salvarDB(db);
  res.status(201).json(novoRegistro);
});
app.put("/api/maustratos/:id", requerLogin, (req, res) => {
  const db = lerDB();
  const idx = (db.mausTratos || []).findIndex((m) => m.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ erro: "Registro não encontrado" });
 if (
    db.mausTratos[idx].usuarioId &&
    db.mausTratos[idx].usuarioId !== req.session.usuarioId
) {
    return res.status(403).json({ erro: "Sem permissão" });
}
  db.mausTratos[idx] = {
    ...db.mausTratos[idx],
    ...req.body,
    id: db.mausTratos[idx].id,
    usuarioId: db.mausTratos[idx].usuarioId,
    atualizadoEm: new Date().toISOString(),
  };
  salvarDB(db);
  res.json(db.mausTratos[idx]);
});
app.delete("/api/maustratos/:id", requerLogin, (req, res) => {
  const db = lerDB();
  const idx = (db.mausTratos || []).findIndex((m) => m.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ erro: "Registro não encontrado" });
  if (db.mausTratos[idx].usuarioId !== req.session.usuarioId) {
    return res.status(403).json({ erro: "Sem permissão" });
  }
  db.mausTratos.splice(idx, 1);
  salvarDB(db);
  res.status(204).send();
});

// ─── ADOÇÕES ──────────────────────────────────────────────────────────────────

// GET /api/adocoes — listar pedidos de adoção
app.get("/api/adocoes", (req, res) => {
  const db = lerDB();
  res.json(db.adocoes.sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm)));
});

// GET /api/adocoes/:id — buscar pedido por ID
app.get("/api/adocoes/:id", (req, res) => {
  const db = lerDB();
  const adocao = db.adocoes.find((a) => a.id === parseInt(req.params.id));
  if (!adocao) return res.status(404).json({ erro: "Pedido não encontrado" });
  res.json(adocao);
});

// POST /api/adocoes — solicitar adoção
app.post("/api/adocoes", requerLogin, (req, res) => {
  const { animalId, nomeAdotante, emailAdotante, telefoneAdotante, mensagem } = req.body;

  if (!animalId || !nomeAdotante || !emailAdotante || !telefoneAdotante || !mensagem) {
    return res.status(400).json({ erro: "Campos obrigatórios ausentes" });
  }

  const db = lerDB();
  const animal = db.animais.find((a) => a.id === parseInt(animalId));
  if (animal && animal.usuarioId && animal.usuarioId === req.session.usuarioId) {
    return res.status(403).json({ erro: "Você não pode adotar um animal que você mesmo cadastrou." });
  }

  const novaAdocao = {
    id: gerarId(db.adocoes),
    animalId: parseInt(animalId),
    nomeAdotante,
    emailAdotante,
    telefoneAdotante,
    mensagem,
    status: "pendente",
    usuarioId: req.session.usuarioId,
    criadoEm: new Date().toISOString(),
    atualizadoEm: new Date().toISOString(),
  };

  db.adocoes.push(novaAdocao);
  salvarDB(db);
  res.status(201).json(novaAdocao);
});

// PUT /api/adocoes/:id — atualizar status da adoção
app.put("/api/adocoes/:id", requerLogin, (req, res) => {
  const db = lerDB();
  const idx = db.adocoes.findIndex((a) => a.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ erro: "Pedido não encontrado" });

  db.adocoes[idx] = {
    ...db.adocoes[idx],
    ...req.body,
    id: db.adocoes[idx].id,
    atualizadoEm: new Date().toISOString(),
  };

  salvarDB(db);
  res.json(db.adocoes[idx]);
});

// ─── ESTATÍSTICAS ─────────────────────────────────────────────────────────────

// GET /api/stats — resumo do dashboard
app.get("/api/stats", (req, res) => {
  const db = lerDB();
  res.json({
    totalAnimais: db.animais.length,
    animaisDisponiveis: db.animais.filter((a) => a.status === "disponivel").length,
    animaisAdotados: db.animais.filter((a) => a.status === "adotado").length,
    denunciasPendentes: db.denuncias.filter((d) => d.status === "pendente").length,
    denunciasResolvidas: db.denuncias.filter((d) => d.status === "resolvida").length,
    adocoesPendentes: db.adocoes.filter((a) => a.status === "pendente").length,
    mausTratosRegistros: (db.mausTratos || []).length,
  });
});

// ─── INICIAR SERVIDOR ─────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Servidor AdotaJá rodando em http://localhost:${PORT}`);
});
// ─── Configuração da API ──────────────────────────────────────────────────────
const API_BASE = "http://localhost:3000/api";

async function chamarAPI(endpoint, opcoes = {}) {
  try {
    const url = `${API_BASE}${endpoint}`;
    const config = {
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      ...opcoes,
    };
  if (opcoes.body instanceof FormData) {
      delete config.headers["Content-Type"];
    }
    const resposta = await fetch(url, config);
  if (resposta.status === 204) return null;
    const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.erro || `Erro ${resposta.status}`);
    return dados;
  } catch (erro) {
    console.error("Erro na API:", erro);
    throw erro;
  }
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
const AuthAPI = {
  me: () => chamarAPI("/auth/me"),
  login: (dados) => chamarAPI("/auth/login", { method: "POST", body: JSON.stringify(dados) }),
  registro: (dados) => chamarAPI("/auth/registro", { method: "POST", body: JSON.stringify(dados) }),
};

// ─── Upload de Imagem ─────────────────────────────────────────────────────────
const UploadAPI = {
  enviarImagem: async (arquivo) => {
    const formData = new FormData();
    formData.append("imagem", arquivo);
    const resposta = await fetch(`${API_BASE}/upload`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });
    if (!resposta.ok) {
      const err = await resposta.json();
      throw new Error(err.erro || "Erro no upload");
    }
    return await resposta.json();
  },
};

// ─── Animais ──────────────────────────────────────────────────────────────────
const AnimaisAPI = {
  listar: (filtros = {}) => {
    const params = new URLSearchParams(filtros).toString();
    return chamarAPI(`/animais${params ? "?" + params : ""}`);
  },
  recentes: () => chamarAPI("/animais/recentes"),
  buscarPorId: (id) => chamarAPI(`/animais/${id}`),
  criar: (dados) => chamarAPI("/animais", { method: "POST", body: JSON.stringify(dados) }),
  atualizar: (id, dados) => chamarAPI(`/animais/${id}`, { method: "PUT", body: JSON.stringify(dados) }),
  deletar: (id) => chamarAPI(`/animais/${id}`, { method: "DELETE" }),
};

// ─── Denúncias ────────────────────────────────────────────────────────────────
const DenunciasAPI = {
  listar: (filtros = {}) => {
    const params = new URLSearchParams(filtros).toString();
    return chamarAPI(`/denuncias${params ? "?" + params : ""}`);
  },
  buscarPorId: (id) => chamarAPI(`/denuncias/${id}`),
  criar: (dados) => chamarAPI("/denuncias", { method: "POST", body: JSON.stringify(dados) }),
  atualizar: (id, dados) => chamarAPI(`/denuncias/${id}`, { method: "PUT", body: JSON.stringify(dados) }),
   deletar: (id) => chamarAPI(`/denuncias/${id}`, { method: "DELETE" }),
};

// ─── Maus Tratos ──────────────────────────────────────────────────────────────
const MausTratosAPI = {
  listar: () => chamarAPI("/maustratos"),
  buscarPorId: (id) => chamarAPI(`/maustratos/${id}`),
  criar: (dados) => chamarAPI("/maustratos", { method: "POST", body: JSON.stringify(dados) }),
  atualizar: (id, dados) => chamarAPI(`/maustratos/${id}`, { method: "PUT", body: JSON.stringify(dados) }),
  deletar: (id) => chamarAPI(`/maustratos/${id}`, { method: "DELETE" }),
};

// ─── Adoções ──────────────────────────────────────────────────────────────────
const AdocoesAPI = {
  listar: () => chamarAPI("/adocoes"),
  buscarPorId: (id) => chamarAPI(`/adocoes/${id}`),
  criar: (dados) => chamarAPI("/adocoes", { method: "POST", body: JSON.stringify(dados) }),
  atualizar: (id, dados) => chamarAPI(`/adocoes/${id}`, { method: "PUT", body: JSON.stringify(dados) }),
};

// ─── Estatísticas ─────────────────────────────────────────────────────────────
const StatsAPI = {
  resumo: () => chamarAPI("/stats"),
};

// ─── Utilitários de UI ───────────────────────────────────────────────────────
function emojiAnimal(especie) {
  const emojis = { cachorro: "🐕", gato: "🐈", outro: "🐾" };
  return emojis[especie] || "🐾";
}

function labelStatus(status) {
  const labels = {
    disponivel: "Disponível",
    adotado: "Adotado",
    em_tratamento: "Em Tratamento",
    pendente: "Pendente",
    aprovado: "Aprovado",
    rejeitado: "Rejeitado",
    resolvida: "Resolvida",
    em_andamento: "Em Andamento",
  };
  return labels[status] || status;
}

function formatarData(iso) {
  return new Date(iso).toLocaleDateString("pt-BR");
}

function mostrarAlerta(containerSelector, mensagem, tipo = "sucesso") {
  const container = document.querySelector(containerSelector);
  if (!container) return;
  container.innerHTML = `<div class="alerta alerta-${tipo}">${mensagem}</div>`;
  setTimeout(() => { container.innerHTML = ""; }, 5000);
}
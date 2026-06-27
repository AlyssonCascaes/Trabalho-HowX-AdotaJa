// ─── Motor do Tutorial ────────────────────────────────────────────────────────

let tutorialAtivo = null;

class Tutorial {
  constructor(passos) {
    this.passos = passos;
    this.atual = 0;
    this.spotlight = null;
    this.tooltip = null;
    this._criarElementos();
    this._mostrar(0);
  }

  _criarElementos() {
    // Spotlight — position:fixed para ficar sempre na tela visível
    this.spotlight = document.createElement("div");
    this.spotlight.className = "tut-spotlight";
    this.spotlight.style.cssText = "position:fixed;top:0;left:0;width:0;height:0;";
    document.body.appendChild(this.spotlight);

    // Tooltip — position:fixed para nunca sair da viewport
    this.tooltip = document.createElement("div");
    this.tooltip.className = "tut-tooltip";
   this.tooltip.style.cssText = "position:fixed;display:none;";
    document.body.appendChild(this.tooltip);
  }

  _mostrar(index) {
    this.atual = index;
    const passo = this.passos[index];
    const el = document.querySelector(passo.seletor);

    if (!el) {
      if (index < this.passos.length - 1) this._mostrar(index + 1);
      else this.fechar();
      return;
    }

    // Rolar até o elemento e aguardar a rolagem terminar
    el.scrollIntoView({ behavior: "smooth", block: "center" });

    setTimeout(() => {
      this._posicionarSpotlight(el);
      this._renderizarTooltip(passo, index);
    }, 380);
  }

  _posicionarSpotlight(el) {
    const rect = el.getBoundingClientRect();
    const pad = 10;

    // Com position:fixed, usamos os valores de getBoundingClientRect() diretamente
    this.spotlight.style.top    = (rect.top    - pad) + "px";
    this.spotlight.style.left   = (rect.left   - pad) + "px";
    this.spotlight.style.width  = (rect.width  + pad * 2) + "px";
    this.spotlight.style.height = (rect.height + pad * 2) + "px";

    this._rectAtual = rect;
  }

  _renderizarTooltip(passo, index) {
    const rect = this._rectAtual;
    const total = this.passos.length;
    const ehUltimo = index === total - 1;

    this.tooltip.innerHTML = `
      <div class="tut-titulo">${passo.titulo}</div>
      <div class="tut-desc">${passo.descricao}</div>
      <div class="tut-acoes">
        <span class="tut-contador">${index + 1} de ${total}</span>
        <button class="tut-btn tut-btn-pular"   onclick="tutorialAtivo.fechar()">Pular</button>
        ${index > 0
          ? `<button class="tut-btn tut-btn-voltar"  onclick="tutorialAtivo.anterior()">Voltar</button>`
          : ""}
        <button class="tut-btn tut-btn-proximo" onclick="tutorialAtivo.${ehUltimo ? "fechar" : "proximo"}()">
          ${ehUltimo ? "Concluir ✓" : "Próximo →"}
        </button>
      </div>`;

    this.tooltip.style.display = "block";
    this._posicionarTooltip(rect);
  }

  _posicionarTooltip(rect) {
    const tw  = this.tooltip.offsetWidth;
    const th  = this.tooltip.offsetHeight;
    const margem = 14;
    const vw  = window.innerWidth;
    const vh  = window.innerHeight;

    let top, left;
    let setaBaixo = false;

    // Calcula espaço disponível em cada direção
    const espacoAbaixo = vh - rect.bottom;
    const espacoAcima  = rect.top;

    if (espacoAbaixo >= th + margem) {
      // Cabe abaixo do elemento
      top = rect.bottom + margem;
    } else if (espacoAcima >= th + margem) {
      // Cabe acima
      top = rect.top - th - margem;
      setaBaixo = true;
    } else {
      // Não cabe nem acima nem abaixo — centraliza verticalmente na tela
      top = Math.max(margem, (vh - th) / 2);
    }

   // Alinha horizontalmente com o elemento, mantendo dentro da tela
    left = rect.left;
    if (left + tw > vw - margem) left = vw - tw - margem;
    if (left < margem)            left = margem;
    // Garante que não saia pelo topo nem pelo fundo
    if (top < margem)            top = margem;
    if (top + th > vh - margem)  top = vh - th - margem;

    this.tooltip.style.top  = top + "px";
    this.tooltip.style.left = left + "px";

    this.tooltip.classList.toggle("seta-baixo", setaBaixo);
  }

  proximo() {
    if (this.atual < this.passos.length - 1) {
      this._mostrar(this.atual + 1);
    } else {
      this.fechar();
    }
  }

  anterior() {
    if (this.atual > 0) this._mostrar(this.atual - 1);
  }

  fechar() {
    if (this.spotlight) this.spotlight.remove();
    if (this.tooltip)   this.tooltip.remove();
    tutorialAtivo = null;
  }
}

// ─── Passos por página ────────────────────────────────────────────────────────

const passosPorPagina = {
  "index.html": [
    {
      seletor: "nav",
      titulo: "Barra de navegação",
      descricao: "Aqui você acessa todas as seções do site: animais disponíveis, denúncias e pedidos de adoção.",
    },
    {
      seletor: ".hero",
      titulo: "Bem-vindo ao AdotaJá!",
      descricao: "Esta é a página inicial. Aqui você entende rapidamente o propósito do site e já pode escolher o que fazer.",
    },
    {
      seletor: ".stats-grid",
      titulo: "Números do site",
      descricao: "Estes cards mostram em tempo real quantos animais estão disponíveis, quantos foram adotados e quantas denúncias foram feitas.",
    },
    {
      seletor: "#animais-recentes",
      titulo: "Animais aguardando adoção",
      descricao: "Aqui aparecem os animais cadastrados mais recentemente que ainda estão disponíveis para adoção. Clique em qualquer um para ver mais detalhes.",
    },
    {
      seletor: ".btn-ajuda",
      titulo: "Botão de ajuda",
      descricao: "Sempre que tiver dúvida, clique aqui para ativar este tutorial novamente. Disponível em todas as páginas!",
    },
  ],

  "animais.html": [
    {
      seletor: ".filtros",
      titulo: "Filtros de busca",
      descricao: "Use estes filtros para encontrar um animal específico. Filtre por espécie (cachorro, gato), porte, cidade ou status.",
    },
    {
      seletor: "#lista-animais",
      titulo: "Lista de animais",
      descricao: "Todos os animais cadastrados aparecem aqui. Clique em 'Ver detalhes' para conhecer melhor o animal e solicitar adoção.",
    },
  ],

  "animal.html": [
    {
      seletor: ".animal-detalhe",
      titulo: "Perfil do animal",
      descricao: "Aqui você vê todas as informações do animal: espécie, porte, idade, cidade onde foi encontrado e descrição.",
    },
    {
      seletor: "#form-adocao",
      titulo: "Formulário de adoção",
      descricao: "Se você quiser adotar este animal, preencha seus dados aqui. A ONG ou responsável vai entrar em contato com você.",
    },
  ],

  "denunciar.html": [
    {
      seletor: "#tab-animal",
      titulo: "Cadastrar animal",
      descricao: "Use esta aba para cadastrar um animal encontrado diretamente, deixando-o disponível para adoção no sistema.",
    },
    {
      seletor: "#tab-denuncia",
      titulo: "Fazer denúncia",
      descricao: "Use esta aba para reportar um caso de abandono que você presenciou, sem necessariamente ter o animal com você.",
    },
    {
      seletor: ".form-card",
      titulo: "Formulário",
      descricao: "Preencha todos os campos obrigatórios (marcados com *). Quanto mais detalhes você fornecer, mais fácil será ajudar o animal.",
    },
  ],

  "denuncias.html": [
    {
      seletor: ".tabela-card",
      titulo: "Lista de denúncias",
      descricao: "Aqui estão todas as denúncias registradas. Você pode acompanhar o status de cada uma: Pendente, Em andamento ou Resolvida.",
    },
    {
      seletor: "table select",
      titulo: "Atualizar status",
      descricao: "Use este seletor para atualizar o status de uma denúncia conforme ela for sendo tratada.",
    },
  ],

  "adocoes.html": [
    {
      seletor: ".tabela-card",
      titulo: "Pedidos de adoção",
      descricao: "Aqui ficam todos os pedidos de adoção enviados pelos interessados. Você vê os dados de contato de cada pessoa.",
    },
    {
      seletor: ".tut-btn-aprovar, .btn-verde",
      titulo: "Aprovar ou rejeitar",
      descricao: "Use os botões de ação para aprovar ou rejeitar um pedido. O status é atualizado automaticamente.",
    },
  ],
};

// ─── Detectar página atual e iniciar tutorial ─────────────────────────────────

function detectarPagina() {
  const caminho = window.location.pathname;
  const arquivo = caminho.split("/").pop() || "index.html";
  return arquivo === "" ? "index.html" : arquivo;
}

function iniciarTutorial() {
  if (tutorialAtivo) {
    tutorialAtivo.fechar();
    return;
  }
  const pagina = detectarPagina();
  const passos = passosPorPagina[pagina];

  if (!passos || passos.length === 0) {
    alert("Nenhum tutorial disponível para esta página.");
    return;
  }

  tutorialAtivo = new Tutorial(passos);
}

// ─── Criar botão de ajuda fixo ────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  const btnAjuda = document.createElement("button");
  btnAjuda.className = "btn-ajuda";
  btnAjuda.innerHTML = "❓ Ajuda";
  btnAjuda.setAttribute("aria-label", "Iniciar tutorial da página");
  btnAjuda.addEventListener("click", iniciarTutorial);
  document.body.appendChild(btnAjuda);
});
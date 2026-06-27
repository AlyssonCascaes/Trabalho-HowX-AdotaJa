// Carrega stats e animais recentes na página inicial

async function carregarStats() {
  try {
    const stats = await StatsAPI.resumo();
    document.getElementById("stats-grid").innerHTML = `
      <div class="stat-card">
        <span class="stat-numero">${stats.totalAnimais}</span>
        <div class="stat-label">Total de animais</div>
      </div>
      <div class="stat-card">
        <span class="stat-numero">${stats.animaisDisponiveis}</span>
        <div class="stat-label">Disponíveis</div>
      </div>
      <div class="stat-card">
        <span class="stat-numero">${stats.animaisAdotados}</span>
        <div class="stat-label">Adotados</div>
      </div>
      <div class="stat-card">
        <span class="stat-numero">${stats.denunciasPendentes}</span>
        <div class="stat-label">Denúncias pendentes</div>
      </div>
    `;
  } catch (e) {
    document.getElementById("stats-grid").innerHTML = "";
  }
}

async function carregarRecentes() {
  const container = document.getElementById("animais-recentes");
  try {
    const animais = await AnimaisAPI.recentes();

    if (animais.length === 0) {
      container.innerHTML = `
        <div class="estado-vazio">
          <div class="icone">🐾</div>
          <h3>Nenhum animal disponível no momento</h3>
          <p>Seja o primeiro a registrar um animal!</p>
        </div>`;
      return;
    }

    container.innerHTML = `<div class="animais-grid">${animais.map(renderAnimalCard).join("")}</div>`;
  } catch (e) {
    container.innerHTML = `<p style="color:#dc3545">Erro ao carregar animais. Verifique se o servidor está rodando.</p>`;
  }
}

function renderAnimalCard(animal) {
  const emoji = emojiAnimal(animal.especie);
  const imgConteudo = animal.imagemUrl
    ? `<img src="${animal.imagemUrl}" alt="${animal.nome}" class="animal-card-img" style="display:block;"/>`
    : `<div class="animal-card-img">${emoji}</div>`;

  return `
    <div class="animal-card">
      ${imgConteudo}
      <div class="animal-card-corpo">
        <div class="animal-card-nome">${animal.nome}</div>
        <div class="animal-card-info">${animal.cidade}${animal.bairro ? " · " + animal.bairro : ""}</div>
        <div class="tags">
          <span class="tag">${animal.especie}</span>
          <span class="tag tag-azul">${animal.porte}</span>
          <span class="tag tag-cinza">${animal.idade}</span>
        </div>
        <a href="animal.html?id=${animal.id}" class="btn btn-laranja btn-sm btn-bloco">Ver detalhes</a>
      </div>
    </div>`;
}

// Inicializar
carregarStats();
carregarRecentes();
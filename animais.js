async function carregarAnimais(filtros = {}) {
  const container = document.getElementById("lista-animais");
  container.innerHTML = `<div class="carregando">Carregando...</div>`;

  try {
    // Remove filtros vazios
    const filtrosLimpos = Object.fromEntries(Object.entries(filtros).filter(([, v]) => v));
    const animais = await AnimaisAPI.listar(filtrosLimpos);

    if (animais.length === 0) {
      container.innerHTML = `
        <div class="estado-vazio">
          <div class="icone">🐾</div>
          <h3>Nenhum animal encontrado</h3>
          <p>Tente outros filtros ou registre um animal novo.</p>
        </div>`;
      return;
    }

    container.innerHTML = `
      <div class="animais-grid">
        ${animais.map(renderCard).join("")}
      </div>`;
  } catch (e) {
    container.innerHTML = `<p style="color:#dc3545">Erro ao carregar. Servidor está rodando?</p>`;
  }
}

function renderCard(animal) {
  const emoji = emojiAnimal(animal.especie);
  const imgConteudo = animal.imagemUrl
    ? `<img src="${animal.imagemUrl}" alt="${animal.nome}" style="width:100%;height:180px;object-fit:cover;" />`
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
          <span class="status-badge status-${animal.status}">${labelStatus(animal.status)}</span>
        </div>
        <a href="animal.html?id=${animal.id}" class="btn btn-laranja btn-sm btn-bloco" style="margin-top:0.5rem">Ver detalhes</a>
      </div>
    </div>`;
}

function aplicarFiltros() {
  carregarAnimais({
    especie: document.getElementById("filtro-especie").value,
    porte: document.getElementById("filtro-porte").value,
    cidade: document.getElementById("filtro-cidade").value,
    status: document.getElementById("filtro-status").value,
  });
}

// Enter nos filtros também filtra
document.getElementById("filtro-cidade").addEventListener("keyup", (e) => {
  if (e.key === "Enter") aplicarFiltros();
});

// Inicializar
carregarAnimais();
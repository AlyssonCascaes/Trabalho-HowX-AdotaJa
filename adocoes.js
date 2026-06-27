async function carregarAdocoes() {
  const container = document.getElementById("lista-adocoes");

  try {
    const adocoes = await AdocoesAPI.listar();

    if (adocoes.length === 0) {
      container.innerHTML = `
        <div class="estado-vazio">
          <div class="icone">🤍</div>
          <h3>Nenhum pedido de adoção ainda</h3>
          <p>Os pedidos aparecem aqui quando alguém se interessar por um animal.</p>
        </div>`;
      return;
    }

    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Animal</th>
            <th>Adotante</th>
            <th>Contato</th>
            <th>Mensagem</th>
            <th>Data</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          ${adocoes.map(renderLinha).join("")}
        </tbody>
      </table>`;
  } catch (e) {
    container.innerHTML = `<p style="color:#dc3545;padding:1rem">Erro ao carregar. Servidor está rodando?</p>`;
  }
}

function renderLinha(a) {
  const statusLabel = { pendente: "Pendente", aprovado: "Aprovado", rejeitado: "Rejeitado" };
  return `
    <tr>
      <td>${a.id}</td>
      <td><a href="animal.html?id=${a.animalId}">Animal #${a.animalId}</a></td>
      <td>${a.nomeAdotante}</td>
      <td>
        <small>${a.emailAdotante}</small><br/>
        <small>${a.telefoneAdotante}</small>
      </td>
      <td style="max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${a.mensagem}">${a.mensagem}</td>
      <td>${formatarData(a.criadoEm)}</td>
      <td><span class="status-badge status-${a.status}">${statusLabel[a.status] || a.status}</span></td>
      <td style="display:flex;gap:0.3rem;flex-wrap:wrap;">
        ${a.status === "pendente" ? `
          <button class="btn btn-verde btn-sm" onclick="mudarStatus(${a.id}, 'aprovado')">Aprovar</button>
          <button class="btn btn-perigo btn-sm" onclick="mudarStatus(${a.id}, 'rejeitado')">Rejeitar</button>
        ` : "—"}
      </td>
    </tr>`;
}

async function mudarStatus(id, novoStatus) {
  try {
    await AdocoesAPI.atualizar(id, { status: novoStatus });
    mostrarAlerta("#alerta-area", `Pedido ${novoStatus === "aprovado" ? "aprovado" : "rejeitado"} com sucesso.`, "sucesso");
    carregarAdocoes();
  } catch (e) {
    mostrarAlerta("#alerta-area", "Erro ao atualizar: " + e.message, "erro");
  }
}

carregarAdocoes();
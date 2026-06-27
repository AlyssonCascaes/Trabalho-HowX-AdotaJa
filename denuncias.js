async function carregarDenuncias() {
  const container = document.getElementById("lista-denuncias");

  try {
    let denuncias = await DenunciasAPI.listar();

document.getElementById("total-pendentes").textContent =
    denuncias.filter(d => d.status === "pendente").length;

document.getElementById("total-andamento").textContent =
    denuncias.filter(d => d.status === "em_andamento").length;

document.getElementById("total-resolvidas").textContent =
    denuncias.filter(d => d.status === "resolvida").length;

const textoBusca = document
    .getElementById("buscar-local")
    .value
    .toLowerCase();

const statusFiltro =
    document.getElementById("filtro-status").value;

denuncias = denuncias.filter(d => {

    const bateTexto =
        d.local.toLowerCase().includes(textoBusca);

    const bateStatus =
        !statusFiltro || d.status === statusFiltro;

    return bateTexto && bateStatus;

});

    if (denuncias.length === 0) {
      container.innerHTML = `
        <div class="estado-vazio">
          <div class="icone">📋</div>
          <h3>Nenhuma denúncia registrada</h3>
          <p>Seja o primeiro a reportar um caso de abandono.</p>
        </div>`;
      return;
    }

    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Local</th>
            <th>Descrição</th>
            <th>Imagem</th>
            <th>Denunciante</th>
            <th>Data</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          ${denuncias.map(renderLinha).join("")}
        </tbody>
      </table>`;
  } catch (e) {
    container.innerHTML = `<p style="color:#dc3545;padding:1rem">Erro ao carregar. Servidor está rodando?</p>`;
  }
}

function renderLinha(d) {
  const statusLabel = { pendente: "Pendente", em_andamento: "Em andamento", resolvida: "Resolvida" };
  return `
    <tr>
      <td>${d.id}</td>
      <td>${d.local}</td>

<td>

${d.descricao.length > 60
    ? d.descricao.substring(0,60) + "..."
    : d.descricao}

</td>

<td>

${
d.imagemUrl

?

`<img
src="${d.imagemUrl}"
style="
width:70px;
height:50px;
object-fit:cover;
border-radius:8px;
cursor:pointer"
onclick="window.open('${d.imagemUrl}')">`

:

"Sem imagem"

}

</td>
      <td>${d.nomeDenunciante}<br/><small style="color:var(--texto-suave)">${d.contatoDenunciante}</small></td>
      <td>${formatarData(d.criadoEm)}</td>
      <td><span class="status-badge status-${d.status}">${statusLabel[d.status] || d.status}</span></td>
      <td>

<button

class="btn-status status-${d.status}"

onclick="proximoStatus(${d.id}, '${d.status}')">

${labelStatus(d.status)}

</button>

</td>
    </tr>`;
}

async function atualizarStatus(id, novoStatus) {
    try {

        console.log("Enviando:", id, novoStatus);

        const resposta = await DenunciasAPI.atualizar(id, {
            status: novoStatus
        });

        console.log(resposta);

        mostrarAlerta(
            "#alerta-area",
            "Status atualizado.",
            "sucesso"
        );

        carregarDenuncias();

    } catch (e) {

        console.error("Erro completo:", e);

        alert(e.message);

    }
}

async function proximoStatus(id, statusAtual){

    const ordem = [
        "pendente",
        "em_andamento",
        "resolvida"
    ];

    let indice = ordem.indexOf(statusAtual);

    indice++;

    if(indice >= ordem.length)
        indice = 0;

    await atualizarStatus(
        id,
        ordem[indice]
    );

}

carregarDenuncias();

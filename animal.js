const params = new URLSearchParams(window.location.search);
const animalId = params.get("id");

async function carregarAnimal() {
  const container = document.getElementById("conteudo-animal");

  if (!animalId) {
    container.innerHTML = `<p style="color:#dc3545">ID do animal não informado.</p>`;
    return;
  }

  try {
     const [animal, usuario] = await Promise.all([
      AnimaisAPI.buscarPorId(animalId),
      window._authPromise,
    ]);

    document.title = `${animal.nome} — AdotaJá`;
   console.log("animal.usuarioId:", animal.usuarioId, typeof animal.usuarioId);
console.log("usuario.id:", usuario?.id, typeof usuario?.id);
console.log("isOwner:", usuario && Number(animal.usuarioId) === Number(usuario.id));
const isOwner = usuario && Number(animal.usuarioId) === Number(usuario.id);

    const emoji = emojiAnimal(animal.especie);
    const imgConteudo = animal.imagemUrl
      ? `<img src="${animal.imagemUrl}" alt="${animal.nome}" style="width:100%;border-radius:12px;aspect-ratio:1;object-fit:cover;" />`
      : `<div class="animal-detalhe-img">${emoji}</div>`;

    const botoesOwner = isOwner ? `
      <div style="display:flex;gap:0.75rem;margin-top:1.5rem;flex-wrap:wrap;">
        <button class="btn btn-perigo btn-sm" onclick="excluirAnimal(${animal.id})">🗑️ Excluir</button>
      </div>` : "";

   const formularioAdocao = isOwner ? `
      <div class="alerta alerta-info" style="margin-top:1.5rem;">
        Você cadastrou este animal — não é possível solicitar a própria adoção.
      </div>` : animal.status === "disponivel" ? `
      <div style="background:var(--cinza);border-radius:12px;padding:1.5rem;margin-top:2rem;">
        <h3 style="margin-bottom:1rem;font-size:1.1rem;">Quero adotar ${animal.nome}</h3>
        <form id="form-adocao">
          <div class="form-grupo">
            <label>Seu nome <span class="form-obrigatorio">*</span></label>
            <input type="text" id="nomeAdotante" required placeholder="Nome completo" />
          </div>
          <div class="form-linha">
            <div class="form-grupo">
              <label>E-mail <span class="form-obrigatorio">*</span></label>
              <input type="email" id="emailAdotante" required placeholder="seu@email.com" />
            </div>
            <div class="form-grupo">
              <label>Telefone <span class="form-obrigatorio">*</span></label>
              <input type="tel" id="telefoneAdotante" required placeholder="(47) 99999-9999" />
            </div>
          </div>
          <div class="form-grupo">
            <label>Por que quer adotar? <span class="form-obrigatorio">*</span></label>
            <textarea id="mensagem" required placeholder="Conte um pouco sobre você e por que quer adotar este animal..."></textarea>
          </div>
          <button type="submit" class="btn btn-verde btn-bloco">Enviar pedido de adoção</button>
        </form>
      </div>` : `
      <div class="alerta alerta-sucesso" style="margin-top:1.5rem;">
        Este animal já foi ${animal.status === "adotado" ? "adotado" : "encaminhado"}.
      </div>`;

    container.innerHTML = `
      <div class="animal-detalhe">
        <div>${imgConteudo}</div>
        <div class="animal-detalhe-info">
          <div class="tags">
            <span class="status-badge status-${animal.status}">${labelStatus(animal.status)}</span>
            <span class="tag">${animal.especie}</span>
            <span class="tag tag-azul">${animal.porte}</span>
            <span class="tag tag-cinza">${animal.idade}</span>
          </div>
          <h1 style="margin-top:0.75rem;">${animal.nome}</h1>
          <p class="animal-detalhe-desc">${animal.descricao}</p>
          <div class="info-linha"><strong>Cidade:</strong> ${animal.cidade}${animal.bairro ? ", " + animal.bairro : ""}</div>
          <div class="info-linha"><strong>Reportado por:</strong> ${animal.nomeDenunciante}</div>
          <div class="info-linha"><strong>Contato:</strong> ${animal.telefoneDenunciante}</div>
          <div class="info-linha"><strong>Cadastrado em:</strong> ${formatarData(animal.criadoEm)}</div>
          ${botoesOwner}
          ${formularioAdocao}
        </div>
      </div>`;

    const form = document.getElementById("form-adocao");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = form.querySelector("button[type=submit]");
        btn.disabled = true;
        btn.textContent = "Enviando...";
        try {
          await AdocoesAPI.criar({
            animalId: parseInt(animalId),
            nomeAdotante: document.getElementById("nomeAdotante").value,
            emailAdotante: document.getElementById("emailAdotante").value,
            telefoneAdotante: document.getElementById("telefoneAdotante").value,
            mensagem: document.getElementById("mensagem").value,
          });
          mostrarAlerta("#alerta-area", "Pedido de adoção enviado! Entraremos em contato em breve.", "sucesso");
          form.reset();
          btn.textContent = "Pedido enviado!";
          } catch (err) {
          const mensagem = err.message.includes("cadastrou")
            ? "Você não pode solicitar a adoção de um animal que você mesmo cadastrou."
            : "Erro ao enviar pedido: " + err.message;
          mostrarAlerta("#alerta-area", mensagem, "erro");
          btn.disabled = false;
          btn.textContent = "Enviar pedido de adoção";
        }
      });
    }
  } catch (e) {
    container.innerHTML = `<p style="color:#dc3545">Animal não encontrado.</p>`;
  }
}

async function excluirAnimal(id) {
  if (!confirm("Tem certeza que deseja excluir este animal? Esta ação não pode ser desfeita.")) return;
  try {
    await AnimaisAPI.deletar(id);
    mostrarAlerta("#alerta-area", "Animal excluído com sucesso.", "sucesso");
    setTimeout(() => { window.location.href = "animais.html"; }, 1500);
  } catch (err) {
    mostrarAlerta("#alerta-area", "Erro ao excluir: " + err.message, "erro");
  }
}

window.excluirAnimal = excluirAnimal;


carregarAnimal();
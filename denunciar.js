// ─── URLs de imagem resolvidas por prefixo de formulário ─────────────────────
const _imagemUploadUrl = { a: null, d: null, m: null };

// ─── Formatação e validação de celular ───────────────────────────────────────
function formatarCelular(input) {
  let v = input.value.replace(/\D/g, "");
  if (v.length > 11) v = v.slice(0, 11);

  if (v.length <= 2) {
    input.value = v.length ? "(" + v : v;
  } else if (v.length <= 7) {
    input.value = "(" + v.slice(0, 2) + ") " + v.slice(2);
  } else {
    input.value = "(" + v.slice(0, 2) + ") " + v.slice(2, 7) + "-" + v.slice(7);
  }

  const dica = document.getElementById("dica-telefone");
  if (dica) {
    const digitos = v.replace(/\D/g, "");
    if (digitos.length === 0) {
      dica.textContent = "";
      dica.style.color = "";
    } else if (digitos.length < 11) {
      dica.textContent = "⚠ Número incompleto — informe DDD + 9 dígitos";
      dica.style.color = "#856404";
    } else if (digitos[2] !== "9") {
      dica.textContent = "⚠ Celular deve começar com 9 após o DDD";
      dica.style.color = "#dc3545";
    } else {
      dica.textContent = "✓ Número válido";
      dica.style.color = "var(--verde)";
    }
  }
}

function validarCelular(valor) {
  const digitos = valor.replace(/\D/g, "");
  return digitos.length === 11 && digitos[2] === "9";
}

function alternarModo(prefixo, modo) {
  document.getElementById(`${prefixo}-secao-arquivo`).style.display = modo === "arquivo" ? "block" : "none";
  document.getElementById(`${prefixo}-secao-url`).style.display = modo === "url" ? "block" : "none";
  document.getElementById(`${prefixo}-modo-arquivo-btn`).classList.toggle("ativo", modo === "arquivo");
  document.getElementById(`${prefixo}-modo-url-btn`).classList.toggle("ativo", modo === "url");
  _imagemUploadUrl[prefixo] = null;
}
async function handleUpload(prefixo, input) {
  const arquivo = input.files[0];
  if (!arquivo) { _imagemUploadUrl[prefixo] = null; return; }
  const statusEl = document.getElementById(`${prefixo}-preview-status`);
  const previewDiv = document.getElementById(`${prefixo}-preview`);
  const previewImg = document.getElementById(`${prefixo}-preview-img`);
  statusEl.textContent = "Enviando...";
  previewDiv.style.display = "block";
  previewImg.style.opacity = "0.4";
  try {
    const resultado = await UploadAPI.enviarImagem(arquivo);
    _imagemUploadUrl[prefixo] = resultado.url;
    previewImg.src = resultado.url;
    previewImg.style.opacity = "1";
    statusEl.textContent = "✓ Imagem enviada e redimensionada para 600×400 px";
  } catch (err) {
    _imagemUploadUrl[prefixo] = null;
    previewDiv.style.display = "none";
    alert("Erro ao enviar imagem: " + err.message);
  }
}
function obterImagemUrl(prefixo) {
  const secaoUrl = document.getElementById(`${prefixo}-secao-url`);
  if (secaoUrl && secaoUrl.style.display !== "none") {
    const inputUrl = document.getElementById(`${prefixo}-imagemUrl`);
    return inputUrl ? inputUrl.value.trim() || null : null;
  }
  return _imagemUploadUrl[prefixo] || null;
}
// ─── Tabs ─────────────────────────────────────────────────────────────────────
function mostrarTab(tab) {
  document.getElementById("form-animal-section").style.display = tab === "animal" ? "block" : "none";
  document.getElementById("form-denuncia-section").style.display = tab === "denuncia" ? "block" : "none";
  document.getElementById("form-maustratos-section").style.display = tab === "maustratos" ? "block" : "none";
  const tabs = ["animal", "denuncia", "maustratos"];
  tabs.forEach((t) => {
    const btn = document.getElementById(`tab-${t}`);
    if (btn) {
      btn.className = t === tab ? "btn btn-laranja" : "btn btn-tab-inativo";
    }
  });
  document.getElementById("alerta-area").innerHTML = "";
}
// ─── Formulário: Cadastrar Animal ─────────────────────────────────────────────
document.getElementById("form-animal").addEventListener("submit", async (e) => {
  e.preventDefault();
  
    const telefone = document.getElementById("telefoneDenunciante").value;
  if (!validarCelular(telefone)) {
    mostrarAlerta("#alerta-area", "⚠ Informe um celular válido com DDD e 9 dígitos. Ex: (47) 99999-9999", "erro");
    document.getElementById("telefoneDenunciante").focus();
    return;
  }

  const btn = e.target.querySelector("button[type=submit]");
  btn.disabled = true;
  btn.textContent = "Cadastrando...";
  try {
    const animal = await AnimaisAPI.criar({
      nome: document.getElementById("nome").value,
      especie: document.getElementById("especie").value,
      idade: document.getElementById("idade").value,
      porte: document.getElementById("porte").value,
      cidade: document.getElementById("cidade").value,
      bairro: document.getElementById("bairro").value,
      descricao: document.getElementById("descricao").value,
      imagemUrl: obterImagemUrl("a"),
      nomeDenunciante: document.getElementById("nomeDenunciante").value,
      telefoneDenunciante: document.getElementById("telefoneDenunciante").value,
    });
    mostrarAlerta("#alerta-area", `Animal "${animal.nome}" cadastrado com sucesso! <a href="animal.html?id=${animal.id}">Ver perfil</a>`, "sucesso");
    e.target.reset();
    _imagemUploadUrl.a = null;
    document.getElementById("a-preview").style.display = "none";
  } catch (err) {
    mostrarAlerta("#alerta-area", "Erro: " + err.message, "erro");
  } finally {
    btn.disabled = false;
    btn.textContent = "Cadastrar animal";
  }
});
// ─── Formulário: Denúncia de Abandono ────────────────────────────────────────
document.getElementById("form-denuncia").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector("button[type=submit]");
  btn.disabled = true;
  btn.textContent = "Enviando...";
  try {
    await DenunciasAPI.criar({
      local: document.getElementById("d-local").value,
      descricao: document.getElementById("d-descricao").value,
      imagemUrl: obterImagemUrl("d"),
      nomeDenunciante: document.getElementById("d-nome").value,
      contatoDenunciante: document.getElementById("d-contato").value,
    });
    mostrarAlerta("#alerta-area", "Denúncia registrada! Obrigado por ajudar os animais.", "sucesso");
    e.target.reset();
    _imagemUploadUrl.d = null;
    document.getElementById("d-preview").style.display = "none";
  } catch (err) {
  console.error(err);
  console.error(err.stack);

  mostrarAlerta(
    "#alerta-area",
    "Erro: " + err.message,
    "erro"
  );
} finally {
    btn.disabled = false;
    btn.textContent = "Enviar denúncia";
  }
});
// ─── Formulário: Maus Tratos ─────────────────────────────────────────────────
document.getElementById("form-maustratos").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector("button[type=submit]");
  btn.disabled = true;
  btn.textContent = "Registrando...";
  const checkboxes = document.querySelectorAll("input[name=tipoMausTrato]:checked");
  const tiposSelecionados = Array.from(checkboxes).map((c) => c.value);
  try {
    await MausTratosAPI.criar({
      localizacao: document.getElementById("m-localizacao").value,
      descricao: document.getElementById("m-descricao").value,
      tiposMausTratos: tiposSelecionados,
      imagemUrl: obterImagemUrl("m"),
      nomeDenunciante: document.getElementById("m-nome").value,
      contatoDenunciante: document.getElementById("m-contato").value,
    });
    mostrarAlerta("#alerta-area", "Denúncia de maus tratos registrada! Obrigado por denunciar.", "sucesso");
    e.target.reset();
    _imagemUploadUrl.m = null;
    document.getElementById("m-preview").style.display = "none";
  } catch (err) {
    mostrarAlerta("#alerta-area", "Erro: " + err.message, "erro");
  } finally {
    btn.disabled = false;
    btn.textContent = "Registrar denúncia de maus tratos";
  }
});
// Inicializar tab padrão
mostrarTab("animal");
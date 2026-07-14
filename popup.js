const status = document.getElementById("status");
const resumo = document.getElementById("resumo");
const preencher = document.getElementById("preencher");
const anterior = document.getElementById("anterior");
const avancar = document.getElementById("avancar");
const reiniciar = document.getElementById("reiniciar");
const diagnostico = document.getElementById("diagnostico");
const abrirImportador = document.getElementById("abrirImportador");

async function lerEstado() {
  const dados = await chrome.storage.local.get(["aulas", "indice"]);
  const aulas = Array.isArray(dados.aulas) ? dados.aulas : [];
  const indice = Number.isInteger(dados.indice) ? dados.indice : 0;

  if (!aulas.length) {
    status.textContent = "Nenhum arquivo importado.";
    resumo.textContent = "—";
    return;
  }

  const posicao = Math.min(indice, aulas.length - 1);
  const atual = aulas[posicao];

  status.textContent =
    `${aulas.length} aulas importadas. Posição: ${posicao + 1}/${aulas.length}`;

  resumo.textContent =
    `${atual.data || "sem data"} — ${atual.tema || "sem tema"}`;
}

abrirImportador.addEventListener("click", async () => {
  await chrome.tabs.create({
    url: chrome.runtime.getURL("importar.html")
  });
});

async function abaAtiva() {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });
  return tab;
}

preencher.addEventListener("click", async () => {
  const dados = await chrome.storage.local.get(["aulas", "indice"]);
  const aulas = Array.isArray(dados.aulas) ? dados.aulas : [];
  const indice = Number.isInteger(dados.indice) ? dados.indice : 0;

  if (!aulas.length) {
    status.textContent = "Importe o aulas.json primeiro.";
    return;
  }

  if (indice >= aulas.length) {
    status.textContent = "Todas as aulas já foram percorridas.";
    return;
  }

  const tab = await abaAtiva();

  if (!tab?.id || !String(tab.url).includes("sipae.com.br")) {
    status.textContent = "Abra uma página do SIPAE antes de preencher.";
    return;
  }

  status.textContent = "Preenchendo...";

  // Reserva a próxima posição antes de preencher. Assim, mesmo que o SIPAE
  // atualize a página ou o popup feche durante o preenchimento, a extensão
  // não volta para a mesma aula.
  const proximoIndice = indice + 1;
  await chrome.storage.local.set({ indice: proximoIndice });

  try {
    const resposta = await chrome.tabs.sendMessage(tab.id, {
      acao: "preencher",
      aula: aulas[indice]
    });

    if (!resposta?.ok) {
      throw new Error(resposta?.erro || "Falha desconhecida.");
    }

    status.textContent = resposta.aviso
      ? `Preenchido com aviso: ${resposta.aviso}`
      : "Aula preenchida. A próxima já foi selecionada.";

    await lerEstado();
  } catch (erro) {
    // Se o preenchimento realmente falhar, volta para a aula anterior.
    await chrome.storage.local.set({ indice });
    status.textContent = `Erro: ${erro.message}`;
    await lerEstado();
  }
});

anterior.addEventListener("click", async () => {
  const { indice = 0 } = await chrome.storage.local.get(["indice"]);
  await chrome.storage.local.set({ indice: Math.max(0, indice - 1) });
  await lerEstado();
});

avancar.addEventListener("click", async () => {
  const { aulas = [], indice = 0 } =
    await chrome.storage.local.get(["aulas", "indice"]);

  await chrome.storage.local.set({
    indice: Math.min(aulas.length, indice + 1)
  });

  await lerEstado();
});

reiniciar.addEventListener("click", async () => {
  await chrome.storage.local.set({ indice: 0 });
  await lerEstado();
});

diagnostico.addEventListener("click", async () => {
  const tab = await abaAtiva();
  if (!tab?.id) return;

  try {
    const resposta = await chrome.tabs.sendMessage(tab.id, {
      acao: "diagnostico"
    });

    await navigator.clipboard.writeText(
      JSON.stringify(resposta, null, 2)
    );

    status.textContent =
      "Diagnóstico copiado para a área de transferência.";
  } catch (erro) {
    status.textContent = `Erro no diagnóstico: ${erro.message}`;
  }
});

lerEstado();

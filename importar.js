const arquivo = document.getElementById("arquivo");
const mensagem = document.getElementById("mensagem");
const resumo = document.getElementById("resumo");
const quantidade = document.getElementById("quantidade");
const primeira = document.getElementById("primeira");
const voltar = document.getElementById("voltar");

function lerArquivoComoTexto(file) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();

    leitor.onload = () => resolve(String(leitor.result || ""));
    leitor.onerror = () => reject(
      new Error("Não foi possível ler o arquivo.")
    );

    leitor.readAsText(file, "UTF-8");
  });
}

arquivo.addEventListener("change", async () => {
  const file = arquivo.files?.[0];
  if (!file) return;

  mensagem.textContent = "Lendo arquivo...";

  try {
    const texto = await lerArquivoComoTexto(file);
    const aulas = JSON.parse(texto);

    if (!Array.isArray(aulas)) {
      throw new Error(
        "O JSON precisa conter uma lista de aulas."
      );
    }

    if (!aulas.length) {
      throw new Error("O arquivo não contém nenhuma aula.");
    }

    const primeiraAula = aulas[0];

    if (!primeiraAula || typeof primeiraAula !== "object") {
      throw new Error("O formato da primeira aula é inválido.");
    }

    await chrome.storage.local.set({
      aulas,
      indice: 0
    });

    const teste = await chrome.storage.local.get(["aulas", "indice"]);

    if (!Array.isArray(teste.aulas) || teste.aulas.length !== aulas.length) {
      throw new Error(
        "O Chrome não conseguiu salvar as aulas na extensão."
      );
    }

    mensagem.textContent = "Arquivo importado com sucesso.";
    quantidade.textContent = `${aulas.length} aulas foram importadas.`;
    primeira.textContent =
      `Primeira aula: ${primeiraAula.data || "sem data"} — ` +
      `${primeiraAula.tema || "sem tema"}`;

    resumo.hidden = false;
  } catch (erro) {
    resumo.hidden = true;
    mensagem.textContent = `Erro: ${erro.message}`;
  }
});

voltar.addEventListener("click", async () => {
  const tabs = await chrome.tabs.query({});
  const sipae = tabs.find(tab =>
    String(tab.url || "").includes("sipae.com.br")
  );

  if (sipae?.id) {
    await chrome.tabs.update(sipae.id, { active: true });
    if (sipae.windowId) {
      await chrome.windows.update(sipae.windowId, { focused: true });
    }
  } else {
    await chrome.tabs.create({
      url: "https://igarapegrande.sipae.com.br/"
    });
  }
});

function normalizar(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .replace(/^\*+\s*/, "")
    .trim()
    .toLowerCase();
}

function visivel(el) {
  if (!el) return false;
  const estilo = getComputedStyle(el);
  const caixa = el.getBoundingClientRect();
  return estilo.display !== "none" &&
         estilo.visibility !== "hidden" &&
         caixa.width > 0 &&
         caixa.height > 0;
}

function dispararEventos(el) {
  for (const tipo of ["input", "change", "blur"]) {
    el.dispatchEvent(new Event(tipo, { bubbles: true }));
  }
}

function preencherElemento(el, valor) {
  if (!el || valor == null || valor === "") return false;

  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.focus();

  const tag = el.tagName.toLowerCase();

  if (tag === "input" || tag === "textarea") {
    const proto = tag === "input"
      ? HTMLInputElement.prototype
      : HTMLTextAreaElement.prototype;

    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;

    if (setter) setter.call(el, String(valor));
    else el.value = String(valor);
  } else if (tag === "select") {
    el.value = String(valor);
  } else if (el.isContentEditable) {
    el.textContent = String(valor);
  }

  dispararEventos(el);
  return true;
}

function textoCombina(textoElemento, rotulos) {
  const texto = normalizar(textoElemento);
  return rotulos.some(rotulo => {
    const alvo = normalizar(rotulo);
    return texto === alvo ||
           texto.startsWith(alvo + ":") ||
           texto.startsWith(alvo + " ");
  });
}

function controleAssociadoAoRotulo(label) {
  if (!label) return null;

  if (label.htmlFor) {
    const associado = document.getElementById(label.htmlFor);
    if (associado && visivel(associado)) return associado;
  }

  const interno = label.querySelector(
    "textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, [contenteditable=true]"
  );
  if (interno && visivel(interno)) return interno;

  // Procura somente nos irmãos próximos. Não sobe para contêineres grandes,
  // pois isso fazia outros campos reutilizarem o input da data.
  let irmao = label.nextElementSibling;
  for (let i = 0; i < 4 && irmao; i++, irmao = irmao.nextElementSibling) {
    if (
      irmao.matches?.(
        "textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, [contenteditable=true]"
      ) &&
      visivel(irmao)
    ) {
      return irmao;
    }

    const controle = [...irmao.querySelectorAll?.(
      "textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, [contenteditable=true]"
    ) || []].find(visivel);

    if (controle) return controle;
  }

  const grupoPequeno = label.closest(
    ".form-group, .form-row, .control-group, .input-group, .col-md-12, .col-sm-12, td"
  );

  if (grupoPequeno) {
    const controles = [...grupoPequeno.querySelectorAll(
      "textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, [contenteditable=true]"
    )].filter(visivel);

    if (controles.length === 1) return controles[0];
  }

  return null;
}

function encontrarPorRotulo(rotulos) {
  // Primeiro procura labels reais.
  for (const label of document.querySelectorAll("label")) {
    if (!textoCombina(label.innerText || label.textContent, rotulos)) continue;

    const controle = controleAssociadoAoRotulo(label);
    if (controle) return controle;
  }

  // Fallback restrito: apenas elementos textuais cujo próximo irmão contém
  // exatamente um controle.
  for (const item of document.querySelectorAll("legend,strong,b,p")) {
    if (!textoCombina(item.innerText || item.textContent, rotulos)) continue;

    let irmao = item.nextElementSibling;
    for (let i = 0; i < 3 && irmao; i++, irmao = irmao.nextElementSibling) {
      const controles = [
        ...(irmao.matches?.(
          "textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, [contenteditable=true]"
        ) ? [irmao] : []),
        ...irmao.querySelectorAll?.(
          "textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, [contenteditable=true]"
        ) || []
      ].filter(visivel);

      if (controles.length === 1) return controles[0];
    }
  }

  return null;
}

function preencherPorRotulo(rotulos, valor, obrigatorio = true) {
  if (!valor) return true;

  const el = encontrarPorRotulo(rotulos);

  if (el) return preencherElemento(el, valor);

  if (obrigatorio) {
    throw new Error(`Campo não encontrado: ${rotulos.join(" / ")}`);
  }

  return false;
}

function clicarAdicionar() {
  const candidatos = [
    ...document.querySelectorAll("button,a,input[type=button],input[type=submit]")
  ];

  const botao = candidatos.find(el => {
    const texto = normalizar(el.innerText || el.value || el.textContent);
    return texto.includes("adicionar aula") && visivel(el);
  });

  if (!botao) {
    throw new Error('Botão "ADICIONAR AULA" não encontrado.');
  }

  botao.click();
}


function obterIdCampoExperiencia(nome) {
  const n = normalizar(nome);

  if (n.includes("eu") && n.includes("outro") && n.includes("nos")) {
    return "exp1001";
  }

  if (n.includes("corpo") && n.includes("gestos") && n.includes("movimentos")) {
    return "exp1002";
  }

  if (n.includes("tracos") && n.includes("sons") && n.includes("cores") && n.includes("formas")) {
    return "exp1003";
  }

  if (n.includes("escuta") && n.includes("fala") && n.includes("pensamento") && n.includes("imaginacao")) {
    return "exp1004";
  }

  if (
    n.includes("espaco") &&
    n.includes("tempo") &&
    n.includes("quantidades") &&
    n.includes("relacoes") &&
    n.includes("transformacoes")
  ) {
    return "exp1005";
  }

  return null;
}

function marcarCampo(nome) {
  const id = obterIdCampoExperiencia(nome);

  if (!id) return false;

  const box = document.getElementById(id);
  const label = document.querySelector(`label[for="${id}"]`);

  if (!box) return false;

  if (!box.checked) {
    if (label) {
      label.click();
    } else {
      box.click();
    }
  }

  if (!box.checked) {
    box.checked = true;
  }

  dispararEventos(box);

  return box.checked === true;
}

function esperar(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function esperarCampo(rotulos, timeoutMs = 8000) {
  const inicio = Date.now();

  while (Date.now() - inicio < timeoutMs) {
    const encontrado = encontrarPorRotulo(rotulos);
    if (encontrado) return encontrado;
    await esperar(250);
  }

  return null;
}

async function preencherAula(aula) {
  clicarAdicionar();

  const campoData = await esperarCampo(["Data da aula"], 5000);
  if (!campoData) {
    throw new Error('O campo "Data da aula" não apareceu.');
  }

  preencherElemento(campoData, aula.data);

  // O SIPAE carrega o restante do formulário somente depois de processar a data.
  const campoConhecimentos = await esperarCampo(
    ["Conhecimentos propostos", "Conhecimentos"],
    10000
  );

  if (!campoConhecimentos) {
    throw new Error(
      "O restante do formulário não carregou depois da data. " +
      "Confira se a data foi aceita pelo SIPAE."
    );
  }

  const naoMarcados = [];

  for (const campo of aula.campos_experiencia || []) {
    if (!marcarCampo(campo)) naoMarcados.push(campo);
  }

  preencherPorRotulo(
    ["Tema sequência didática", "Tema sequencia didatica"],
    aula.tema,
    false
  );

  preencherElemento(campoConhecimentos, aula.conhecimentos);

  preencherPorRotulo(
    ["Objetivo de aprendizagem", "Objetivos de aprendizagem"],
    aula.objetivos
  );

  preencherPorRotulo(
    ["Desenvolvimento metodológico", "Desenvolvimento metodologico", "Metodologia"],
    aula.metodologia,
    false
  );

  preencherPorRotulo(
    ["Recursos didáticos", "Recursos didaticos", "Recursos"],
    aula.recursos,
    false
  );

  preencherPorRotulo(
    ["Avaliação", "Avaliacao"],
    aula.avaliacao,
    false
  );

  return {
    ok: true,
    aviso: naoMarcados.length
      ? `Campos não marcados: ${naoMarcados.join(", ")}`
      : ""
  };
}

function gerarDiagnostico() {
  return {
    url: location.href,
    titulo: document.title,
    labels: [...document.querySelectorAll("label")].map(x => ({
      texto: x.innerText,
      for: x.htmlFor
    })),
    controles: [...document.querySelectorAll(
      "input,textarea,select,button,a"
    )].map(x => ({
      tag: x.tagName,
      type: x.type,
      id: x.id,
      name: x.name,
      placeholder: x.placeholder,
      texto: x.innerText,
      value: x.value,
      visivel: visivel(x)
    }))
  };
}

chrome.runtime.onMessage.addListener((mensagem, remetente, responder) => {
  if (mensagem.acao === "preencher") {
    preencherAula(mensagem.aula)
      .then(responder)
      .catch(erro => responder({ ok: false, erro: erro.message }));

    return true;
  }

  if (mensagem.acao === "diagnostico") {
    responder(gerarDiagnostico());
  }
});

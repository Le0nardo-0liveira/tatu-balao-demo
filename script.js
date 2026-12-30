// Site de demonstração: nada é enviado, guardado ou aberto fora desta página.
const MINIMO = 10;
const MAXIMO = 120;
const PACOTES = {
  quintal: { nome: "Quintal", limite: 40, preco: "R$ 2.900" },
  praca: { nome: "Praça", limite: 80, preco: "R$ 4.900" },
  parque: { nome: "Parque", limite: 120, preco: "R$ 7.200" },
};

const el = (id) => document.getElementById(id);
const form = el("form");
const campoData = el("data");
const campoConvidados = el("convidados");
const sugestao = el("sugestao");
const resultado = el("resultado");
const semData = el("sem-data");
const assuntos = document.querySelectorAll("[name=assunto]");
const botoesPasso = document.querySelectorAll("[data-passo]");

let pacoteEscolhido = null; // só muda quando a pessoa toca em "Escolher"
let mexeuNosConvidados = false;

const paraISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const daquiA = (dias) => {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return paraISO(d);
};
// Refeito a cada conferência: a página pode ficar aberta de um dia para o outro.
function atualizarLimites() {
  campoData.min = daquiA(1);
  campoData.max = daquiA(730);
}
atualizarLimites();

// Aceita "50", " 50 " ou "50 pessoas". Recusa "10,5", "-20" e "50 a 60".
function lerConvidados() {
  const achado = campoConvidados.value.trim().match(/^(\d+)\s*[a-zà-ú]*\.?$/i);
  return achado ? Number(achado[1]) : NaN;
}

function erroDosConvidados() {
  const n = lerConvidados();
  if (Number.isNaN(n)) return "Digite só o número de convidados, por exemplo 50.";
  if (n < MINIMO) return `O mínimo é ${MINIMO} convidados.`;
  if (n > MAXIMO) return `A casa recebe até ${MAXIMO} convidados.`;
  return "";
}

function erroDaData() {
  atualizarLimites();
  if (semData.checked) return "";
  if (campoData.validity.badInput) return "Essa data não existe. Confira o dia e o mês.";
  if (!campoData.value) return "Escolha a data da festa.";
  if (campoData.value < campoData.min) return "Escolha uma data a partir de amanhã.";
  if (campoData.value > campoData.max) return "Escolha uma data nos próximos 2 anos.";
  return "";
}

function mostrarErro(campo, texto) {
  const aviso = el("erro-" + campo.id);
  aviso.textContent = texto;
  aviso.hidden = !texto;
  campo.setAttribute("aria-invalid", String(Boolean(texto)));
  if (campo === campoConvidados) el("usar-maximo").hidden = !(texto && lerConvidados() > MAXIMO);
  return !texto;
}

// Usa o pacote escolhido; se ele não comporta os convidados, usa o menor que comporta.
function pacoteAtual() {
  const n = lerConvidados();
  if (pacoteEscolhido && n <= pacoteEscolhido.limite) return pacoteEscolhido;
  return Object.values(PACOTES).find((p) => n <= p.limite);
}

function textoDaData() {
  if (semData.checked) return "ainda não escolhi";
  const [ano, mes, dia] = campoData.value.split("-").map(Number);
  return new Date(ano, mes - 1, dia).toLocaleDateString("pt-BR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
}

function montarMensagem() {
  const marcados = [...assuntos].filter((a) => a.checked).map((a) => a.value);
  const linhas = [`Data: ${textoDaData()}`, `Convidados: ${lerConvidados()}`, `Pacote: ${pacoteAtual().nome}`];
  if (marcados.length) linhas.push(`Quero conversar sobre: ${marcados.join(" e ")}`);
  const pergunta = semData.checked ? "Quais datas estão livres?" : "Essa data está livre?";
  return `Olá! Quero um orçamento para uma festa infantil.\n\n${linhas.join("\n")}\n\n${pergunta}`;
}

function atualizar() {
  const n = lerConvidados();
  const convidadosOk = !erroDosConvidados();
  botoesPasso.forEach((b) => {
    b.disabled = Number(b.dataset.passo) < 0 ? n <= MINIMO : n >= MAXIMO;
  });
  const p = convidadosOk && pacoteAtual();
  sugestao.hidden = !p;
  if (p) {
    el("resumo-nome").textContent = `Pacote ${p.nome}`;
    el("resumo-limite").textContent = ` até ${p.limite} convidados`;
    el("resumo-preco").textContent = p.preco;
  }
  // Se a mensagem já está na tela, acompanha as mudanças.
  if (!resultado.hidden) {
    if (convidadosOk && !erroDaData()) el("mensagem").textContent = montarMensagem();
    else resultado.hidden = true;
  }
}

botoesPasso.forEach((b) =>
  b.addEventListener("click", () => {
    const passo = Number(b.dataset.passo);
    const n = lerConvidados();
    const novo = Number.isNaN(n) ? 40 : n + passo;
    campoConvidados.value = Math.min(MAXIMO, Math.max(MINIMO, novo));
    mexeuNosConvidados = true;
    mostrarErro(campoConvidados, "");
    atualizar();
  })
);

campoConvidados.addEventListener("input", () => {
  mexeuNosConvidados = true;
  if (!erroDosConvidados()) mostrarErro(campoConvidados, "");
  atualizar();
});
campoConvidados.addEventListener("blur", () => mostrarErro(campoConvidados, erroDosConvidados()));

campoData.addEventListener("input", () => {
  if (!erroDaData()) mostrarErro(campoData, "");
  atualizar();
});
campoData.addEventListener("blur", () => {
  if (campoData.value || campoData.validity.badInput) mostrarErro(campoData, erroDaData());
});

semData.addEventListener("change", () => {
  campoData.disabled = semData.checked;
  mostrarErro(campoData, "");
  atualizar();
});
assuntos.forEach((a) => a.addEventListener("change", atualizar));
el("usar-maximo").addEventListener("click", () => {
  campoConvidados.value = MAXIMO;
  mostrarErro(campoConvidados, "");
  atualizar();
  campoConvidados.focus();
});

document.querySelectorAll("[data-pacote]").forEach((b) =>
  b.addEventListener("click", () => {
    pacoteEscolhido = PACOTES[b.dataset.pacote];
    // Ajusta os convidados só se a pessoa ainda não escolheu ou se não cabem no pacote.
    if (!mexeuNosConvidados || !(lerConvidados() <= pacoteEscolhido.limite)) {
      campoConvidados.value = pacoteEscolhido.limite;
    }
    mostrarErro(campoConvidados, erroDosConvidados());
    atualizar();
    el("orcamento").scrollIntoView();
    el("titulo-orcamento").focus({ preventScroll: true });
  })
);

form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const dataOk = mostrarErro(campoData, erroDaData());
  const convidadosOk = mostrarErro(campoConvidados, erroDosConvidados());
  if (!dataOk || !convidadosOk) {
    resultado.hidden = true;
    (dataOk ? campoConvidados : campoData).focus();
    return;
  }
  el("mensagem").textContent = montarMensagem();
  resultado.hidden = false;
  resultado.focus({ preventScroll: true });
  resultado.scrollIntoView({ block: "nearest" });
});

// Guarda a altura do topo fixo, para os títulos não pararem embaixo dele.
const partesDoTopo = [document.querySelector(".topo"), document.querySelector(".aviso")];
const medirTopo = () => {
  const altura = partesDoTopo[0].offsetHeight || partesDoTopo[1].offsetHeight;
  document.documentElement.style.setProperty("--topo", altura + "px");
};
const medidor = new ResizeObserver(medirTopo);
partesDoTopo.forEach((parte) => medidor.observe(parte));

// Botão fixo do celular: some quando a tela já mostra outro botão de orçamento ou de pacote.
const naTela = new Set();
const observador = new IntersectionObserver((itens) => {
  itens.forEach((i) => (i.isIntersecting ? naTela.add(i.target) : naTela.delete(i.target)));
  const passouDoOrcamento = el("orcamento").getBoundingClientRect().top < innerHeight;
  el("fixo").classList.toggle("visivel", naTela.size === 0 && !passouDoOrcamento);
});
observador.observe(el("cta-hero"));
observador.observe(el("pacotes"));
observador.observe(el("orcamento"));

atualizar();

import { apiFetch } from "../../api.js";

export async function carregarEventosNoSelect(select, status) {
  select.disabled = true;
  status.textContent = "Carregando eventos...";
  status.className = "eventos-select__status";

  try {
    const resposta = await apiFetch("/eventos/listar", { method: "GET" });
    if (resposta.status === 401 || resposta.status === 403) return [];
    if (!resposta.ok) {
      throw new Error(`Não foi possível carregar os eventos (erro ${resposta.status}).`);
    }

    const dados = await resposta.json();
    const eventos = Array.isArray(dados)
      ? dados
      : Array.isArray(dados?.eventos)
        ? dados.eventos
        : Array.isArray(dados?.content)
          ? dados.content
          : null;
    if (!eventos) {
      throw new Error("O servidor retornou uma lista de eventos inválida.");
    }

    select.replaceChildren(new Option("Escolha um evento", ""));
    const eventosNormalizados = eventos.map((evento) => ({
      idEvento: evento.idEvento ?? evento.id ?? null,
      nome: evento.nome ?? "",
      local: evento.local ?? "",
      data: evento.data ?? "",
      hora: evento.hora ?? ""
    })).filter((evento) => evento.idEvento !== null);

    eventosNormalizados.forEach((evento) => {
      const option = new Option(evento.nome || "Evento sem nome", String(evento.idEvento));
      select.add(option);
    });

    select.disabled = select.options.length <= 1;
    status.textContent = select.disabled
      ? "Nenhum evento disponível. Cadastre um evento antes de continuar."
      : "Selecione o evento para continuar.";
    return eventosNormalizados;
  } catch (error) {
    status.textContent = error.message || "Não foi possível conectar ao servidor para carregar os eventos.";
    status.className = "eventos-select__status eventos-select__status--erro";
    return [];
  }
}

export function mostrarDadosEvento(evento, container) {
  container.replaceChildren();
  const dados = [
    ["Evento", evento.nome],
    ["Local", evento.local],
    ["Data", evento.data],
    ["Horário", evento.hora]
  ];

  dados.forEach(([rotulo, valor]) => {
    const item = document.createElement("div");
    item.className = "evento-resumo__item";
    const label = document.createElement("span");
    label.className = "evento-resumo__rotulo";
    label.textContent = rotulo;
    const conteudo = document.createElement("strong");
    conteudo.className = "evento-resumo__valor";
    conteudo.textContent = valor || "—";
    item.append(label, conteudo);
    container.append(item);
  });
}

/* =========================================================
   PAPELARIA MASTER
   Busca e filtro do catálogo de produtos.
   Este arquivo é carregado pelo index.html em js/script.js.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    // Elementos da pesquisa e do catálogo.
    const campoBusca = document.getElementById("productSearch");
    const filtroCategoria = document.getElementById("productFilter");
    const gradeProdutos = document.getElementById("productGrid");

    // Se algum elemento não existir, evita que o script gere um erro.
    if (!campoBusca || !filtroCategoria || !gradeProdutos) {
        console.warn("Busca de produtos: não foi possível localizar os elementos do catálogo.");
        return;
    }

    const produtos = Array.from(gradeProdutos.querySelectorAll(".product-card"));

    // Padroniza o texto: ignora acentos, diferenças entre maiúsculas/minúsculas
    // e espaços extras. Ex.: "Canetas" e "canétas" são tratados igualmente.
    function normalizarTexto(texto) {
        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("pt-BR")
            .trim()
            .replace(/\s+/g, " ");
    }

    // Cria uma mensagem quando nenhum produto corresponde aos filtros.
    let mensagemVazia = document.getElementById("noProductsMessage");

    if (!mensagemVazia) {
        mensagemVazia = document.createElement("p");
        mensagemVazia.id = "noProductsMessage";
        mensagemVazia.textContent = "Nenhum produto encontrado. Tente outra pesquisa ou categoria.";
        mensagemVazia.style.cssText =
            "display:none; grid-column:1/-1; text-align:center; color:#647d80; padding:28px 12px; font-weight:600;";
        gradeProdutos.appendChild(mensagemVazia);
    }

    // Aplica a pesquisa e a categoria ao mesmo tempo.
    function filtrarProdutos() {
        const termoBusca = normalizarTexto(campoBusca.value);
        const categoriaSelecionada = normalizarTexto(filtroCategoria.value);
        let quantidadeVisivel = 0;

        produtos.forEach(function (produto) {
            const nome = normalizarTexto(produto.dataset.name);
            const categoria = normalizarTexto(produto.dataset.category);
            const textoDoCartao = normalizarTexto(produto.textContent);

            // Pesquisa pelo nome e também pelo texto que aparece no cartão.
            const correspondeBusca =
                termoBusca === "" ||
                nome.includes(termoBusca) ||
                textoDoCartao.includes(termoBusca);

            // O valor do select é comparado sem acentos e sem diferença de caixa.
            const correspondeCategoria =
                categoriaSelecionada === "" ||
                categoria === categoriaSelecionada;

            const mostrar = correspondeBusca && correspondeCategoria;

            produto.hidden = !mostrar;
            produto.style.display = mostrar ? "" : "none";

            if (mostrar) {
                quantidadeVisivel++;
            }
        });

        mensagemVazia.style.display = quantidadeVisivel === 0 ? "block" : "none";
    }

    // Atualiza os resultados enquanto a pessoa digita ou troca a categoria.
    campoBusca.addEventListener("input", filtrarProdutos);
    filtroCategoria.addEventListener("change", filtrarProdutos);

    // Também filtra ao limpar o campo usando o botão "X" do navegador.
    campoBusca.addEventListener("search", filtrarProdutos);

    // Estado inicial: exibe todos os produtos.
    filtrarProdutos();
});


/* =========================================================
   AGENDAMENTO DE COMPRAS
   Envia a solicitação de data e horário para o WhatsApp da loja.
   A loja precisa responder para confirmar o agendamento.
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
    const formulario = document.getElementById("bookingForm");
    const campoData = document.getElementById("bookingDate");
    if (!formulario || !campoData) return;

    // Impede a seleção de datas anteriores ao dia atual.
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    campoData.min = `${ano}-${mes}-${dia}`;

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();
        const nome = document.getElementById("bookingName").value.trim();
        const data = campoData.value;
        const horario = document.getElementById("bookingTime").value;
        const motivo = document.getElementById("bookingReason").value.trim();
        if (!nome || !data || !horario) {
            document.getElementById("bookingFeedback").textContent = "Preencha seu nome, a data e o horário desejado.";
            return;
        }
        const partesData = data.split("-");
        const dataBrasileira = `${partesData[2]}/${partesData[1]}/${partesData[0]}`;
        const mensagem = `Olá, Papelaria Master! Gostaria de solicitar um agendamento de visita/compra.\n\nNome: ${nome}\nData desejada: ${dataBrasileira}\nHorário desejado: ${horario}\nO que desejo comprar: ${motivo || "Ainda vou decidir"}\n\nPor favor, confirmem se há disponibilidade. Obrigado(a)!`;
        const url = `https://wa.me/556635641835?text=${encodeURIComponent(mensagem)}`;
        document.getElementById("bookingFeedback").textContent = "Abrindo o WhatsApp da Papelaria Master para você enviar a solicitação...";
        window.open(url, "_blank", "noopener");
    });
});

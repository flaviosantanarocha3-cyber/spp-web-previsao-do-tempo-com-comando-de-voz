/* ==========================================================================
   CAMADA DE INTERFACE (DOM) E VALIDAÇÃO DE ENTRADA
   Responsabilidade: Pegar o texto da tela, validar se existe e mostrar status.
   ========================================================================== */
async function enviarPerguntaIA() {
  const elEntrada = document.querySelector(".input-cidade");
  const elRespostaIA = document.querySelector(".resposta-ia");

  // Validação: evita enviar requisição vazia
  if (!elEntrada || !elRespostaIA) {
    return;
  }

  const textoUsuario = elEntrada.value.trim();

  if (!textoUsuario) {
    elRespostaIA.textContent = "❌ Digite algo antes de enviar.";
    return;
  }

  // Feedback visual de carregamento
  elRespostaIA.textContent = "🔄 Respondendo...";

  /* ========================================================================
     CAMADA DE COMUNICAÇÃO (CLIENTE -> SERVIDOR VERCEL)
     Responsabilidade: Enviar a mensagem para a rota na pasta /api sem expor
     a chave da API no navegador.
     ======================================================================== */
  try {
    const resposta = await fetch("/api/resposta", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mensagem: textoUsuario,
      }),
    });

    // Tratamento de erro HTTP retornado pela função da Vercel
    if (!resposta.ok) {
      const erroDados = await resposta.json().catch(() => ({}));
      console.error("Erro na função da Vercel:", erroDados);
      elRespostaIA.textContent =
        "Erro na API: " + (erroDados.erro || "Tente novamente mais tarde.");
      return;
    }

    /* ======================================================================
       CAMADA DE RENDERIZAÇÃO DA RESPOSTA
       Responsabilidade: Ler o retorno do servidor e exibir na tela.
       ====================================================================== */
    const dados = await resposta.json();
    elRespostaIA.textContent = dados.resposta || "Sem resposta no momento.";
  } catch (erro) {
    // Tratamento de erro de rede ou conexão
    console.error("Erro ao chamar /api/resposta:", erro);
    elRespostaIA.textContent =
      "Não consegui conectar agora. Erro: " + erro.message;
  }
}

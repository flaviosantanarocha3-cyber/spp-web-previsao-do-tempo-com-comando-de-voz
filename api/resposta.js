/* ==========================================================================
   SERVERLESS FUNCTION (PASTA api/resposta.js)
   Responsabilidade: Receber a mensagem do front-end, usar a chave secreta
   do servidor e retornar apenas a resposta gerada pela Groq.
   ========================================================================== */
export default async function handler(req, res) {
  /* ------------------------------------------------------------------------
     1. VALIDAÇÃO DA REQUISIÇÃO
     Responsabilidade: Aceitar apenas POST e exigir uma mensagem válida.
     ------------------------------------------------------------------------ */
  if (req.method !== "POST") {
    return res.status(405).json({ erro: "Método não permitido" });
  }

  const { mensagem } = req.body || {};

  if (!mensagem || typeof mensagem !== "string" || !mensagem.trim()) {
    return res.status(400).json({ erro: "Mensagem inválida ou vazia" });
  }

  /* ------------------------------------------------------------------------
     2. COMUNICAÇÃO COM A API DA GROQ
     Responsabilidade: Autenticar com GROQ_API_KEY e obter a resposta direta.
     ------------------------------------------------------------------------ */
  try {
    const resposta = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          stream: false,
          temperature: 0.7,
          max_tokens: 500,
          messages: [
            {
              role: "user",
              content: mensagem.trim(),
            },
          ],
        }),
      },
    );

    // Tratamento de erro devolvido pela Groq
    if (!resposta.ok) {
      const erroGroq = await resposta.json().catch(() => ({}));
      return res.status(resposta.status).json({
        erro: erroGroq.error?.message || "Erro ao consultar a Groq",
      });
    }

    /* ----------------------------------------------------------------------
       3. RETORNO DA RESPOSTA
       Responsabilidade: Extrair o texto da IA e enviar ao front-end.
       ---------------------------------------------------------------------- */
    const dadosGroq = await resposta.json();
    const textoResposta = dadosGroq?.choices?.[0]?.message?.content || "";

    return res.status(200).json({ resposta: textoResposta });
  } catch (erro) {
    // Tratamento de falha inesperada no servidor
    console.error("Erro interno em /api/resposta:", erro);
    return res.status(500).json({ erro: "Erro interno no servidor" });
  }
}

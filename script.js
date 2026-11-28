// 1. buscar cidade
async function cliqueiNoBotao() {
  // 1. Limpeza do texto: tira pontos finais e espaços extras
  let cidade = document
    .querySelector(".input-cidade")
    .value.replace(".", "")
    .trim();
  let chaveAPI = "bf59c0e34e5827bed43097183953230b";
  let caixa = document.querySelector(".caixa-media");

  // Verifica se o input está vazio
  if (cidade === "") {
    caixa.innerHTML = `<p class="erro">❌ Por favor, digite o nome de uma cidade.</p>`;
    return;
  }

  // Mostra indicador de carregamento
  caixa.innerHTML = `<p class="loading">🔄 Buscando dados do clima...</p>`;

  // URL da API
  let endereco = `https://api.openweathermap.org/data/2.5/weather?q=${cidade}&appid=${chaveAPI}&units=metric&lang=pt_br`;

  try {
    // Faz a requisição
    let respostaServidor = await fetch(endereco);

    // Verifica se a API achou a cidade (Status 200 = OK)
    if (!respostaServidor.ok) {
      caixa.innerHTML = `<p class="erro">❌ Cidade não encontrada. Tente falar novamente.</p>`;
      return; // Para a execução da função aqui
    }

    let dadosJson = await respostaServidor.json();

    // Pega o código do ícone
    let icone = dadosJson.weather[0].icon;
    let urlIcone = `https://openweathermap.org/img/wn/${icone}@2x.png`;

    // Atualiza o HTML
    caixa.innerHTML = `
            <h2 class="cidade">${dadosJson.name}</h2>
            <p class="temp"> Temperatura : 🌡️ ${Math.floor(dadosJson.main.temp)} °C</p>
            <img class="icone" src="${urlIcone}" alt="Ícone do clima">
            <p class="umidade"> Umidade : 💧${dadosJson.main.humidity}%</p>
            <p>☁️ Condição: ${dadosJson.weather[0].description}</p>
            <button class="botao-ia" onclick= "pedirSugestaoRoupa()"> Sugestão de roupa </button>
            <p class="resposta-ia"> Resposta da IA </p>
        `;
  } catch (erro) {
    console.log("Erro na busca: ", erro);
    caixa.innerHTML = `<p class="erro">❌ Erro ao buscar dados. Verifique sua conexão.</p>`;
  }
}

// APP Ativar microfone
function ativaMicrofone() {
  // Verifica se o navegador suporta reconhecimento de voz
  if (
    !("SpeechRecognition" in window) &&
    !("webkitSpeechRecognition" in window)
  ) {
    let caixa = document.querySelector(".caixa-media");
    caixa.innerHTML = `<p class="erro">❌ Seu navegador não suporta reconhecimento de voz.</p>`;
    return;
  }

  let reconhecimento =
    new window.SpeechRecognition() || new window.webkitSpeechRecognition();

  reconhecimento.lang = "pt-BR";
  reconhecimento.start();

  reconhecimento.onresult = function (evento) {
    let textoTranscrito = evento.results[0][0].transcript;
    document.querySelector(".input-cidade").value = textoTranscrito;
    cliqueiNoBotao();
  };

  reconhecimento.onerror = function (evento) {
    let caixa = document.querySelector(".caixa-media");
    caixa.innerHTML = `<p class="erro">❌ Erro no reconhecimento de voz. Tente digitar a cidade.</p>`;
    console.log("Erro no reconhecimento de voz:", evento.error);
  };
}

// Adiciona suporte à tecla Enter no input
document.addEventListener("DOMContentLoaded", function () {
  let inputCidade = document.querySelector(".input-cidade");
  if (inputCidade) {
    inputCidade.addEventListener("keypress", function (event) {
      if (event.key === "Enter") {
        cliqueiNoBotao();
      }
    });
  }
});

async function pedirSugestaoRoupa() {
  try {
    let cidade = document.querySelector(".cidade");
    let temperatura = document.querySelector(".temp");
    let umidade = document.querySelector(".umidade");
    let respostaIA = document.querySelector(".resposta-ia");

    // Verifica se os elementos existem
    if (!cidade || !temperatura || !umidade || !respostaIA) {
      alert("Por favor, busque o clima de uma cidade primeiro.");
      return;
    }

    // Mostra indicador de carregamento
    respostaIA.textContent = "🔄 Pensando na sugestão...";

    // Fazendo a requisição pura via HTTP POST
    let resposta = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + chaveGroq,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          stream: false,
          temperature: 0.7,
          max_tokens: 500,
          messages: [
            {
              role: "user",
              content: `Quero sugestões de vestimentas para o dia de hoje.
                        Estou exatamente na cidade de: ${cidade.textContent},
                        a temperatura atual é: ${temperatura.textContent}
                        e a umidade está em: ${umidade.textContent}
                        Me dê sugestões em 2 frases curtas e objetivas em tom amigável.`,
            },
          ],
        }),
      },
    );

    // Verifica se a resposta foi bem sucedida
    if (!resposta.ok) {
      let erroDados = await resposta.json();
      console.error("Erro da API Groq:", erroDados);
      respostaIA.textContent =
        "Erro na API: " +
        (erroDados.error?.message || "Tente novamente mais tarde.");
      return;
    }

    // Transforma a resposta do servidor em JSON
    let dadosGroq = await resposta.json();
    console.log("Resposta completa da Groq:", dadosGroq);

    // Verifica se a resposta tem a estrutura esperada
    if (
      !dadosGroq.choices ||
      !dadosGroq.choices[0] ||
      !dadosGroq.choices[0].message
    ) {
      console.error("Resposta inesperada da API:", dadosGroq);
      respostaIA.textContent = "Resposta inesperada da API. Tente novamente.";
      return;
    }

    // Pega o texto gerado pela IA
    let textoDaIA = dadosGroq.choices[0].message.content;
    console.log("Texto da IA:", textoDaIA);

    // Injeta a resposta no seu HTML
    document.querySelector(".resposta-ia").textContent = textoDaIA;
  } catch (erro) {
    console.error("Erro ao chamar a Groq:", erro);
    document.querySelector(".resposta-ia").textContent =
      "Não consegui carregar a sugestão agora. Erro: " + erro.message;
  }
}

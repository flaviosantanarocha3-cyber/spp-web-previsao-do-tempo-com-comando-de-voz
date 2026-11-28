# Previsão do Tempo

Aplicação web de previsão do tempo com busca por texto ou comando de voz, exibição de temperatura, umidade e condição climática, e sugestão inteligente de roupas gerada por inteligência artificial.

![alt text](<app previsao-comprimida-1.png>)

## Funcionalidades

- **Busca por cidade:** Consulta dados climáticos atuais digitando o nome da cidade e pressionando `Enter` ou clicando no botão de buscar.
- **Comando de voz:** Captura o nome da cidade falado em português (`pt-BR`) diretamente no navegador e dispara a consulta automaticamente.
- **Sugestão de roupas com IA:** Envia cidade, temperatura e umidade para uma rota serverless na Vercel que consulta a API da Groq e retorna recomendações curtas de vestuário.
- **Layout responsivo:** Adapta-se a desktops, tablets e celulares com folhas de estilo separadas e fontes do Google Fonts (`Outfit` e `Nunito Sans`).

## Tecnologias e APIs

- **Front-end:** HTML5, CSS3 modular (`geral.css`, `header.css`, `sections.css`, `footer.css`, `responsivo.css`) e JavaScript (`script.js`).
- **Dados meteorológicos:** [OpenWeatherMap Current Weather API](https://openweathermap.org/current) (`units=metric` e `lang=pt_br`), incluindo ícones climáticos oficiais.
- **Reconhecimento de voz:** Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) no idioma `pt-BR`.
- **Inteligência artificial e serverless:** Função serverless em `api/groq.js` consumindo a API da [Groq](https://console.groq.com/) com o modelo `openai/gpt-oss-20b`.

## Estrutura do projeto

```text
├── api/
│   └── groq.js          # Endpoint serverless que autentica na Groq usando GROQ_API_KEY
├── css/
│   ├── geral.css        # Reset, tipografia e gradiente de fundo
│   ├── header.css       # Cabeçalho do app e customização de scrollbar
│   ├── sections.css     # Variáveis de cor, busca, resultados e área da IA
│   ├── footer.css       # Rodapé fixo
│   └── responsivo.css   # Breakpoints para telas até 600px e 400px
├── images/              # Ícones de busca (lupa) e microfone
├── index.html           # Estrutura da página, meta tags e fontes
└── script.js            # Busca do clima, voz, tecla Enter e sugestão de roupas
```

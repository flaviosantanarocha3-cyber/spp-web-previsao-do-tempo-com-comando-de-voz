export default async function handler(req, res) {
  const chave = process.env.GROQ_API_KEY;

  res.status(200).json({
    funcionando: true,
    chaveExiste: !!chave,
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      erro: "Método não permitido",
    });
  }

  const { mensagem } = req.body;

  return res.status(200).json({
    recebi: mensagem,
  });
}

const API_URL = import.meta.env.VITE_API_URL;

export async function sendMessage(question: string) {
  const response = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ question }),
  });

  if (!response.ok) {
    throw new Error("Erro ao comunicar com o servidor");
  }

  const data = await response.json();
  return data.answer as string;
}
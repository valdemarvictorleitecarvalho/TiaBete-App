const API_URL = "http://localhost:8000/chat";

export async function sendMessage(question: string) {
  const response = await fetch(API_URL, {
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


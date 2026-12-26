const API_URL = import.meta.env.VITE_API_URL;

/**
 * Asks the assistant backend (`VITE_API_URL`). No user token or history is sent, only the question.
 *
 * @throws Error on a non-2xx response; network and JSON errors propagate as they are.
 */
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
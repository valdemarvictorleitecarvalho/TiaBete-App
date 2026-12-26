/**
 * Storage of the LibreLinkUp account. The password has to be sent to LibreLinkUp as it was typed, so it is
 * encrypted (not hashed), and only this function holds the key. Every query carries the JWT of the caller,
 * which keeps the row level security of the table in force.
 */
type Env = { url: string; anonKey: string; key: string };

const env = (): Env => {
  const read = (name: string) => {
    const value = Deno.env.get(name);
    if (!value) throw new Error(`Missing ${name}`);
    return value;
  };
  return { url: read("SUPABASE_URL"), anonKey: read("SUPABASE_ANON_KEY"), key: read("SENSOR_ENCRYPTION_KEY") };
};

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

const importKey = (key: string) =>
  crypto.subtle.importKey("raw", fromBase64(key), "AES-GCM", false, ["encrypt", "decrypt"]);

/** The user id is authenticated together with the text, so a row copied to another account cannot be decrypted. */
const params = (iv: Uint8Array<ArrayBuffer>, userId: string) => ({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(userId) });

/** AES-GCM with a random IV. `key` is base64; the result is "iv.ciphertext", both base64. */
async function encrypt(text: string, userId: string, key: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(params(iv, userId), await importKey(key), new TextEncoder().encode(text));
  return `${toBase64(iv)}.${toBase64(new Uint8Array(data))}`;
}

async function decrypt(stored: string, userId: string, key: string) {
  const [iv, data] = stored.split(".").map(fromBase64);
  const text = await crypto.subtle.decrypt(params(iv, userId), await importKey(key), data);
  return new TextDecoder().decode(text);
}

async function request(path: string, authorization: string, init: RequestInit = {}) {
  const { url, anonKey } = env();
  const response = await fetch(`${url}${path}`, {
    ...init,
    headers: { apikey: anonKey, Authorization: authorization, "Content-Type": "application/json", ...init.headers },
  });
  if (!response.ok) throw new Error(`Falha ao acessar os dados do sensor (${response.status})`);
  return response;
}

async function currentUserId(authorization: string): Promise<string> {
  const user = await (await request("/auth/v1/user", authorization)).json();
  if (!user?.id) throw new Error("Usuário não autenticado");
  return user.id;
}

/**
 * Creates or replaces the sensor account of the caller.
 *
 * @throws on a missing environment variable, an unauthenticated caller or a rejected write.
 */
export async function saveCredentials(authorization: string, email: string, password: string) {
  const userId = await currentUserId(authorization);
  const row = { user_id: userId, email, password_encrypted: await encrypt(password, userId, env().key) };
  await request("/rest/v1/user_sensor?on_conflict=user_id", authorization, {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify(row),
  });
}

/**
 * Returns the decrypted password: use it only inside the function and never send it in a response.
 *
 * @throws if the caller has no sensor registered or the row cannot be decrypted.
 */
export async function loadCredentials(authorization: string) {
  const userId = await currentUserId(authorization);
  const response = await request(`/rest/v1/user_sensor?select=email,password_encrypted&user_id=eq.${userId}`, authorization);
  const [row] = await response.json();
  if (!row) throw new Error("Nenhum sensor cadastrado");
  return { email: row.email as string, password: await decrypt(row.password_encrypted, userId, env().key) };
}

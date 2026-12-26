/** Title of an ingredient section. Unknown keys are only capitalised. */
export function formatSectionTitle(key: string) {
  const map: Record<string, string> = {
    main: "Ingredientes Gerais",
    sauce: "Molho",
    pasta: "Massa",
    filling: "Recheio",
  };

  return map[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
}

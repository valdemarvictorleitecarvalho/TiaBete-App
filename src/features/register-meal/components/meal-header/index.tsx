import './meal-header.css';

export const MealHeader = () => {
  const now = new Date();
  const formattedDate = `Hoje, ${now
    .getHours()
    .toString()
    .padStart(2, "0")}:${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;

  return (
    <div className="meal-header">
      <h2>Registrar Refeição</h2>
      <p>{formattedDate}</p>
    </div>
  );
}

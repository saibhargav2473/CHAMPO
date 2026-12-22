// eslint-disable-next-line react-refresh/only-export-components
export const sports = [
  "Cricket",
  "Football",
  "Badminton",
  "Basketball",
  "Tennis",
  "Volleyball",
];
export function SportPhoto({ sport }) {
  const i = sports.findIndex((s) => s.toLowerCase() === sport.toLowerCase());
  return (
    <div
      aria-hidden="true"
      className={"photo " + (i < 0 ? "fallback" : "")}
      style={
        i < 0
          ? {}
          : {
              backgroundPosition: (i % 3) * 50 + "% " + (i < 3 ? 0 : 100) + "%",
            }
      }
    />
  );
}

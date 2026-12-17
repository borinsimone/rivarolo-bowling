export const activities = ["Bowling", "Biliardo", "Ping pong", "Compleanno"];
export function rome(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Rome",
    dateStyle: "short",
    timeStyle: "short",
  }).format(now);
}
export function slots(day, now = rome()) {
  const d = new Date(day + "T12:00Z");
  if (
    !Number.isFinite(+d) ||
    d.toISOString().slice(0, 10) !== day ||
    day < now.slice(0, 10) ||
    [1, 2].includes(d.getUTCDay())
  )
    return [];
  // Arrival times only. Overnight arrivals are handled by phone.
  return ["20:30", "21:00", "21:30", "22:00", "22:30", "23:00", "23:30"].filter(
    (t) => day + " " + t > now,
  );
}

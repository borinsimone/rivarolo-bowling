import "@fontsource/barlow-condensed/latin-900-italic.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-800.css";
import { activities, slots, rome } from "./slots";
const $ = (s) => document.querySelector(s);
const menu = $("#menu"),
  nav = $("nav"),
  dialog = $("dialog"),
  form = $("form");
function toggle(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "×" : "☰";
}
menu.onclick = () => toggle(!nav.classList.contains("open"));
nav.onclick = () => toggle(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggle(false);
});
const { activity, day, time } = form.elements;
activities.forEach((a) => activity.add(new Option(a, a)));
function update() {
  const list = slots(day.value);
  time.replaceChildren(...list.map((t) => new Option(t, t)));
  $("#hint").textContent = list.length
    ? "Per arrivi dopo mezzanotte chiama lo 0124 27958."
    : "Nessun orario disponibile. Scegli un’altra data. Lunedì e martedì siamo chiusi.";
  $("form button").disabled = !list.length;
}
day.onchange = update;
document.querySelectorAll("[data-book]").forEach(
  (btn) =>
    (btn.onclick = () => {
      toggle(false);
      form.reset();
      form.hidden = false;
      $("#result").textContent = "";
      activity.value = btn.dataset.book;
      day.min = rome().slice(0, 10);
      const date = new Date(day.min + "T12:00Z");
      while (!slots(date.toISOString().slice(0, 10)).length)
        date.setUTCDate(date.getUTCDate() + 1);
      day.value = date.toISOString().slice(0, 10);
      update();
      dialog.showModal();
    }),
);
$("#close").onclick = () => dialog.close();
form.onsubmit = async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.people = Number(data.people);
  data.phone = data.phone.replaceAll(" ", "");
  const result = $("#result");
  $("form button").disabled = true;
  result.textContent = "Invio…";
  try {
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok)
      throw Error(
        res.status === 400
          ? "Controlla nome, telefono e orario."
          : "Invio non riuscito. Riprova più tardi.",
      );
    const { id } = await res.json();
    form.hidden = true;
    result.textContent =
      "Richiesta demo n. " +
      id +
      " registrata per " +
      data.activity +
      ", " +
      data.day.split("-").reverse().join("/") +
      " alle " +
      data.time +
      ". In attesa di conferma. Nessun messaggio inviato al locale.";
  } catch (err) {
    result.textContent =
      err instanceof TypeError ? "Connessione assente. Riprova." : err.message;
  } finally {
    $("form button").disabled = false;
  }
};

import "@fontsource/barlow-condensed/latin-900-italic.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-800.css";
import { activities, slots, rome } from "./slots";
import "./motion.js";
const $ = (s) => document.querySelector(s);
const menu = $("#menu"),
  nav = $("nav"),
  dialog = $("dialog"),
  form = $("form");
function toggle(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.setAttribute("aria-label", open ? "Chiudi menu" : "Menu");
}
menu.onclick = () => toggle(!nav.classList.contains("open"));
nav.onclick = () => toggle(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggle(false);
});
const { activity, day, time } = form.elements;
const guests = $("#guests");
if (guests)
  guests.oninput = () => {
    $("output").textContent =
      guests.value && guests.validity.valid
        ? guests.valueAsNumber * 12 + " €"
        : "Indica da 1 a 99 persone";
  };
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
const online = import.meta.env.VITE_PAGES === "true";
if (online) {
  $("form p").textContent =
    "Prepara la richiesta e inviala dalla tua app di posta. Attendi la conferma del locale.";
  $("form button").textContent = "Prepara email";
}
document.querySelectorAll("[data-book]").forEach(
  (btn) =>
    (btn.onclick = () => {
      toggle(false);
      form.reset();
      if (guests && guests.value && guests.validity.valid)
        form.elements.people.value = guests.value;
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
    })
);
$("#close").onclick = () => dialog.close();
form.onsubmit = async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.people = Number(data.people);
  data.phone = data.phone.replaceAll(" ", "");
  const result = $("#result");
  if (online) {
    if (
      !data.name.trim() ||
      !/^\+?\d{6,15}$/.test(data.phone) ||
      !slots(data.day).includes(data.time)
    ) {
      result.textContent = "Controlla nome, telefono e orario.";
      return;
    }
    const body =
      "Buongiorno, vorrei chiedere disponibilità per " +
      data.activity +
      " il " +
      data.day.split("-").reverse().join("/") +
      " alle " +
      data.time +
      " per " +
      data.people +
      " persone. Grazie, " +
      data.name +
      " (" +
      data.phone +
      ").";
    const mail = document.createElement("a");
    mail.href =
      "mailto:rivarolobowling@libero.it?subject=Richiesta%20disponibilit%C3%A0&body=" +
      encodeURIComponent(body);
    mail.textContent = "Apri la posta ";
    mail.insertAdjacentHTML(
      "beforeend",
      '<svg aria-hidden="true" class="icon diagonal"><use href="#arrow"/></svg>'
    );
    const call = document.createElement("a");
    call.href = "tel:+39012427958";
    call.textContent = "Chiama 0124 27958";
    result.replaceChildren(
      body,
      document.createElement("br"),
      mail,
      " · ",
      call,
      document.createElement("br"),
      "Se la posta non si apre, copia il testo e scrivi a rivarolobowling@libero.it."
    );
    form.hidden = true;
    return;
  }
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
          : "Invio non riuscito. Riprova più tardi."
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

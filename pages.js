import { readFileSync, writeFileSync } from "node:fs";
const pages = [
  [
    "bowling",
    "Bowling",
    "pistaBowling",
    "12 piste",
    "6–7 € a partita",
    "Scegli una boccia e segna i nomi sul tabellone. Per chi gioca con i bambini ci sono le sponde automatiche.",
    "Scarpe e calze incluse. Una partita costa 6 € mercoledì e giovedì, 7 € dal venerdì alla domenica.",
  ],
  [
    "biliardo",
    "Biliardo",
    "carambola2",
    "6 tavoli al piano di sotto",
    "12–14 € l’ora",
    "Scendi le scale e scegli un tavolo da carambola. Chiedi stecche e biglie al personale.",
    "Il costo è a tempo. Mercoledì e giovedì 12 € l’ora, dal venerdì alla domenica 14 €.",
  ],
  [
    "ping-pong",
    "Ping pong",
    "pingPong",
    "2 tavoli al piano di sotto",
    "12–14 € l’ora",
    "Trovi i tavoli accanto ai biliardi. Racchette e palline sono disponibili su richiesta.",
    "Mercoledì e giovedì 12 € l’ora, dal venerdì alla domenica 14 €.",
  ],
  [
    "sala-giochi",
    "Sala giochi",
    "salaGiochiAvanti1",
    "Giochi a premi",
    "Dai ticket ai premi",
    "Mentre aspetti il tuo turno in pista, prova i giochi che distribuiscono ticket.",
    "Inserisci i ticket nella macchina dedicata e chiedi al personale quali premi puoi ritirare.",
  ],
  [
    "bar",
    "Bar",
    "bar2",
    "Tra una partita e l’altra",
    "Una pausa al bancone",
    "Fermati per una bibita o uno spuntino. Per conoscere la scelta del giorno e gli allergeni chiedi al personale.",
    "Per i compleanni puoi abbinare una partita al tavolo allestito con bibite e patatine.",
  ],
  [
    "compleanni",
    "Compleanno in pista",
    "festa",
    "Il pacchetto festa",
    "12 € a persona",
    "Inizia con una partita a bowling, poi ritrova gli amici al tavolo allestito. Una bibita e le patatine sono incluse per ogni partecipante.",
    "Cinque gettoni per chi festeggia e uno per ogni invitato.",
  ],
];
const html = readFileSync("dist/index.html", "utf8");
for (const [slug, title, image, kicker, price, description, extra] of pages) {
  const party = slug === "compleanni";
  const book = party ? "Compleanno" : title;
  const action = ["bar", "sala-giochi"].includes(slug)
    ? '<a class="btn" href="tel:+39012427958">Chiama il locale <svg aria-hidden="true" class="icon"><use href="#phone"/></svg></a>'
    : '<button data-book="' +
      book +
      '">Richiedi disponibilità <svg aria-hidden="true" class="icon diagonal"><use href="#arrow"/></svg></button>';
  const more = pages
    .filter(([id]) => id !== slug)
    .map(
      ([id, name]) =>
        `<a href="./${id}.html">${name} <svg aria-hidden="true" class="icon"><use href="#arrow"/></svg></a>`
    )
    .join("");
  const body = `<main class="details">
 <a class="back" href="./index.html"><svg aria-hidden="true" class="icon left"><use href="#arrow"/></svg> Rivarolo Bowling</a>
 <section class="service"><div><b>${kicker}</b><h1>${title}</h1><strong>${price}</strong><p>${description}</p><p>${extra}</p>${action}</div>
 <img src="./${image}.webp" alt="${title}"></section>
 ${
   party
     ? `<section class="party"><div><h2>Quanto costa?</h2>
 <p>Conta anche chi festeggia. Per gli accompagnatori chiedi al locale.</p>
 <label>Partecipanti <input id="guests" type="number" min="1" max="99" value="8"></label>
 <output for="guests" aria-live="polite">96 €</output>
 <small>Stima sul prezzo ordinario, da confermare con il gestore.</small></div>
 <div><h2>Prima della festa</h2>
 <details open><summary>Posso portare la torta?</summary> Sì, è l’unico alimento che puoi portare da casa. Al resto pensa il bar.</details>
 <details><summary>Come scelgo data e orario?</summary>Indica la data e il numero di persone nella richiesta. Per orari speciali o festivi chiama lo 0124 27958.</details>
 <details><summary>La festa è confermata?</summary>La prenotazione è valida solo dopo la conferma del locale.</details></div></section>
 <div class="spaces" aria-hidden="true"><div></div><div></div></div>`
     : ""
 }
 <aside>${more}<a href="./index.html#info">Orari e prezzi <svg aria-hidden="true" class="icon down"><use href="#arrow"/></svg></a></aside></main>`;
  writeFileSync(
    "dist/" + slug + ".html",
    html
      .replace(/<main>[\s\S]*?<\/main>/, body)
      .replace(
        /<title>.*?<\/title>/,
        "<title>" + title + " | Rivarolo Bowling</title>"
      )
      .replaceAll('href="#"', 'href="./index.html"')
      .replaceAll('href="#attivita"', 'href="./index.html#attivita"')
      .replaceAll('href="#info"', 'href="./index.html#info"')
      .replaceAll(
        'data-book="Bowling"',
        'data-book="' +
          (["bar", "sala-giochi"].includes(slug) ? "Bowling" : book) +
          '"'
      )
  );
}

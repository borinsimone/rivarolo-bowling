import express from "express";
import { rateLimit } from "express-rate-limit";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { activities, slots } from "./slots.js";
mkdirSync("data", { recursive: true });
const key = "data/admin.txt";
if (!existsSync(key))
  writeFileSync(key, randomBytes(18).toString("hex"), { mode: 0o600 });
const secret = Buffer.from(
  "Basic " +
    Buffer.from("admin:" + readFileSync(key, "utf8").trim()).toString("base64"),
);
const db = new DatabaseSync("data/requests.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY AUTOINCREMENT, activity TEXT, day TEXT, time TEXT, people INTEGER, name TEXT, phone TEXT, status TEXT DEFAULT 'In attesa')",
);
const app = express();
app.use(express.static("dist"));
app.use(express.json({ limit: "4kb" }));
app.use("/api", rateLimit({ windowMs: 60000, limit: 40 }), (_, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.post("/api/requests", (req, res) => {
  const { activity, day, time, people, name, phone } = req.body || {};
  if (
    !activities.includes(activity) ||
    typeof day !== "string" ||
    !slots(day).includes(time) ||
    !Number.isInteger(people) ||
    people < 1 ||
    people > 99 ||
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 60 ||
    typeof phone !== "string" ||
    !/^\+?\d{6,15}$/.test(phone)
  )
    return res.sendStatus(400);
  const result = db
    .prepare(
      "INSERT INTO requests(activity,day,time,people,name,phone) VALUES(?,?,?,?,?,?)",
    )
    .run(activity, day, time, people, name.trim(), phone);
  res.status(201).json({ id: result.lastInsertRowid });
});
app.use(["/gestione", "/api/admin"], (req, res, next) => {
  res.set("Cache-Control", "no-store");
  const auth = Buffer.from(req.get("Authorization") || "");
  if (auth.length !== secret.length || !timingSafeEqual(auth, secret))
    return res.set("WWW-Authenticate", 'Basic realm="Bowling"').sendStatus(401);
  next();
});
app.get("/gestione", (_, res) =>
  res.sendFile("admin.html", { root: process.cwd() }),
);
app.get("/api/admin", (_, res) =>
  res.json(db.prepare("SELECT * FROM requests ORDER BY day,time").all()),
);
app.patch("/api/admin/:id", (req, res) => {
  const status = req.body?.status;
  if (!["Confermata", "Rifiutata", "In attesa"].includes(status))
    return res.sendStatus(400);
  res.sendStatus(
    db
      .prepare("UPDATE requests SET status=? WHERE id=?")
      .run(status, req.params.id).changes
      ? 204
      : 404,
  );
});
app.delete("/api/admin/:id", (req, res) => {
  db.prepare("DELETE FROM requests WHERE id=?").run(req.params.id);
  res.sendStatus(204);
});
app.listen(Number(process.env.PORT || 5189), "127.0.0.1", () =>
  console.log("Bowling pronto"),
);

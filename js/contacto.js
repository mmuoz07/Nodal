import { db, configured } from "./config.js";
const $ = id => document.getElementById(id);
if (!configured) $("banner").classList.remove("hidden");
$("cForm").onsubmit = async e => {
  e.preventDefault();
  const m = $("cMsg"), email = $("ce").value.trim(), mensaje = $("cm").value.trim();
  m.style.color = "var(--err)";
  if (!db) { m.textContent = "Configura primero Supabase (js/config.js)."; return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { m.textContent = "Escribe un correo válido."; return; }
  if (!mensaje) { m.textContent = "Escribe un mensaje."; return; }
  const { error } = await db.from("contacto").insert({ email, mensaje });
  if (error) { m.textContent = "No se pudo enviar: " + error.message; return; }
  m.style.color = "var(--ok)"; m.textContent = "Mensaje enviado. Gracias."; e.target.reset();
};

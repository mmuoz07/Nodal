import * as webllm from "https://esm.run/@mlc-ai/web-llm@0.2.79";
import { db, configured, MODEL } from "./config.js";
const $ = id => document.getElementById(id);
if (!configured) $("banner").classList.remove("hidden");
let signup = false, engine = null, history = [], user = null;

$("toggle").onclick = () => {
  signup = !signup;
  $("authTitle").textContent = $("authBtn").textContent = signup ? "Crear cuenta" : "Entrar";
  $("toggle").textContent = signup ? "¿Ya tienes cuenta? Entrar" : "¿No tienes cuenta? Crear una";
  $("pw").autocomplete = signup ? "new-password" : "current-password"; $("authMsg").textContent = "";
};
$("authForm").onsubmit = async e => {
  e.preventDefault();
  const m = $("authMsg"); m.style.color = "var(--err)";
  if (!db) { m.textContent = "Configura primero Supabase (js/config.js)."; return; }
  const email = $("em").value.trim(), password = $("pw").value;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { m.textContent = "Escribe un correo válido."; return; }
  if (password.length < 8) { m.textContent = "La contraseña debe tener al menos 8 caracteres."; return; }
  $("authBtn").disabled = true;
  const { data, error } = signup ? await db.auth.signUp({ email, password }) : await db.auth.signInWithPassword({ email, password });
  $("authBtn").disabled = false;
  if (error) { m.textContent = error.message; return; }
  if (signup && !data.session) { m.style.color = "var(--ok)"; m.textContent = "Cuenta creada. Confirma el enlace que te llegó al correo y vuelve a entrar."; }
};
$("logout").onclick = () => db.auth.signOut();
if (db) {
  db.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
  db.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
}
async function setUser(u) {
  user = u;
  $("auth").classList.toggle("hidden", !!u); $("app").classList.toggle("hidden", !u);
  if (u) { $("who").textContent = u.email; await loadHistory(); } else { history = []; $("log").innerHTML = ""; }
}
function bubble(role, text) {
  const d = document.createElement("div"); d.className = "bubble " + role; d.textContent = text;
  $("log").appendChild(d); $("log").scrollTop = 1e9; return d;
}
async function loadHistory() {
  $("log").innerHTML = "";
  const { data, error } = await db.from("chats").select("role,content").order("created_at", { ascending: true }).limit(200);
  if (error) { bubble("assistant", "No se pudo cargar el historial: " + error.message); return; }
  history = data; data.forEach(r => bubble(r.role, r.content));
}
$("clear").onclick = async () => {
  if (!confirm("¿Borrar todo tu historial? No se puede deshacer.")) return;
  const { error } = await db.from("chats").delete().eq("user_id", user.id);
  if (error) { alert(error.message); return; }
  history = []; $("log").innerHTML = "";
};
$("load").onclick = async () => {
  if (!("gpu" in navigator)) { $("gpuwarn").classList.remove("hidden"); return; }
  $("load").disabled = true; $("progress").classList.remove("hidden");
  try {
    engine = await webllm.CreateMLCEngine(MODEL, { initProgressCallback: p => { $("status").textContent = p.text; $("pbar").style.width = Math.round(p.progress * 100) + "%"; } });
    $("status").textContent = "Modelo listo. Funciona en tu equipo."; $("progress").classList.add("hidden");
    $("msg").disabled = $("send").disabled = false; $("msg").focus();
  } catch (err) { $("status").textContent = "No se pudo cargar el modelo: " + err.message; $("load").disabled = false; }
};
$("chatForm").onsubmit = async e => {
  e.preventDefault();
  const text = $("msg").value.trim(); if (!text || !engine) return;
  $("msg").value = ""; $("msg").disabled = $("send").disabled = true;
  bubble("user", text); history.push({ role: "user", content: text });
  await db.from("chats").insert({ role: "user", content: text });
  const out = bubble("assistant", "…"); let full = "";
  try {
    const stream = await engine.chat.completions.create({
      messages: [{ role: "system", content: "Eres un asistente útil. Responde en español, de forma clara y breve." }, ...history.slice(-10)],
      stream: true, max_tokens: 600 });
    for await (const ch of stream) { full += ch.choices[0]?.delta?.content || ""; out.textContent = full || "…"; $("log").scrollTop = 1e9; }
    history.push({ role: "assistant", content: full });
    await db.from("chats").insert({ role: "assistant", content: full.slice(0, 8000) });
  } catch (err) { out.textContent = "Error: " + err.message; }
  $("msg").disabled = $("send").disabled = false; $("msg").focus();
};

// Pega aquí tus claves de Supabase (Project Settings > API).
// La clave "anon" es pública por diseño. NUNCA pongas la "service_role".
export const SUPABASE_URL = "https://jqsmhadxyfnsvuigjnrr.supabase.co";
export const SUPABASE_KEY = "sb_publishable_HJTb90JFb3N65hhFpCpQXA_CTDA_nu-";
export const MODEL = "Llama-3.2-1B-Instruct-q4f16_1-MLC";
export const configured = !SUPABASE_URL.startsWith("PEGA") && !SUPABASE_KEY.startsWith("PEGA");
export const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

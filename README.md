# Nodal

Asistente de IA en el navegador + cuentas + base de datos (Supabase). Sitio estático: funciona en GitHub Pages.

## Estructura
```
index.html  app.html  contacto.html
css/style.css
js/main.js  js/config.js  js/app.js  js/contacto.js
setup.sql
```

## Puesta en marcha
1. Crea un proyecto gratis en https://supabase.com
2. SQL Editor → pega `setup.sql` → Run.
3. Project Settings → API: copia **Project URL** y la clave **anon/publishable**.
4. Pégalas en `js/config.js`.
5. (Para probar rápido) Authentication → Providers → Email → desactiva "Confirm email".
6. Authentication → URL Configuration: pon la URL de tu GitHub Pages como Site URL.
7. Sube a GitHub y activa Pages (Settings → Pages → rama main, carpeta root).

## Notas
- La clave anon es pública; la seguridad la dan las políticas RLS de `setup.sql`. Nunca uses `service_role` en el front.
- El modelo necesita WebGPU (Chrome/Edge de escritorio recientes).
- Los mensajes de contacto se ven en Supabase → Table Editor → `contacto`.
- Para probar en local usa un servidor (los módulos JS no funcionan con doble clic): `python3 -m http.server 8000` y abre http://localhost:8000

# Plataforma de alumnos MAPA

Sitio estático (HTML + JS) que usa Supabase para el acceso por correo, la base de datos y los archivos privados.

- `index.html`: vista de alumnos (su camino de 6 módulos, materiales y reportes personales).
- `admin.html`: panel de Alejandra (grupos, fechas, alumnos, materiales, egresados, automatizaciones).

Aquí solo vive el código. Los archivos del curso y los datos de alumnos están en Supabase, protegidos por reglas de seguridad (RLS):
cada alumno solo ve los módulos de su grupo cuya fecha ya llegó y sus propios reportes.

## Netlify

Sitio `mapa-alumnos`: Base directory vacío, Publish directory `plataforma`, sin comando de build. Rama de producción `plataforma`, borrador `borrador-alumnos`.
Borrador: https://borrador-alumnos--mapa-alumnos.netlify.app (branch deploy gratis). Publicada: https://mapa-alumnos.netlify.app (cada deploy = 15 créditos).

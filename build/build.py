# Genera las páginas internas de MAPA (HTML estático) con el mismo encabezado y pie.
# Uso: python3 build/build.py   (desde la carpeta pagina-web-mapa)
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WA = "https://wa.me/523331902968"
MAIL = "mapaorientacionvocacional@gmail.com"

NAV = [("talleres.html", "Jóvenes"), ("escuelas.html", "Escuelas"),
       ("sobre-alejandra.html", "Sobre Alejandra"), ("testimonios.html", "Testimonios")]

def head(title, desc):
    return f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="icon" href="img/mapa-icono.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700;1,9..40,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/mapa.css">
</head>
<body>
<a class="skip" href="#main">Saltar al contenido</a>
'''

def header(cur):
    li = "".join(f'<li><a href="{h}"{" aria-current=\"page\"" if h == cur else ""}>{t}</a></li>' for h, t in NAV)
    return f'''<header><div class="w"><nav aria-label="Principal">
  <a class="brand" href="index.html" aria-label="MAPA, inicio"><img src="img/mapa-logo.svg" alt="MAPA"><span>Un viaje hacia ti</span></a>
  <ul class="links" id="links">{li}</ul>
  <a class="btn navcta" href="contacto.html">Empieza tu viaje</a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="links"><span></span>Menú</button>
</nav></div></header>
<main id="main">
'''

FOOT = f'''</main>
<footer>
<div class="w cols">
  <div><img src="img/mapa-logo-blanco.svg" alt="MAPA"><div class="slog">MAPA · Un viaje hacia ti</div><p style="opacity:.85;margin-top:6px">Orientación vocacional con el Modelo MAPA. Desde Guadalajara, en línea para jóvenes de cualquier lugar.</p></div>
  <div><h3>El viaje</h3><ul><li><a href="talleres.html">Jóvenes</a></li><li><a href="escuelas.html">Escuelas</a></li><li><a href="sobre-alejandra.html">Sobre Alejandra</a></li><li><a href="testimonios.html">Testimonios</a></li><li><a href="contacto.html">Contacto</a></li></ul></div>
  <div class="fc"><h3>Contacto</h3><ul>
    <li><i aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/></svg></i><div><small>Correo electrónico</small><a href="mailto:mapaorientacionvocacional@gmail.com">mapaorientacionvocacional@gmail.com</a></div></li>
    <li><i aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" class="f"/></svg></i><div><small>Instagram</small><a href="https://www.instagram.com/mapaorientacionvocacional/" rel="noopener">@mapaorientacionvocacional</a></div></li>
    <li><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.4 18.6z"/><path d="M9.2 8.6c.3 2.6 2.3 4.9 5 5.4l1-1.2-1.6-.9-.8.7c-1-.4-1.8-1.2-2.2-2.2l.7-.8-.9-1.6z" class="f"/></svg></i><div><small>WhatsApp</small><a href="https://wa.me/523331902968" rel="noopener">33 3190 2968</a></div></li>
    <li><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg></i><div><small>Ubicación</small><span>Guadalajara, Jalisco · talleres en línea</span></div></li>
  </ul><a class="btn" href="contacto.html">Escríbeme</a></div>
</div>
<div class="w bot"><span>MAPA · Un viaje hacia ti</span><span>Aviso de privacidad</span></div>
</footer>
<script src="js/mapa.js"></script>
</body>
</html>
'''

# Sendero animado para la cabecera de cada página interna: cada página cuenta su propia historia
# Cada línea: d, inicio y fin (ms), opciones: cmp (la brújula la recorre), sun (termina en el sol),
# max (fracción que se dibuja), hd (punto que avanza), fade (ms en que se desvanece), pause "x,y,ms" (la brújula duda)
TRAILS = {
    # Sendero original (una sola ruta que la brújula recorre hasta el sol)
    "jovenes": dict(sx=520, sy=70, done=1800, lines=[dict(d="M20 230 C 90 140, 180 270, 260 200 S 360 90, 430 140 S 500 110, 520 70", t0=0, t1=3600, cmp=1, sun=1)]),
    "escuelas": dict(sx=520, sy=70, done=1800, lines=[dict(d="M20 260 C 140 260, 160 120, 250 140 S 380 260, 440 150 S 500 80, 520 70", t0=0, t1=3600, cmp=1, sun=1)]),
    "contacto": dict(sx=520, sy=70, done=1800, lines=[dict(d="M20 250 C 120 250, 140 170, 230 175 S 330 240, 400 160 S 470 60, 520 70", t0=0, t1=3600, cmp=1, sun=1)]),
    # Testimonios: varias brújulas suben, una tras otra; al alinearse se juntan en una y sale el sol
    "testimonios": dict(sx=270, sy=70, done=1500, lines=[
        dict(d="M90 276 L 90 198", st=(90, 296), t0=0, t1=1300, cm=0),
        dict(d="M210 276 L 210 198", st=(210, 296), t0=380, t1=1680, cm=1),
        dict(d="M330 276 L 330 198", st=(330, 296), t0=760, t1=2060, cm=2),
        dict(d="M450 276 L 450 198", st=(450, 296), t0=1140, t1=2440, cm=3),
    ]),
}

def trail(v):
    t = TRAILS[v]; sx, sy = t["sx"], t["sy"]
    masks, lines, cms = [], [], []
    for n, l in enumerate(t["lines"]):
        d = l["d"]; mid = f"tm{n}"
        masks.append(f'<mask id="{mid}" maskUnits="userSpaceOnUse"><path class="mask" d="{d}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/></mask>')
        att = f'data-t0="{l["t0"]}" data-t1="{l["t1"]}"'
        for k in ("cmp", "sun", "hd", "fade", "pause", "mx", "cm"):
            if k in l: att += f' data-{k}="{l[k]}"'
        x0, y0 = d.split()[0][1:], d.split()[1]
        if "st" in l: x0, y0 = l["st"]
        start = '' if v == "jovenes" and not l.get("cmp") else f'<circle class="start" cx="{x0}" cy="{y0}" r="7"/>'
        hd = '<circle class="hd" r="6"/>' if l.get("hd") else ''
        lines.append(f'<g class="ln" {att}><path class="path" d="{d}" mask="url(#{mid})"/>{start}{hd}</g>')
        if "cm" in l: cms.append(f'<image class="tcm" data-ln="{n}" href="img/mapa-brujula-marino.svg" width="64" height="64" x="0" y="0"/>')
    tcl = f' data-tcl="{t["tcl"]}"' if "tcl" in t else ''
    if "merge" in t: tcl += f' data-merge="{t["merge"]}"'
    tc = "".join(cms) if cms else f'<image class="tc" href="img/mapa-brujula-marino.svg" width="108" height="108" x="{sx-54}" y="{sy-54}"/>'
    return f'''<div class="trail t-{v}" aria-hidden="true" data-sx="{sx}" data-sy="{sy}" data-done="{t["done"]}"{tcl}>
<svg viewBox="0 0 560 300" preserveAspectRatio="xMidYMid meet"><defs>{"".join(masks)}</defs>
<g class="tsun2"><circle class="glow" cx="{sx}" cy="{sy}" r="84"/><circle cx="{sx}" cy="{sy}" r="64"/></g>
{"".join(lines)}
{tc}</svg></div>'''

def ph(eb, h1, p, v):
    if v == "alejandra":
        # Sin sendero: el nombre es el protagonista y el sol sale detrás del título
        return f'''<section class="ph ph-sol"><div class="psun" aria-hidden="true"><i></i></div><div class="w"><div><div class="eb">{eb}</div><h1>{h1}</h1><p>{p}</p></div></div></section>
'''
    return f'''<section class="ph"><div class="w"><div><div class="eb">{eb}</div><h1>{h1}</h1><p>{p}</p></div>{trail(v)}</div></section>
'''

def cta(h, p, btn="Escríbeme", href=WA):
    return f'''<div class="ctaw"><section class="cta"><div class="csun" aria-hidden="true"></div>
<div><h2>{h}</h2><p>{p}</p></div>
<div class="acts"><a class="btn bm" href="{href}" rel="noopener">{btn}</a><div class="sigc"><b>Alejandra Padilla</b><a href="{WA}" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.4 18.6z"/><path class="f" d="M9.2 8.6c.3 2.6 2.3 4.9 5 5.4l1-1.2-1.6-.9-.8.7c-1-.4-1.8-1.2-2.2-2.2l.7-.8-.9-1.6z"/></svg>33 3190 2968</a><a href="mailto:{MAIL}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/></svg>{MAIL}</a></div></div></section></div>
'''

def page(fn, title, desc, body, cur=None):
    open(os.path.join(ROOT, fn), "w").write(head(title, desc) + header(cur or fn) + body + FOOT)

# ---------------- MODELO MAPA ----------------
venn = '''<div class="venn venn2 venn3" aria-label="Diagrama del Modelo MAPA: cuatro círculos que se cruzan y en el centro tú y tu carrera"><svg viewBox="0 0 400 400">
<defs><clipPath id="vc-t"><circle cx="200" cy="120" r="110"/></clipPath><clipPath id="vc-r"><circle cx="280" cy="200" r="110"/></clipPath><clipPath id="vc-b"><circle cx="200" cy="280" r="110"/></clipPath><clipPath id="vc-l"><circle cx="120" cy="200" r="110"/></clipPath></defs>
<circle class="el" style="transition-delay:1.2s" cx="200" cy="120" r="110" fill="#009FE3"/>
<circle class="el" style="transition-delay:2.0s" cx="280" cy="200" r="110" fill="#2E2E80"/>
<circle class="el" style="transition-delay:2.8s" cx="120" cy="200" r="110" fill="#2E2E80"/>
<circle class="el" style="transition-delay:3.6s" cx="200" cy="280" r="110" fill="#009FE3"/>
<g clip-path="url(#vc-t)"><circle class="el" style="transition-delay:2.0s" cx="280" cy="200" r="110" fill="#0079B3"/></g>
<g clip-path="url(#vc-t)"><circle class="el" style="transition-delay:2.8s" cx="120" cy="200" r="110" fill="#0079B3"/></g>
<g clip-path="url(#vc-r)"><circle class="el" style="transition-delay:3.6s" cx="200" cy="280" r="110" fill="#0079B3"/></g>
<g clip-path="url(#vc-l)"><circle class="el" style="transition-delay:3.6s" cx="200" cy="280" r="110" fill="#0079B3"/></g>
<g class="lb" style="transition-delay:4.6s" fill="none" stroke="#FCF9F2" stroke-width="1.5"><circle cx="200" cy="120" r="110"/><circle cx="280" cy="200" r="110"/><circle cx="200" cy="280" r="110"/><circle cx="120" cy="200" r="110"/></g>
<circle class="flash" cx="200" cy="200" r="40" fill="#FFB81C"/>
<circle class="el" style="transition-delay:0s" cx="200" cy="200" r="40" fill="#FFB81C"/>
<g font-family="Montserrat,sans-serif" font-weight="800" fill="#fff" text-anchor="middle" font-size="14">
<text class="lb" style="transition-delay:1.6s" x="200" y="58">Habilidades</text>
<text class="lb" style="transition-delay:2.4s" x="334" y="205" font-size="13">Preferencias</text>
<text class="lb" style="transition-delay:4.0s" x="200" y="352">Trascendencia</text>
<text class="lb" style="transition-delay:3.2s" x="66" y="205">Sustento</text>
<text class="lb" style="transition-delay:.4s" x="200" y="198" font-size="16" fill="#2E2E80">Tú</text></g>
<g font-family="DM Sans,sans-serif" font-weight="700" fill="#fff" text-anchor="middle" font-size="12">
<text class="lb" style="transition-delay:.4s" x="200" y="214" fill="#2E2E80">tu carrera</text>
<text class="lb" style="transition-delay:5.0s" x="262" y="142">Pasión</text>
<text class="lb" style="transition-delay:5.6s" x="262" y="266">Vocación</text>
<text class="lb" style="transition-delay:5.9s" x="138" y="266">Misión</text>
<text class="lb" style="transition-delay:5.3s" x="138" y="142">Profesión</text></g>
</svg></div>'''

areas = [("Habilidades", "Lo que haces bien", "La capacidad de hacer algo con facilidad y bien. Algunas nacen contigo y otras se aprenden con práctica: por eso hablamos de talento en potencia."),
         ("Preferencias", "Lo que te gusta", "Todo aquello que disfrutas, en la escuela o fuera de ella. Tus pasatiempos también dan pistas."),
         ("Sustento", "Por lo que te pueden pagar", "Tu trabajo es valioso para otros y por eso puedes vivir de él. Revisamos cómo se mueve cada campo en el mercado real."),
         ("Trascendencia", "Lo que el mundo necesita", "La huella que quieres dejar. Dónde tu talento puede aliviar necesidades reales.")]
cross = [("Pasión", "Habilidades + preferencias", "Haces bien algo que disfrutas. Es el combustible para seguir."),
         ("Profesión u oficio", "Habilidades + sustento", "Lo que sabes hacer y alguien valora. Se aprende en la escuela o en la práctica."),
         ("Vocación", "Preferencias + trascendencia", "Del latín vocatio, “llamado”: aquello que te da sentido y satisfacción."),
         ("Misión", "Trascendencia + sustento", "Para qué haces lo que haces. Tu norte cuando toca decidir.")]
steps = [("Módulo 1", "Prepara tu mochila", "Cómo te sientes hoy ante la elección de carrera. Contestas el test OrientaT y el de estilos de aprendizaje, y lees el primer capítulo de “Hablando claro”, de Jack Welch.", "Antes de caminar, mira lo que ya traes."),
         ("Módulo 2", "Lee tu brújula", "Interpretas tus resultados: tus estilos de aprendizaje, lo que haces bien y lo que te gusta. Empiezas a llenar tu Modelo MAPA.", "Tu brújula ya apunta a algún lado. Aprende a leerla."),
         ("Módulo 3", "Explora el territorio", "Buscas carreras en la plataforma, conoces el Modelo del talento, escuchas a profesionistas invitados y revisas los 10 errores al elegir carrera.", "Ninguna carrera se conoce desde el folleto."),
         ("Módulo 4", "Traza tu ruta", "Completas tu Modelo MAPA, defines tu meta y armas tu plan de acción: el objetivo-resultado y los objetivos-proceso para llegar.", "Un objetivo es un sueño con piernas."),
         ("Módulo 5 + individual", "Comparte tu MAPA", "Presentas tu carrera elegida al grupo y la afinas en una sesión individual con Alejandra.", "Cuando lo dices en voz alta, se vuelve tuyo."),
         ("Módulo 6 · con tu familia", "Empieza el camino", "Le presentas tu MAPA a tu familia. Ellos conocen tu decisión y te acompañan en el arranque.", "Este no es el final del viaje. Es la salida.")]
errors = [("Acelerar la decisión", "Tómate tu tiempo para discernir."),
          ("Elegir sin información", "Investiga opciones y habla con quien trabaja en ese campo."),
          ("Elegir lo que está de moda", "Es una decisión para tu vida, no para la tendencia."),
          ("Elegir primero la universidad", "Primero el rumbo, después el vehículo."),
          ("Pensar solo en el dinero", "Cuenta lo económico, y también lo que anhelas."),
          ("Elegir por tradición familiar", "Escucha a tu familia, pero la decisión es tuya."),
          ("Hacer caso a los estereotipos", "“Te vas a morir de hambre” es un mito, no un dato."),
          ("Creer que es una decisión sin vuelta atrás", "Te puedes equivocar y ajustar el rumbo."),
          ("Ignorar quién eres", "Conoce tus intereses y tus áreas de crecimiento."),
          ("Ignorar el futuro", "Hagas lo que hagas, hazlo con pasión.")]
game = [
 ("Todos tus amigos ya eligieron carrera y tú todavía no.", "Elijo rápido cualquiera para no quedarme atrás.", "Me tomo el tiempo de explorar antes de decidir.", "Acelerar la decisión", "Tómate tu tiempo para discernir."),
 ("Solo conoces la carrera por el folleto de la universidad.", "Con eso me basta: se ve interesante.", "Investigo opciones y platico con alguien que trabaje en ese campo.", "Elegir sin información", "Investiga opciones y habla con quien trabaja en ese campo."),
 ("Todo el mundo habla de una carrera que está de moda.", "Si todos la eligen, debe ser buena para mí.", "Reviso si va con quién soy y con la vida que quiero.", "Elegir lo que está de moda", "Es una decisión para tu vida, no para la tendencia."),
 ("Tu universidad soñada está cerca de casa y tiene buen ambiente.", "Entro ahí y ya veré qué carrera estudio.", "Primero elijo carrera y después busco qué universidades la ofrecen.", "Elegir primero la universidad", "Primero el rumbo, después el vehículo."),
 ("Una carrera paga muy bien, pero no te emociona nada.", "Me voy por la que deja más dinero; lo demás no importa.", "Tomo en cuenta lo económico, y también lo que anhelo.", "Pensar solo en el dinero", "Cuenta lo económico, y también lo que anhelas."),
 ("En tu familia todos son médicos y esperan que tú también.", "Estudio medicina para no romper la tradición.", "Escucho a mi familia, pero la decisión es mía.", "Elegir por tradición familiar", "Escucha a tu familia, pero la decisión es tuya."),
 ("Te dicen: “con esa carrera te vas a morir de hambre”.", "Mejor la descarto; seguro tienen razón.", "Lo investigo: un estereotipo no es un dato.", "Hacer caso a los estereotipos", "“Te vas a morir de hambre” es un mito, no un dato."),
 ("Te da miedo equivocarte y arruinar tu vida.", "Me paralizo y pospongo la decisión.", "Elijo con información, y si me equivoco, ajusto el rumbo.", "Creer que es una decisión sin vuelta atrás", "Te puedes equivocar y ajustar el rumbo."),
 ("Un test te sugiere una carrera.", "La elijo sin pensarlo: el test ya decidió por mí.", "Lo cruzo con lo que me gusta, lo que hago bien y lo que quiero lograr.", "Ignorar quién eres", "Conoce tus intereses y tus áreas de crecimiento."),
 ("Solo piensas en lo que te gusta hoy.", "El futuro ya se verá; hoy decido por lo de hoy.", "Miro hacia dónde va cada campo, y lo que elija lo hago con pasión.", "Ignorar el futuro", "Hagas lo que hagas, hazlo con pasión."),
]



# Juego de los 10 errores (va en Jóvenes)
import json
GAME = '<section class="who3 sec" id="errores"><div class="w"><div class="eb">Juego · Para no perderte</div><h2 style="margin-top:10px">¿Esquivas los 10 errores al elegir carrera?</h2><p class="lead">Diez situaciones reales. En cada una elige qué harías y descubre si vas por buen rumbo.</p>'
GAME += '<div class="game" id="game" aria-live="polite"><noscript><ol class="errs">' + "".join(f'<li><div><b>{t}</b><span>{d}</span></div></li>' for t, d in errors) + '</ol></noscript></div>'
GAME += '<script type="application/json" id="game-data">' + json.dumps([dict(s=a, x=b, ok=c, e=d, tip=e) for a, b, c, d, e in game], ensure_ascii=False) + '</script>'
GAME += '</div></section>'

# ---------------- TALLERES ----------------
plans = [("Taller grupal en línea", "El más solicitado", "Viajas con un grupo de máximo 8 personas, para que nadie se quede atrás.",
          ["5 sesiones grupales en vivo de hora y media", "1 sesión individual con Alejandra (en línea o presencial)", "Sesión final con tu familia", "Duración: 6 semanas"], True),
         ("Taller individual", "A tu medida", "Todo el viaje uno a uno con Alejandra, a tu ritmo.",
          ["5 sesiones individuales para guiar las actividades de la semana", "1 sesión de análisis de carreras de hora y media", "Sesión final con tu familia", "Duración: 6 semanas, una sesión por semana"], False),
         ("Taller autodidáctico con acompañamiento", "Tú marcas el ritmo", "Avanzas por tu cuenta con los materiales y te acompañamos en los momentos clave.",
          ["Sesión de bienvenida personalizada", "5 módulos para trabajar por tu cuenta", "1 sesión individual y 1 sesión de cierre", "Sesión final con tu familia"], False)]
faq = [("¿Es un test que me dice qué estudiar?", "No. Usamos pruebas como el OrientaT y un test de estilos de aprendizaje, pero son solo una pieza. La decisión la construyes tú en seis semanas, con método, entrevistas con profesionistas y acompañamiento."),
       ("¿Y si me equivoco?", "Te puedes equivocar, y no pasa nada. Elegir carrera no es una decisión irremediable: es el primer tramo del camino. Lo que sí hace la diferencia es elegir con información y conociéndote."),
       ("¿Y si al final no me decido?", "El objetivo es que salgas con una carrera elegida y un plan de acción. Si todavía hay dudas, sales sabiendo exactamente qué explorar después, y la sesión individual sirve para afinarlo."),
       ("Me gusta todo, o no me gusta nada.", "Las dos tienen solución. El Modelo MAPA cruza lo que te gusta con lo que haces bien, lo que el mundo necesita y lo que te pueden pagar."),
       ("Soy mamá o papá: ¿cómo participo?", "Acompañando sin decidir en su lugar. Hay una sesión final con la familia donde tu hija/o te presenta su MAPA."),
       ("¿Es en línea? ¿Puedo tomarlo desde mi ciudad?", "Sí. Estoy en Guadalajara, pero los talleres son en línea y están abiertos a jóvenes de cualquier lugar. Si vives en Guadalajara, la sesión individual puede ser presencial."),
       ("¿Cuánto cuesta y cuándo empieza el próximo grupo?", "Escríbeme y te mando fechas y costos actualizados. Los grupos son de máximo 8 personas.")]
body = ph("Para jóvenes", "Elige cómo quieres <em>viajar</em>", "Todos los talleres siguen el Modelo MAPA. Cambia la compañía y el ritmo.", "jovenes")
body += '<section class="w sec"><div class="grid3" style="margin-top:0">'
for t, k, d, items, top in plans:
    body += f'<div class="box plan"><div>{"<span class=\"tag\">" + k + "</span>" if top else "<div class=\"k\">" + k + "</div>"}</div><h3 style="font-size:24px">{t}</h3><p>{d}</p><ul class="chk">' + "".join(f"<li>{x}</li>" for x in items) + f'</ul><a class="{"btn" if top else "btn2"}" href="contacto.html">Pide informes</a></div>'
body += '</div></section>'
body += '<section class="w sec vsec" style="padding-top:0"><div class="eb">El Modelo MAPA</div><h2>Tú eres el centro de tu decisión</h2><p class="lead">Lo que haces bien, lo que te mueve, lo que el mundo necesita y aquello por lo que alguien te pagará con gusto. En cualquier modalidad, descubres dónde se cruzan para ti.</p>' + venn + '</section>'
body += '<section class="dark sec"><div class="w two"><div><div class="eb">En todos los talleres</div><h2 style="margin-top:10px">Lo que siempre va en tu mochila</h2></div><ul class="chk">'
body += '<li>Test OrientaT con un año de acceso: reporte con gráficas, carreras sugeridas según tu perfil, comparativo de carreras y videos de entrevistas con profesionistas.</li>'
body += '<li>Test de estilos de aprendizaje con tus gráficas.</li><li>Seguimiento y revisión de tus tareas durante el viaje.</li><li>Chat grupal e individual para resolver tus dudas.</li><li>Sesión final con tu familia para presentar tu MAPA.</li></ul></div></section>'
body += GAME
body += '<section class="w sec"><div class="eb">Dudas del camino</div><h2 style="margin:10px 0 18px">Preguntas frecuentes</h2><div class="faq">'
body += "".join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in faq)
body += '</div></section>'
body += cta("¿Qué taller va contigo?", "Cuéntame en qué punto del camino estás y te recomiendo la opción que mejor te queda.")
page("talleres.html", "Jóvenes · MAPA", "Talleres de orientación vocacional MAPA: grupal en línea, individual y autodidáctico con acompañamiento.", body)

# ---------------- ESCUELAS ----------------
body = ph("Para escuelas", "Orientación vocacional con <em>método</em> para tus alumnos", "Dale a tus alumnos un método probado para elegir carrera con claridad, adaptable a tu calendario escolar.", "escuelas")
body += '<section class="w sec"><div class="eb">Lo que ofrecemos</div><h2 style="margin:10px 0 8px">Dos talleres para tu comunidad escolar</h2><div class="grid2">'
body += '<div class="box plan"><div class="k">Para alumnos</div><h3 style="font-size:24px">Taller para jóvenes preuniversitarios</h3><p>El viaje MAPA para tus grupos de preparatoria: cada alumno descubre lo que hace bien, lo que le mueve y hacia dónde quiere ir, y sale con su carrera elegida y un plan de acción.</p><a class="btn" href="contacto.html?soy=escuela">Pide informes</a></div>'
body += '<div class="box plan"><div class="k">Para mamás y papás</div><h3 style="font-size:24px">Taller para padres</h3><p>Herramientas para acompañar a sus hijas e hijos en la elección de carrera: cómo escuchar, cómo apoyar y cómo no decidir en su lugar.</p><a class="btn2" href="contacto.html?soy=escuela">Pide informes</a></div>'
body += '</div></section>'
body += '<section class="w sec two" style="padding-top:0"><div><div class="eb">Flexible para tu escuela</div><h2 style="margin:10px 0 16px">El Modelo MAPA, a tu medida</h2><p class="lead">Muchos alumnos que orientar y poco tiempo. Armamos el formato con lo que tu escuela necesita.</p></div><ul class="chk">'
body += '<li>Talleres para grupos, en línea o presenciales, adaptables a tu calendario escolar.</li><li>Tests de orientación vocacional y de estilos de aprendizaje para cada alumno.</li><li>Trabajo con el Modelo MAPA y plan de acción individual.</li><li>Entrevistas con profesionistas de distintos campos.</li><li>Opción de sesión con familias.</li></ul></section>'
body += '<section class="dark sec"><div class="w"><div class="eb">Por qué MAPA</div><h2 style="margin-top:10px">Método, experiencia y resultados que tus alumnos cuentan</h2><div class="grid3">'
body += '<div class="box"><div class="k">Experiencia</div><h3>35 años formando profesionistas</h3><p>En empresas trasnacionales, consultoría y como profesora en el Tec de Monterrey, la Ibero y el ITESO.</p></div>'
body += '<div class="box"><div class="k">Método propio</div><h3>El Modelo MAPA</h3><p>Habilidades, preferencias, sustento y trascendencia: un mapa que cada alumno llena con sus propios resultados.</p></div>'
body += '<div class="box"><div class="k">Resultados</div><h3>+22 grupos y +150 jóvenes</h3><p>Todos llegaron por recomendación de otros alumnos y sus familias.</p></div>'
body += '</div><p class="dnote">Los formatos, la duración y el número de alumnos por grupo se definen con cada institución, a la medida de tu calendario.</p></div></section>'
body += cta("Llévalo a tu escuela", "Platiquemos sobre tus alumnos, tus tiempos y lo que necesitas.", "Escríbele a Alejandra")
page("escuelas.html", "Escuelas · MAPA", "Talleres de orientación vocacional MAPA para escuelas: un método probado para que tus alumnos elijan carrera.", body)

# ---------------- SOBRE ALEJANDRA ----------------
form_items = ["Licenciatura en Relaciones Industriales, Ibero Torreón", "Maestría en Desarrollo Organizacional, Universidad de Monterrey",
              "Estudios de posgrado en Socioformación y Sociedad del Conocimiento", "Certificación Internacional en Coaching Ejecutivo y Alineación de Equipos, International Coaching Technologies y Tec de Monterrey",
              "Certificación como evaluadora y facilitadora de dinámicas de grupo, sistema Conocer (SEP)", "Diplomado en Calidad y Productividad, Tec de Monterrey",
              "Diplomado en Creación Literaria, Escuela de Escritores SOGEM"]
exp_items = ["16 años como ejecutiva de Recursos Humanos en la industria trasnacional (textil y automotriz)", "15 años como consultora en desarrollo organizacional en organizaciones industriales, educativas y gubernamentales",
             "Profesora de cátedra en el Tec de Monterrey, la Ibero y el ITESO", "25 años estudiando y practicando metodologías de aprendizaje participativo",
             "Coach de líderes y equipos de trabajo, y coach de orientación vocacional", "Autora del libro académico “Comunidades de aprendizaje” y coautora de “Somos otras”"]
name = '<span class="mapa-name" aria-label="María Alejandra Padilla Arizpe">' + "".join(f'<span class="wd" aria-hidden="true"><span class="ini {c}">{i}</span><span class="rest">{r}</span></span>' for i, r, c in [("M","aría","ci"),("A","lejandra","ci"),("P","adilla","ci"),("A","rizpe","ci")]) + '</span>'
body = ph("Quién te acompaña", name, "Fundadora y coach vocacional de MAPA. Mi vocación es enseñar.", "alejandra")
body += '<section class="w sec about"><div class="photo"><img src="img/alejandra-conferencia.jpg" alt="Alejandra Padilla en una conferencia en el Tec de Monterrey"></div><div class="story"><div class="eb">Mi historia</div><h2 style="margin:10px 0 18px">35 años viendo crecer a las personas</h2>'
body += '<p>Durante 35 años mi trabajo ha sido ver crecer a las personas. Fui ejecutiva de Recursos Humanos en empresas trasnacionales, luego consultora en desarrollo organizacional y profesora en el Tec de Monterrey, la Ibero y el ITESO. En todo ese tiempo vi a muchos profesionistas talentosos que nunca se preguntaron si estaban en el lugar correcto.</p>'
body += '<p>Al igual que un jardinero que cultiva sus plantas desde la semilla, mi objetivo siempre ha sido detectar talentos y nutrirlos para que florezcan en su máximo potencial.</p>'
body += '<p>En 2020, en plena pandemia, las mamás de los compañeros de escuela de mi hijo me pidieron ayuda: sus hijos tenían que elegir carrera y estaban perdidos. Así nació MAPA. Desde entonces he acompañado a más de 22 grupos y más de 150 jóvenes, y todos han llegado por recomendación.</p></div></section>'
body += '<section class="who3 sec"><div class="w"><p class="bigq"><span class="q">“</span>Mi misión es ayudarte a descubrir quién eres, qué te mueve y cómo convertirlo en una carrera significativa y sostenible.<span class="q">”</span></p></div></section>'
body += '<section class="w sec"><div class="eb">En acción</div><h2 style="margin:10px 0 22px">En el escenario, en el aula y con grupos</h2><div class="vidw"><video src="img/conferencia-tec.mp4" poster="img/conferencia-tec-poster.jpg" autoplay muted loop playsinline preload="metadata" aria-label="Video: Alejandra Padilla dando una conferencia ante un auditorio lleno en el Tec de Monterrey"></video></div><div class="pics4"><div class="rise"><img src="img/taller-mio.jpg" alt="Alejandra Padilla facilitando un taller de intervención participativa con un grupo grande" loading="lazy"></div><div class="rise"><img src="img/taller-mesas.jpg" alt="Alejandra Padilla guiando a un grupo en un taller de trabajo por mesas" loading="lazy"></div><div class="rise"><img src="img/alejandra-aula.jpg" alt="Alejandra Padilla dando una clase frente a una presentación" loading="lazy"></div><div class="rise"><img src="img/alejandra-pizarron.jpg" alt="Alejandra Padilla trabajando con un grupo frente a un pizarrón de vidrio" loading="lazy"></div></div></section>'
body += '<section class="w sec two" style="padding-top:0"><div><div class="eb">Formación</div><h2 style="margin:10px 0 18px">Lo que estudié</h2><ul class="cred">' + "".join(f"<li>{x}</li>" for x in form_items) + '</ul></div>'
body += '<div><div class="eb">Trayectoria</div><h2 style="margin:10px 0 18px">Lo que he hecho</h2><ul class="cred">' + "".join(f"<li>{x}</li>" for x in exp_items) + '</ul></div></section>'
body += '<section class="dark sec"><div class="w"><div class="eb">Cómo trabajo</div><h2 style="margin-top:10px">Mi enfoque</h2><p class="lead enf-l">Combino evaluación, experiencia y conversaciones significativas para acompañarte a tomar decisiones informadas, alineadas contigo y con el mundo que te rodea.</p><div class="grid4 enf">'
body += '<div class="box rise"><span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg></span><h3>Orientación basada en evidencia</h3><p>Uso herramientas psicométricas validadas y metodologías comprobadas.</p></div><div class="box rise"><span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg></span><h3>Visión del mundo profesional</h3><p>Conozco el mercado laboral, las competencias más valoradas y las trayectorias reales.</p></div><div class="box rise"><span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="8.5" cy="8" r="3.2"/><circle cx="16" cy="8" r="3.2"/><path d="M2.5 20c0-3.6 2.7-5.8 6-5.8s6 2.2 6 5.8M14.5 14.3c3.6-.4 7 1.6 7 5.7"/></svg></span><h3>Experiencia en organizaciones</h3><p>Más de tres décadas diseñando e implementando estrategias de talento, cultura y desarrollo.</p></div><div class="box rise"><span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg></span><h3>Acompañamiento humano</h3><p>Escucha activa, reflexión profunda y una guía clara en cada etapa del camino.</p></div></div></div></section>'
body += cta("¿Platicamos?", "Escríbeme y cuéntame en qué punto del camino estás.")
page("sobre-alejandra.html", "Sobre Alejandra · MAPA", "Alejandra Padilla, fundadora y coach vocacional de MAPA: 35 años formando profesionistas.", body)

# ---------------- TESTIMONIOS ----------------
tests = [("Emilio", "17 años", "Guadalajara", "Yo recomiendo este taller porque en verdad me fue de gran ayuda para poder aclarar mi mente y tener mayor certeza de qué quiero hacer con mi futuro. En verdad fue una guía y lo recomiendo a quien sea que no tenga claro qué hacer en su futuro."),
         ("Paula", "17 años", "Guadalajara", "Yo recomiendo este taller de orientación vocacional para las personas que buscan una guía y la receta para lograr su meta ideal, para encontrar reflejadas sus habilidades y preferencias en su futuro, en la carrera que elijan."),
         ("Yvette", "17 años", "Torreón", "Me gustaron los invitados a hablar al taller, al igual que las lecturas y videos que nos enseñaron. Lo que más me gustó fue que es un proceso didáctico y logré decidir en qué voy a estudiar."),
         ("Mariana", "18 años", "Torreón", "Yo recomiendo este taller porque en lo personal me ayudó a abrir los ojos, pero hacia dentro de mí, a saber identificar en qué soy realmente buena y qué puedo lograr. Todas mis expectativas se cumplieron y estoy muy contenta, ya que estoy más segura de a dónde quiero ir y el camino que necesito tomar para llegar.")]
body = ph("Voces del camino", "Lo que dicen quienes ya hicieron el <em>viaje</em>", "Jóvenes que ya eligieron su rumbo y te cuentan cómo les fue.", "testimonios")
body += '<section class="w sec"><div class="grid2" style="margin-top:0">'
body += "".join(f'<figure class="t rise"><div class="qm">“</div><p class="tq">{q}</p><figcaption class="wh"><div class="av">{n[0]}</div><div><b>{n}, {a}</b><small>{c}</small></div></figcaption></figure>' for n, a, c, q in tests)
body += '</div></section>'
body += cta("¿Ya hiciste el viaje?", "Nos encantaría leer cómo te fue. Y si apenas vas a empezar, escríbenos.")
page("testimonios.html", "Testimonios · MAPA", "Testimonios de jóvenes que eligieron carrera con el taller de orientación vocacional MAPA.", body)

# ---------------- CONTACTO ----------------
body = ph("Contacto", "Platiquemos sobre tu <em>camino</em>", "Cuéntanos en qué punto del camino estás. Alejandra te escribe pronto.", "contacto")
body += f'''<section class="w sec two"><div><div class="eb">Escríbenos</div><h2 style="margin:10px 0 14px">La forma más rápida es WhatsApp</h2>
<p>Te contestamos con las fechas del próximo grupo y la opción que mejor te queda.</p>
<div class="chan"><a href="{WA}" rel="noopener"><span class="i">W</span><div><b>Escríbele a Alejandra</b><span>WhatsApp 33 3190 2968</span></div></a>
<a href="mailto:{MAIL}"><span class="i">@</span><div><b>Correo</b><span>{MAIL}</span></div></a></div></div>
<form class="f" id="form" name="contacto" method="POST" data-netlify="true" netlify-honeypot="bot-field" action="gracias.html" novalidate>
<input type="hidden" name="form-name" value="contacto"><p hidden><label>No llenar <input name="bot-field"></label></p>
<div class="row"><label data-req>¿Cómo te llamas?<input name="nombre" autocomplete="name"><span class="err">Nos falta este dato para poder contestarte</span></label>
<label data-req>Tu correo<input name="correo" type="email" autocomplete="email"><span class="err">Nos falta este dato para poder contestarte</span></label></div>
<div class="row"><label>WhatsApp (opcional)<input name="whatsapp" type="tel" autocomplete="tel"></label>
<label>Escribo como<select id="soy" name="soy"><option value="estudiante">Estudiante</option><option value="familia">Mamá o papá</option><option value="escuela">Escuela</option></select></label></div>
<label data-req>Cuéntanos en qué punto del camino estás<textarea name="mensaje"></textarea><span class="err">Nos falta este dato para poder contestarte</span></label>
<button class="btn" type="submit" style="justify-self:start">Enviar mensaje</button>
<div class="ok" id="ok" hidden>Listo, ya recibimos tu mensaje. Alejandra te escribe pronto. (En esta vista previa el formulario todavía no envía.)</div>
</form></section>
'''
page("contacto.html", "Contacto · MAPA", "Escríbele a Alejandra por WhatsApp o correo para conocer el próximo grupo de orientación vocacional MAPA.", body)

# ---------------- GRACIAS y 404 ----------------
body = '<section class="w sec nf"><div><div class="eb">Mensaje enviado</div><h1 style="font-weight:800;font-size:clamp(34px,4.6vw,56px);line-height:1.05;margin:12px 0 16px">Listo, ya recibimos tu mensaje.</h1><p class="lead">Alejandra te escribe pronto. Mientras, puedes conocer el camino.</p><p style="margin-top:24px"><a class="btn" href="index.html#viaje">Conoce el camino</a></p></div></section>'
page("gracias.html", "Gracias · MAPA", "Mensaje recibido.", body, cur="")
body = '<section class="w sec nf"><div><div class="eb">Página no encontrada</div><h1 style="font-weight:800;font-size:clamp(34px,4.6vw,56px);line-height:1.05;margin:12px 0 16px">Parece que este sendero no lleva a ningún lado.</h1><p class="lead">Regresa al inicio y retoma el camino.</p><p style="margin-top:24px"><a class="btn" href="index.html">Regresa al inicio</a></p></div></section>'
page("404.html", "Página no encontrada · MAPA", "Este sendero no lleva a ningún lado.", body, cur="")
print("ok")

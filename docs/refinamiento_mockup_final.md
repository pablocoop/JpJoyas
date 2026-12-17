# Refinamiento del mockup final según el plan de implementación

Fuente: `slices/plan_implementacion_mockup_final.md` (v3.1, §2.4 decisiones D-1 a D-13) y `slices/bitacora_slices2-3.md` (§8 y §11.2). Base: `prop13/mockup_final.html`. Resultado: `prop14/mockup_final.html`.

## Puntos del mockup descartados o cambiados por el plan, y cómo quedan

| Decisión | Qué decía el mockup | Cómo queda en prop14 |
|---|---|---|
| D-1 / S2-D23 | Tipo «Dijes» aparte; 6 categorías sin hilo rojo | 6 tipos: Anillos, Cadenas, Aros, Pulseras, Colgantes y Pulseras de hilo rojo (ficha «Hilo rojo», arte nuevo). Los dijes pasan a ser modelos de Colgantes. Vitrina: Todas + 6 fichas |
| D-2 / S2-D22 | Tonos (925, 950, oro, oxidada) en el arte, en Elegir y en «Ver en otro tono» | Sin tono en toda la interfaz. El arte usa siempre la paleta de plata |
| D-3 | «Se fabrica a pedido en 5 a 7 días» | Eliminado |
| D-5 / S2-D25 | Etiquetas «Más pedido», «Nuevo» y «Grabable» | Solo «Más pedido» y «Nuevo» (las fija el admin con `highlight`) |
| D-6 / S2-D24 | Grabado en Elegir, en placas y esclavas, y etiqueta «Grabable» | Eliminado (queda como mejora propuesta) |
| D-7 / S3-D05 | Perfil con teléfono, comuna, talla y avisos editables | Nombre y correo editables; el resto en un bloque deshabilitado «Disponible pronto» |
| D-8 | Lead de Vitrina con «tipo y tono» | «Filtra por tipo, ordena por precio y toca cualquier joya para verla de cerca.» |
| D-10 | Conteos escritos a mano («28 joyas · 6 categorías», «4 pasos · con grabado») | Conteos calculados desde los datos («32 joyas · 6 tipos», «4 artículos», «3 pasos») |
| D-11 | Panel «Notas de la propuesta» | Eliminado |
| D-12 | Enlaces de WhatsApp y redes a `#` | WhatsApp `wa.me/message/RCSEZTH4EZGMA1` (sin mensaje prellenado), Instagram y Facebook reales, tomados de `social-links.tsx` |
| D-13 | Elegir en cuatro pasos (con tono); vacío «Quitar el tono y el modelo» | Tres pasos: qué buscas, modelo y presupuesto. Título «Encuentra tu joya en tres pasos». El paso de modelo admite selección múltiple con un chip «Todos» (marcar todos uno a uno vuelve a «Todos»). Vacío «Ver todos los modelos» (o «Quitar el límite de precio» si no hay modelos marcados) |
| Plan §3 | Sin códigos de joya | Códigos ANI001, CAD001, ARO001, PUL001, COL001, PHR001… en la vista rápida, en Mi lista y en el buscador. La búsqueda acepta nombre, modelo, tipo y código, y «pul1» encuentra PUL001 |
| UI-20 | Tarjeta con «Plata 925» bajo el nombre | Tarjeta con tipo y modelo («Anillo · Solitario») |
| S2-D20 | — | `#presentacion` abre Mi historia |
| Servicios | Textos resumidos | Textos reales de `features/home/services.ts` |

## Pendientes que el mockup no resuelve (siguen abiertos en el plan)

- D-4: lista real de modelos por tipo (los del mockup son de ejemplo).
- D-9: ubicación del texto de «Presentación».
- D-12: número de WhatsApp para poder prellenar la lista; mientras tanto, Mi lista pide incluir los códigos en el mensaje.

## Corrección de paso

En prop13, tocar una opción de Elegir también giraba la gema: el clic de las flechas de la barra (`[data-step]`) capturaba los pasos del buscador, que usan el mismo atributo. Ahora solo responde a los botones de la barra. Conviene evitar el mismo choque de nombres en React.

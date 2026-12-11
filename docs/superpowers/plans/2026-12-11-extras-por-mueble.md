# Ventana de extras por secciones (v194) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que la ventana de extras de cada mueble salga agrupada en secciones plegables, en orden lógico, solo con lo que encaja en ese mueble y en el cajón del grupo, con los subextras bajo su extra.

**Architecture:** Todo en `index.html` (la app es un solo archivo, se sigue así). Tres piezas puras y probables por separado: clasificar un extra en su sección, montar las secciones de un mueble y pintar la ventana. `confirmExtras` y `_finishAdd` no cambian: siguen leyendo `data-i` sobre `_pendL.exs`.

**Tech Stack:** JavaScript sin build (ES5 en index.html), pruebas con playwright-core (`pruebas/utiles.js`: `app`, `correr`, `afirma`).

**Spec:** `docs/superpowers/specs/2026-12-11-extras-por-mueble-design.md`

## Global Constraints

- Precios, márgenes y lo que se guarda en `l.extras` no cambian: los totales de los presupuestos de referencia (`test_motor*`, `test_*totales*`) deben dar lo mismo.
- Del cajón del grupo solo dependen el cajón interior, los separadores y los accesorios de marca; con Uniset no sale cajón interior.
- Nada desaparece: lo que no encaja se ve en «Ver también lo que no encaja», atenuado y con su motivo.
- Textos en español y para el usuario, sin siglas internas; móvil a 390 px sin desbordes.
- Versión `v194` en `id="APPVER"`, caché `cocinas-v76` en `sw.js`; commit y push solo con el «sí» del usuario.

## Review Focus

- Mueble con 0 extras que encajen pero alguno en «no encaja» → la ventana se abre igual (antes se añadía sin preguntar); si tampoco hay nada en «no encaja», se añade directo como ahora.
- Editar extras de una línea ya hecha (`editExtrasLinea`) → misma ventana y mismas secciones; las casillas empiezan vacías (se suman, no se reemplazan).
- Extras con número (cajón interior, push, escuadras: `_extraVariasUd`) → siguen con campo numérico 0-9 dentro de su sección.
- Desmarcar el padre de un subextra ya marcado → el subextra se desmarca y queda desactivado (no se añade huérfano).
- Extra que no casa con ninguna regla de sección → va a «Más», nunca se pierde.

---

### Task 1: Sección de cada extra

**Files:**
- Modify: `C:\proyectos\cocinas\index.html` (junto a `FOTO_EXTRAS`, ~línea 5040)
- Test: `pruebas/test_extras_secciones_v194.js`

**Interfaces:**
- Produces: `SECCIONES_EXTRA` = array ordenado de `[clave, título]`: `['cajon','El cajón'], ['organizar','Organizar cajones'], ['basura','Basura'], ['puerta','Bajo fregadero y puertas'], ['frontal','Extraíbles frontales'], ['rincon','Rincones'], ['alto','Altos'], ['columna','Columnas'], ['abatible','Abatibles'], ['campana','Campana y microondas'], ['mas','Más']`.
- Produces: `seccionExtra(ex) -> string` (clave de `SECCIONES_EXTRA`); mira `ex.n`, `ex.catm`, `ex.cond`, `ex.m`, `ex.mo`, `ex.herr`.

- [ ] **Step 1: Prueba que falla** `seccionCadaExtra`: en la app, `seccionExtra` da:
  `{n:'CAJÓN INTERIOR'}`→`cajon`; `{n:'INCREMENTO CAJÓN CON LED'}`→`cajon`; `{n:'CUBERTERO MURANO M60',catm:'interior',cond:'cajones'}`→`organizar`; `{n:'SOPORTE ESPECIAS',cond:'cajones'}`→`organizar`; `{n:'AXISPACE 600 - PARA CAJÓN',catm:'cubos'}`→`basura`; `{n:'CUBO PUERTA - 2X30L',catm:'cubos',cond:'puerta'}`→`basura`; `{n:'BANDEJA FONDO FREGADERO',cond:'puerta'}`→`puerta`; `{n:'BOTELLERO FRONTAL CLASSIC M15',cond:'frontal'}`→`frontal`; `{n:'HIDDEN CORNER',mo:'RINCÓN CIEGO'}`→`rincon`; `{n:'ESCURREPLATOS INOX',cond:'alto'}`→`alto`; `{n:'COLUMNA DESPENSERO COMPACT M30 ALTO 120-160',cond:'columna'}`→`columna`; `{n:'FREEFOLD',m:'ABATIBLE'}`→`abatible`; `{n:'PROTECTOR COSTADO 23'}`→`campana`; `{n:'MARCO MICROONDAS - INOX',cond:'microondas'}`→`campana`; `{n:'REJILLA VENTILACIÓN'}`→`mas`; y que todo `ST.exm` da una clave de `SECCIONES_EXTRA`.
- [ ] **Step 2:** `node test_extras_secciones_v194.js seccion` → FALLA («seccionExtra is not defined»).
- [ ] **Step 3:** Implementar `SECCIONES_EXTRA` y `seccionExtra` con una tabla de reglas `[regex nombre, clave, condición opcional]` (como `FOTO_EXTRAS`: gana la primera); los herrajes de `extrasCajon` (`ex.herr`) van a `cajon`.
- [ ] **Step 4:** La prueba pasa.

### Task 2: Secciones de un mueble (qué encaja, orden, repetidos, subextras, gama)

**Files:**
- Modify: `index.html` (junto a `extrasOfrecidos`, ~línea 2114)
- Test: `pruebas/test_extras_secciones_v194.js`

**Interfaces:**
- Consumes: `seccionExtra`, `SECCIONES_EXTRA`, `extrasOfrecidos(m, mo, med, g)`, `extrasCajon(nombre, g)`, `herrSel(g)`.
- Produces: `extrasPorSecciones(m, mo, med, g) -> {exs: Array<extra>, secciones: Array<{k, titulo, items: Array<{i, padre: number|null}>}>, noEncaja: Array<{i, motivo: string}>}`. `exs` es la lista plana que se guarda en `_pendL.exs` (los `i` apuntan a ella; los de `noEncaja` van al final).

- [ ] **Step 1: Pruebas que fallan**
  - `ordenYSecciones`: para `BAJO 1 GAVETERO 2 CACEROLEROS 60` (grupo con cajón Atira) las claves salen en el orden de `SECCIONES_EXTRA`, sin secciones vacías, y en `organizar` el primer cubertero es uno de 60.
  - `repetidosPorAncho`: en `BAJO 4 GAVETEROS 60` sale un solo «CUBERTERO GRIS» (el de 60) y ninguno de 70/80.
  - `cajonSegunGama`: con cajón Atira hay un item de `cajon` cuyo nombre contiene «Atira»; con Uniset ninguno contiene «CAJÓN INTERIOR».
  - `subextras`: en `COLUMNA 220-240 1 PUERTA 60` los cuberteros/organizadores tienen `padre` = índice del cajón interior; en `BAJO 4 GAVETEROS 60`, `padre === null`; una bandeja escurreaguas en `ALTO … 80` tiene de padre un escurreplatos.
  - `noEncajaConMotivo`: en `BAJO 4 GAVETEROS 60`, `noEncaja` incluye el «CUBERTERO GRIS» de 80 con motivo `'es para muebles de 80 cm'`.
- [ ] **Step 2:** `node test_extras_secciones_v194.js` → FALLAN las 5.
- [ ] **Step 3:** Implementar `extrasPorSecciones`. Reglas: parte de `extrasOfrecidos` + `extrasCajon` (como `_addLineMueble`); con Uniset quita los `CAJÓN INTERIOR` genéricos; repetidos = mismo `n` sin la medida, se queda el de `med` igual al del mueble; subextras: `organizar` cuelga del primer item de `cajon` cuyo nombre tenga «INTERIOR» si el modelo no tiene `GAVETERO|CACEROLERO|GAVETA`, escurreaguas cuelga del primer escurreplatos; orden dentro de sección: ancho exacto primero, luego `extraEffectivePrice` ascendente. `noEncaja`: los de `ST.exm` de las mismas secciones que solo fallan por medida (motivo `'es para muebles de X cm'`) o por gama (motivo `'es para el cajón <HERR_NOMBRES>'`).
- [ ] **Step 4:** Las 5 pasan.

### Task 3: La ventana

**Files:**
- Modify: `index.html` `_mostrarVentanaExtras` (~3292), `_addLineMueble` y `editExtrasLinea` (usan `extrasPorSecciones` para `_pendL.exs`), CSS junto a `.cajcmp`.
- Test: `pruebas/test_extras_secciones_v194.js`

**Interfaces:**
- Consumes: `extrasPorSecciones`, `_descExtraHtml(n, cat, cod)`, `_extraVariasUd`, `extraEffectivePrice`, `confirmExtras` (sin cambios: lee `#EXMOD-LIST input[data-i]`).
- Produces: en `#EXMOD-LIST`, un `<details class="exsec" data-k="<clave>">` por sección (`<summary>` con título y nº), filas `.exfila` con `data-padre` si son subextras (sangradas y `disabled` hasta marcar el padre), pie `#EXMOD-TOT` con «Total extras: +X €», y un botón «Ver también lo que no encaja (N)» que muestra `.exsec-no` atenuado con el motivo.

- [ ] **Step 1: Pruebas que fallan**
  - `ventanaPorSecciones`: añadir `BAJO 1 GAVETERO 2 CACEROLEROS 60` abre `#EXMOD` con `details.exsec` en el orden de `SECCIONES_EXTRA`; abiertas solo `cajon` y la primera con algo; marcar un extra pone el total > 0; «Añadir con extras» deja en la línea los mismos `extras` (nombre y precio) que daba la versión anterior para ese extra.
  - `subextraSeActiva`: en `COLUMNA 220-240 1 PUERTA 60` un cubertero está `disabled`; al marcar el cajón interior se activa; al desmarcarlo se desmarca y desactiva.
  - `verTambien`: el botón enseña los de `noEncaja` con su motivo; marcar uno y añadir lo guarda.
  - `editarLineaHecha`: `editExtrasLinea` abre la misma ventana y suma los nuevos a los que ya tenía.
  - `movilSinDesbordes`: a 390×844, `#EXMOD` > div no tiene `scrollWidth > clientWidth` y los botones del pie se ven.
- [ ] **Step 2:** FALLAN.
- [ ] **Step 3:** Implementar el pintado; reutilizar el precio con `(diferencia)` / Freefold como hoy; foto con `_descExtraHtml`.
- [ ] **Step 4:** Pasan.

### Task 4: Comprobar todo y publicar

**Files:**
- Modify: `index.html` (`APPVER` v194), `sw.js` (`cocinas-v76`), `guia-uso.html` (párrafo de la ventana de extras).

- [ ] **Step 1:** Todas las pruebas en segundo plano (comando de la skill `publicar-app`); pasa si todas dan 0 fallos (o «N bien, 0 mal» / «todo bien» / «OK»), en especial las de totales.
- [ ] **Step 2:** Capturas de la ventana en móvil (390) y escritorio, mirarlas.
- [ ] **Step 3:** Enseñar al usuario y, con su «sí», commit y push: `v194: ventana de extras por secciones…`.

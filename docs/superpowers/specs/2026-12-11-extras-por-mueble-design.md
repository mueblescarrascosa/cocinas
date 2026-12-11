# Ventana de extras de cada mueble, ordenada y por secciones (Presupuestos v194)

## Para qué
Al añadir un mueble (o al tocar «extras» en una línea ya hecha) sale ahora una tabla plana con todo lo que le cabe:
en una cajonera de 60 aparecen mezclados 30-40 extras (cuberteros de varios proveedores, cubos, organizadores, cajón con
LED, cajones interiores…). El usuario quiere encontrar lo que busca rápido: extras **agrupados por tipo, en un orden
lógico, solo en los muebles donde tienen sentido**, los del cajón **según el cajón del grupo**, y los **subextras** solo
cuando hay donde ponerlos.

## Decidido con el usuario
- Del tipo de cajón del grupo (Uniset, Evobox, Atira, Avantech) solo dependen el cajón interior, los separadores y los
  accesorios de esa marca. Cuberteros y organizadores recortables valen para cualquier cajón. Con Uniset no hay cajón interior.
- Ventana de una sola pantalla con secciones plegables por tipo (opción A), con foto, y los subextras sangrados bajo su extra.

## Cómo se verá
```
Bajo 1 gavetero 2 caceroleros 60 · cajón Atira antracita           [Ver también lo que no encaja]
▾ El cajón
   [ ] Cajón interior Atira 60 (para el cacerolero)    +38 €  ×[0-2]
   [ ] Cajón con LED                                     +55 €
▾ Organizar cajones          (cuberteros de 60 primero)
   [ ] Cubertero Murano M60          📷                  +24 €
   [ ] Portacuchillos Haya Colombo   📷                  +18 €
▾ Basura (en el cacerolero de 60)
   [ ] Axispace 600                  📷                  +62 €
   [ ] Metropolis 600 H220           📷                  +45 €
▸ Más (2)                                               (plegada: lo que encaja pero se usa poco)
                                                         Total extras: +0,00 €   [Sin extras] [Añadir]
```
En el móvil (390 px) cada fila es una tarjeta: foto, nombre y precio a la izquierda, casilla o número a la derecha.

## Secciones y orden (de lo que cambia el mueble a lo que va dentro)
1. **El cajón**: cajón interior de la marca del grupo, cajón con LED, «LED y 2 cajones interiores», interior antracita/varillas.
2. **Organizar cajones**: cuberteros (primero los del ancho del mueble), luego organizadores (especias, cuchillos, rollos, platos, gavetas, bandejas).
3. **Basura**: cubos de cajón (en caceroleros, por ancho) o cubos de puerta (bajos con puerta, por ancho mínimo).
4. **Bajo fregadero y puertas**: bandeja de fondo, cesto bajo fregadero, soporte de paños, limpieza, bombona/carrito de butano.
5. **Extraíbles frontales** (bajos de 15 a 45): botelleros, paneros, cestos y bandejas multiusos.
6. **Rincones**: Rincomatic, Hidden Corner, bandejas giratorias y semicirculares.
7. **Altos**: escurreplatos, bandeja escurreaguas, soportes de copas.
8. **Columnas**: despenseros, cajón interior.
9. **Abatibles**: Freespace, Freefold, Freeslide, Freeswing.
10. **Campana y microondas**: protectores de costado, campana integrable, marco de microondas.
Una sección sin nada que ofrecer no sale. Las secciones con algo marcado o con el extra «estrella» del mueble salen abiertas;
el resto, plegadas con su número de extras. Dentro de cada sección: primero lo del ancho exacto del mueble, luego por precio.

## Reglas de «dónde sale» (lo que ya hace `_applicableExtrasBase` y lo que se añade)
- Se mantienen las reglas actuales (`cond`, `m/mo/med`, `min/max`, excepciones del editor).
- **Subextras**: cubertero y organizadores de cajón solo si el mueble tiene gavetero o se marca un cajón interior (aparecen
  sangrados bajo «Cajón interior» y se activan al marcarlo); bandeja escurreaguas solo si se marca un escurreplatos;
  cubo de cajón solo si hay cacerolero del ancho del cubo.
- **Por cajón del grupo**: el cajón interior y los accesorios de marca salen solo los de la gama elegida; con Uniset, ninguno.
- **Repetidos**: el mismo producto en varios anchos sale una vez, con la medida del mueble; si no hay de esa medida, no sale.
- «Ver también lo que no encaja» enseña el resto (atenuado y con el motivo, p. ej. «es para cajones de 90»), por si hace falta forzar uno.

## Lo que no cambia (anti-objetivos)
- Los precios, márgenes y lo que se guarda en cada línea (`l.extras`) son exactamente los de ahora: solo cambia cómo se elige.
- Presupuestos ya hechos se abren igual. Nada desaparece de la app: lo que no encaja sigue a mano en «Ver también…».
- No se tocan el PDF ni la ficha de taller.

## Construcción (lo que queda al que lo hace)
- Clasificación: una tabla `SECCION_EXTRA` [regex de nombre/cat → sección y orden] junto a `FOTO_EXTRAS`, con pruebas.
- `_mostrarVentanaExtras` pasa a pintar secciones; `confirmExtras` lee igual las casillas (`data-i`).
- Pruebas nuevas en `pruebas/test_extras_secciones_v194.js`: secciones y orden por tipo de mueble, subextras que se activan,
  cajón interior según gama (y ninguno con Uniset), repetidos por ancho, «ver también», móvil sin desbordes; y que los
  totales de todos los presupuestos de referencia no cambian.

# Estrellas del Balón

Juego de fútbol arcade 3D, cuatro contra cuatro, en un estadio nocturno lleno de público. Usa Three.js r149 desde CDN y no necesita compilación.

## Qué incluye

- **Seis estrellas originales** con estadísticas (velocidad, tiro, regate, defensa), regates propios y un especial cada una: Estela Relámpago, Disparo Tifón, Danza Fantasma, Pisotón Sísmico, Volea Fénix y Paso Sombra.
- **Modelos articulados hechos a mano**, con 15 huesos por jugador y estos detalles:
  - camiseta con dorsal, cuello, franjas y escudo;
  - botas con suela y cordones;
  - manos, o guantes en el caso de los porteros;
  - cara con ojos, cejas, nariz y boca;
  - seis peinados distintos.
- **Animaciones por fotogramas clave**, mezcladas con un ciclo de carrera procedural que se inclina en las curvas y al acelerar:
  - golpeo, pase, volea de chilena, cabezazo y entrada;
  - barrida, caída y tropiezo;
  - regates: ruleta, elástica, sombrero y bicicleta;
  - pisotón y saque del portero;
  - estiradas del portero;
  - una celebración propia para cada estrella, y gestos de lamento para el equipo que encaja.
- **Tres cámaras**, que se cambian con la tecla `C`, el botón de cámara o el menú:
  - TV;
  - tercera persona, detrás de tu jugador;
  - primera persona, desde sus ojos.
  - En tercera y primera persona puedes girar la vista arrastrando con el ratón o el dedo, y acercar o alejar con la rueda. La vista vuelve sola detrás del jugador.
- **Estadio completo**:
  - gradas de dos pisos con techo y focos;
  - casi 5.000 aficionados animados que saltan, levantan los brazos y hacen la ola;
  - vallas LED con mensajes y dos videomarcadores;
  - redes que se deforman cuando entra el balón;
  - banderines, banquillos, túnel, cámaras de TV y fotógrafos;
  - una ciudad de fondo.
- **Colisiones**:
  - choques entre jugadores con empuje según la masa, y tropiezos en los choques fuertes;
  - balón contra el cuerpo y la cabeza, con bloqueos y cabezazos automáticos;
  - postes, larguero, red y vallas.
- **Árbitro animado** que sigue el juego, pita el saque y el final, y señala el centro tras cada gol. Es un obstáculo más: el balón rebota en él y los jugadores pueden arrollarlo.
- **Repetición** de cada gol a cámara lenta, con planos cinematográficos (se salta con cualquier botón).
- **Radar** del campo y efectos especiales: estelas de fantasmas, rayos, ondas de choque, cámara lenta y confeti.
- **Tres skins por personaje**, que se desbloquean con las monedas ganadas en los partidos (se guardan en el navegador).
- **Teclado y controles táctiles**.

Abre `index.html` en un navegador para jugar.

## Controles

| Acción | Tecla |
| --- | --- |
| Moverse (en 3.ª y 1.ª persona, arriba es hacia delante) | WASD o flechas |
| Sprint | Shift |
| Tiro (mantén para cargar) / entrada | Espacio |
| Pase / cambiar jugador | E |
| Regate / barrida | Q |
| Especial | F |
| Cambiar cámara | C |
| Girar la cámara / zoom | Arrastrar con el ratón o el dedo / rueda |
| Pausa | P o Esc |

## Código

| Archivo | Contenido |
| --- | --- |
| `js/core.js` | Motor: render, luces, partículas y sonido sintetizado |
| `js/models.js` | Modelos de los jugadores, esqueleto, poses y clips de animación |
| `js/stadium.js` | Estadio, público, redes, vallas LED y videomarcadores |
| `js/game.js` | Reglas, IA, física del balón, colisiones, cámaras, repeticiones y menú |

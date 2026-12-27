# Rad-Play — Hub de Simulación y Gamificación en Imagenología

Suite interactiva de minijuegos, simuladores y herramientas educativas en HTML5 enfocadas en radiología, imagenología y seguridad clínica.

## Contenido del repositorio

- **`index.html`**: Portal principal (*Rad-Play Launcher*) con catálogo filtrable por categorías, búsqueda y acceso directo a todos los títulos.
- **60 minijuegos, simuladores y herramientas HTML5**: Archivos `.html` autocontenidos ubicados en la raíz del repositorio (para mantener intactas las rutas relativas desde `index.html`).
- **`Iniciar_Juegos.bat`**: Lanzador rápido para abrir `index.html` directamente en Windows.

## Cómo ejecutarlo localmente

1. **Abrir directamente en el navegador**: Haz doble clic en `index.html` (o en `Iniciar_Juegos.bat` si estás en Windows).
2. **Servidor local (recomendado para desarrollo)**:
   ```bash
   python3 -m http.server 8000
   ```
   Luego abre `http://localhost:8000` en tu navegador.

## Cómo agregar nuevos minijuegos

1. Coloca el nuevo archivo `<nombre_del_juego>.html` en la raíz del repositorio.
2. Registra una nueva entrada dentro del arreglo `GAMES_DATABASE` en `index.html` indicando su título, categoría, descripción y el campo `file: "<nombre_del_juego>.html"`.

# Flujo - Puzzle de Conexiones

¡Bienvenido a **Flujo**! Un juego de puzzles infinitamente generable donde debes conectar un punto de origen con un destino rotando piezas en un tablero.

## 🌟 Características Principales

- 🧩 **Generación Aleatoria y Resoluble:** Utiliza un algoritmo determinista ("Path & Scramble") basado en una semilla (RNG) para garantizar que todo tablero creado siempre tenga solución.
- 🎨 **Múltiples Temas:** Cuenta con estilos visuales y misiones intercambiables sin alterar la lógica base (Ej: Acueducto Romano, Zapatero, Ciberespacial, Raíces del bosque).
- ⚙️ **Dificultad Dinámica:** Soporta tableros configurables (Fácil 5x5, Difícil 8x8).
- ⌨️ **Accesibilidad:** Controles por ratón, toque y teclado (flechas direccionales para mover un cursor selector, Barra Espaciadora o Enter para rotar). Además, cuenta con trampas de foco en la interfaz de React.
- 🏗️ **Arquitectura Desacoplada:** 
  - **Lógica Pura:** Escrita en TypeScript independiente de la vista (`puzzle-engine.ts`).
  - **Renderizado Visual:** Manejado óptimamente por Phaser 3 (`PuzzleScene.ts`).
  - **Interfaz de Usuario:** Gestionada por React 18, Tailwind CSS v4 y componentes Shadcn UI (`app.tsx`).

## 🚀 Cómo jugar

1. **Instala dependencias:**
   ```bash
   npm install
   ```
2. **Levanta el entorno de desarrollo:**
   ```bash
   npm run dev
   ```
3. **Controles de Juego:**
   - **Click / Tap:** Toca cualquier pieza para seleccionarla. Si ya está seleccionada, la rotará.
   - **Teclado:** Usa las `Flechas Direccionales` (⬅️⬆️⬇️➡️) para mover el selector. Presiona `Espacio` o `Enter` para girar la pieza seleccionada en 90 grados a favor de las manecillas del reloj.

## 🛠️ Tecnologías Empleadas

- **React 18** (Shell, UI de estadísticas, Modales)
- **Phaser 3** (Renderizado con Canvas y manejo fluido del grifo)
- **Tailwind CSS v4** & **Shadcn UI** (Estilos y Componentes de React)
- **Vite** (Herramienta de empaquetado y desarrollo)
- **TypeScript**

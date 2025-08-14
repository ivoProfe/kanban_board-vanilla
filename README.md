# Kanban Vanilla (HTML/CSS/JS)

Pequeña app tipo tablero Kanban sin frameworks.

## Características
- 3 columnas: Pendiente / En progreso / Hecho
- Crear tareas con título, descripción, color y columna inicial
- Editar (título, descripción, color, columna) con `<dialog>` nativo
- Drag & Drop nativo entre columnas
- Persistencia en `localStorage`
- Estilos modernos, responsive y pequeñas animaciones

## Uso
1. Abrí `index.html` en tu navegador (no requiere servidor).
2. Agregá tareas desde el formulario superior.
3. Editá o borrá desde los botones de cada tarjeta.
4. Arrastrá y soltá para mover entre columnas.

## Nota
El reordenamiento dentro de la misma columna se hace al final de la columna (simple). Si querés **reordenar por posición exacta**, se puede mejorar detectando el elemento más cercano al puntero durante el `dragover` e insertando antes/después.

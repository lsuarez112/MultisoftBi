# 📘 Guía de Gestión de Componentes UI Modificados

## ⚠️ Problema Potencial

Cuando modificas componentes de `src/components/ui` (shadcn/ui) y luego ejecutas comandos como:
```bash
pnpm dlx shadcn@latest add [componente]
```
shadcn puede **sobrescribir tus modificaciones** con la versión original del componente.

---

## 🎯 Estrategias Recomendadas

### **Estrategia 1: Documentar y Hacer Backup (Recomendada para cambios pequeños)**

#### Pasos:
1. **Antes de modificar un componente**, haz un commit:
   ```bash
   git add src/components/ui/[componente].tsx
   git commit -m "Backup: componente original antes de modificar"
   ```

2. **Modifica el componente** según tus necesidades.

3. **Documenta los cambios** directamente en el archivo:
   ```typescript
   // ============================================
   // MODIFICACIONES PERSONALIZADAS:
   // - Cambiado rounded-md por rounded-bubble (línea 8)
   // - Agregado className personalizado (línea 45)
   // Fecha: 2026-01-27
   // ============================================
   ```

4. **Haz commit de tus modificaciones**:
   ```bash
   git add src/components/ui/[componente].tsx
   git commit -m "feat: personalizar [componente] con estilos bubble"
   ```

5. **Si necesitas actualizar el componente en el futuro**:
   - Revisa tus cambios con `git diff`
   - Actualiza manualmente el componente nuevo con tus modificaciones
   - O restaura tu versión modificada desde Git

---

### **Estrategia 2: Crear Componentes Personalizados (Recomendada para cambios grandes)**

#### Estructura:
```
src/
├── components/
│   ├── ui/              # Componentes originales de shadcn (NO modificar)
│   └── custom-ui/       # Tus componentes personalizados
│       ├── Button.tsx
│       ├── Table.tsx
│       └── ...
```

#### Pasos:
1. **Crea la carpeta** `src/components/custom-ui/`

2. **Copia el componente original** a la carpeta custom:
   ```bash
   cp src/components/ui/button.tsx src/components/custom-ui/Button.tsx
   ```

3. **Modifica el componente personalizado** libremente

4. **Actualiza las importaciones** en tus widgets:
   ```typescript
   // Antes:
   import { Button } from "@/components/ui/button"
   
   // Después:
   import { Button } from "@/components/custom-ui/Button"
   ```

5. **Ventajas**:
   - ✅ Puedes actualizar shadcn sin miedo
   - ✅ Tus modificaciones están separadas
   - ✅ Fácil de mantener y documentar

---

### **Estrategia 3: Usar Extensión/Composición (Recomendada para cambios funcionales)**

#### En lugar de modificar el componente, extiéndelo:

```typescript
// src/components/custom-ui/CustomButton.tsx
import { Button, ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function CustomButton({ className, ...props }: ButtonProps) {
  return (
    <Button 
      className={cn("rounded-bubble", className)} 
      {...props} 
    />
  )
}
```

**Ventajas**:
- ✅ No modificas el componente original
- ✅ Puedes actualizar shadcn sin problemas
- ✅ Mantienes todas las funcionalidades originales

---

## 🔍 Cómo Detectar si un Componente Fue Modificado

### Método 1: Usar Git
```bash
# Ver qué componentes has modificado
git status src/components/ui/

# Ver diferencias con la versión original
git diff src/components/ui/button.tsx
```

### Método 2: Crear un Script de Verificación

Crea `scripts/check-ui-modifications.js`:
```javascript
import { readdir, readFile } from 'fs/promises'
import { join } from 'path'

// Lista de componentes que has modificado manualmente
const MODIFIED_COMPONENTS = [
  'button.tsx',
  'table.tsx',
  // Agrega aquí los componentes que modificaste
]

async function checkModifications() {
  const uiPath = join(process.cwd(), 'src/components/ui')
  const files = await readdir(uiPath)
  
  console.log('📋 Componentes modificados manualmente:')
  MODIFIED_COMPONENTS.forEach(comp => {
    if (files.includes(comp)) {
      console.log(`  ⚠️  ${comp} - CUIDADO al actualizar`)
    }
  })
}

checkModifications()
```

---

## 🛡️ Protección Antes de Actualizar shadcn

### Checklist antes de ejecutar `shadcn add`:

1. ✅ **Haz commit de todos tus cambios**
   ```bash
   git add .
   git commit -m "feat: cambios antes de actualizar shadcn"
   ```

2. ✅ **Crea una rama de backup**
   ```bash
   git checkout -b backup-before-shadcn-update
   git push origin backup-before-shadcn-update
   git checkout main
   ```

3. ✅ **Revisa qué componentes vas a actualizar**
   - Si el componente está en tu lista de modificados, **NO lo actualices directamente**
   - En su lugar, actualiza manualmente comparando versiones

4. ✅ **Después de actualizar, verifica cambios**
   ```bash
   git diff src/components/ui/
   ```

---

## 📝 Ejemplo Práctico: Actualizar un Componente Modificado

### Escenario: Quieres actualizar `button.tsx` que ya modificaste

#### Opción A: Actualización Manual (Recomendada)

1. **Obtén la nueva versión**:
   ```bash
   # Crea un directorio temporal
   mkdir temp-shadcn
   cd temp-shadcn
   
   # Inicializa un proyecto temporal
   pnpm create vite@latest temp --template react-ts
   cd temp
   pnpm dlx shadcn@latest init
   pnpm dlx shadcn@latest add button
   
   # Copia el nuevo componente
   cp src/components/ui/button.tsx ../nuevo-button.tsx
   ```

2. **Compara las versiones**:
   ```bash
   # En tu proyecto original
   diff src/components/ui/button.tsx ../temp-shadcn/nuevo-button.tsx
   ```

3. **Aplica manualmente**:
   - Copia las nuevas características del componente actualizado
   - Mantén tus modificaciones personalizadas
   - Prueba que todo funcione

#### Opción B: Usar Git para Fusionar

1. **Guarda tu versión modificada**:
   ```bash
   git stash
   ```

2. **Actualiza el componente**:
   ```bash
   pnpm dlx shadcn@latest add button --overwrite
   ```

3. **Recupera tus modificaciones**:
   ```bash
   git stash pop
   # Resuelve conflictos manualmente
   ```

---

## 🎨 Casos de Uso Comunes

### Caso 1: Cambiar Estilos (rounded-bubble, colores, etc.)

**Solución**: Usa la **Estrategia 2** (componentes custom) o documenta bien los cambios.

```typescript
// src/components/ui/button.tsx
// MODIFICADO: Cambiado rounded-md por rounded-bubble (línea 8)
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-bubble ...", // ← Modificado
  // ...
)
```

### Caso 2: Agregar Funcionalidad Nueva

**Solución**: Usa la **Estrategia 3** (extensión/composición).

```typescript
// src/components/custom-ui/ButtonWithTooltip.tsx
import { Button } from "@/components/ui/button"
import { Tooltip } from "@/components/ui/tooltip"

export function ButtonWithTooltip({ tooltip, ...props }) {
  return (
    <Tooltip content={tooltip}>
      <Button {...props} />
    </Tooltip>
  )
}
```

### Caso 3: Cambiar Comportamiento Interno

**Solución**: Usa la **Estrategia 2** (componente custom completo).

---

## 📋 Lista de Componentes Modificados

Mantén este registro actualizado:

| Componente | Fecha Modificación | Cambios Realizados | Estrategia Usada |
|------------|-------------------|-------------------|------------------|
| `button.tsx` | 2026-01-27 | Cambiado a `rounded-bubble` | Documentación |
| `table.tsx` | 2026-01-27 | Agregado `rounded-bubble` en headers | Documentación |
| | | | |

---

## 🚨 Comandos Peligrosos

Estos comandos pueden sobrescribir tus modificaciones:

```bash
# ⚠️ PELIGROSO si el componente ya existe y está modificado
pnpm dlx shadcn@latest add button

# ⚠️ MUY PELIGROSO - Sobrescribe sin preguntar
pnpm dlx shadcn@latest add button --overwrite

# ✅ SEGURO - Solo agrega componentes nuevos
pnpm dlx shadcn@latest add nuevo-componente
```

---

## ✅ Mejores Prácticas Resumen

1. **Documenta siempre** tus modificaciones en el código
2. **Haz commits frecuentes** antes de actualizar shadcn
3. **Usa componentes custom** para cambios grandes
4. **Extiende componentes** en lugar de modificarlos cuando sea posible
5. **Mantén un registro** de componentes modificados
6. **Crea backups** antes de actualizar shadcn
7. **Revisa los cambios** después de actualizar

---

## 📚 Recursos Adicionales

- [Documentación oficial de shadcn/ui](https://ui.shadcn.com)
- [Git - Gestión de cambios](https://git-scm.com/book)
- [Estrategias de branching](https://www.atlassian.com/git/tutorials/comparing-workflows)

---

**Última actualización**: 2026-01-27

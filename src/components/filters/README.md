# Filtros dinámicos (por keyword)

Componentes de filtro según el tipo de palabra clave: `text`, `number`, `boolean`, `decimal`, `date`, `multiLine`, `drop`, `browse`.

## Uso

- **Con data**: `FilterDrop` y `FilterBrowse` reciben `options: { value: string; label: string }[]` (desde `keyword.data` del backend o mapeado desde `labels`/`records`).
- El resto reciben `value` + `onChange`; opcionalmente `label`, `placeholder`, `disabled`, `className`.

## Elementos UI utilizados (todos existentes)

| Componente   | UI usado                                      |
|-------------|------------------------------------------------|
| FilterText  | `Input`, `Label`                               |
| FilterNumber| `Input`, `Label`                               |
| FilterBoolean | `Checkbox`, `Label`                          |
| FilterDecimal | `Input`, `Label`                             |
| FilterDate  | `Input`, `Label`                               |
| FilterMultiLine | `Textarea`, `Label`                         |
| FilterDrop  | `Select` (Trigger, Content, Item), `Label`     |
| FilterBrowse| `Button`, `Dialog`, `Input`, `Label`, `ScrollArea` |

## Elementos que no existen en el proyecto

- **Combobox nativo**: no hay un `Combobox` (input con dropdown buscable en un solo control). Por eso `FilterBrowse` usa un botón que abre un `Dialog` con búsqueda y lista; estéticamente se alinea con el resto usando `Button` outline y los mismos estilos (`rounded-bubble`, `h-8`, etc.).

Si más adelante se añade un componente Combobox en `components/ui`, se puede sustituir el Browse por ese control para mantener la misma línea visual.

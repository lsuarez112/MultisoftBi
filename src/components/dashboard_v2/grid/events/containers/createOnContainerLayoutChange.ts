import type { Layout } from 'react-grid-layout'

type SetContainerLayoutFn = (containerId: string, layout: Layout) => void

export function createOnContainerLayoutChange(
  containerId: string,
  setContainerLayout: SetContainerLayoutFn
) {
  return (layout: Layout) => {
    setContainerLayout(containerId, layout)
  }
}


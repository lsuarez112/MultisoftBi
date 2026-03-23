export function createOnMainGridItemMouseEnter(i: string) {
  return () => {
    // eslint-disable-next-line no-console
    console.log('[MainGrid] mouseEnter item', { i })
  }
}


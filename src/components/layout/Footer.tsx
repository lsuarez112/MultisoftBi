export function Footer() {
  return (
    <footer className="w-full border-t bg-background py-4 px-4 lg:px-6">
      <p className="text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} MultisoftBI. Todos los derechos reservados.
      </p>
    </footer>
  )
}

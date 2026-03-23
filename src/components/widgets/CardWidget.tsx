import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"

export function CardWidget() {
  return (
    <Card className="flex h-full min-h-0 w-full flex-col overflow-hidden">
      <CardHeader className="shrink-0">
        <CardTitle>Titulo de Card</CardTitle>
        <CardDescription>Descripción o subtítulo opcional</CardDescription>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col">
        <ScrollArea className="min-h-0 flex-1">
          <p>Body de Card. Aquí iría el contenido principal, inputs o textos.</p>
        </ScrollArea>
      </CardContent>
      <CardFooter className="shrink-0 flex justify-end">
        <Button className="rounded-bubble">Botón de Acción</Button>
      </CardFooter>
    </Card>
  )
}

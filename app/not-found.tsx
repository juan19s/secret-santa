import Link from "next/link"
import { Button } from "@/components/ui/button"
import { SnowEffect } from "@/components/snow-effect"
import { GiftIcon } from "@/components/christmas-icons"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/20 via-background to-background relative overflow-hidden flex items-center justify-center">
      <SnowEffect />

      <div className="relative z-10 text-center px-4">
        <div className="mx-auto w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-8">
          <GiftIcon className="w-12 h-12 text-primary" />
        </div>

        <h1 className="text-6xl font-display font-bold text-foreground mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-foreground mb-4">Pagina no encontrada</h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          El enlace que buscas no existe o ha expirado. Verifica que tengas el enlace correcto.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <Button className="bg-primary text-primary-foreground">Ir al inicio</Button>
          </Link>
          <Link href="/participate">
            <Button variant="outline">Tengo un codigo</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

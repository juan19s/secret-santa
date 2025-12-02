import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SnowEffect } from "@/components/snow-effect";
import {
  GiftIcon,
  StarIcon,
  SnowflakeIcon,
} from "@/components/christmas-icons";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-linear-to-b from-secondary/20 via-background to-background relative overflow-hidden">
      <SnowEffect />

      {/* Decorative elements */}
      <div className="absolute top-20 left-10 text-accent/20">
        <StarIcon className="w-16 h-16" />
      </div>
      <div className="absolute top-40 right-20 text-primary/20">
        <SnowflakeIcon className="w-12 h-12" />
      </div>
      <div className="absolute bottom-40 left-20 text-secondary/20">
        <GiftIcon className="w-14 h-14" />
      </div>

      {/* Header */}
      <header className="relative z-10 py-6 px-4">
        <nav className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GiftIcon className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold text-foreground">
              Amigo Secreto
            </span>
          </div>
          <Link href="/participate">
            <Button
              variant="outline"
              className="border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
            >
              Soy Participante
            </Button>
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 pt-16 pb-24">
        <div className="text-center space-y-8">
          {/* Main Title */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <StarIcon className="w-4 h-4" />
              Un intercambio diferente
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-foreground text-balance">
              Amigo Secreto <span className="text-primary">NxN</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto text-pretty">
              N personas. N regalos cada una. Todos diferentes. Al final, cada
              uno recibe un regalo de cada participante.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/admin/new">
              <Button
                size="lg"
                className="text-lg px-8 py-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:cursor-pointer flex items-center justify-center"
              >
                <GiftIcon className="w-5 h-5 mr-2" />
                Crear Evento
              </Button>
            </Link>
            <Link href="/participate">
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8 py-6 border-2 border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground hover:cursor-pointer bg-transparent"
              >
                Ya tengo invitacion
              </Button>
            </Link>
          </div>
        </div>

        {/* How it works - Updated to reflect flexible participant count */}
        <section className="mt-32 space-y-12">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Como funciona
            </h2>
            <p className="text-muted-foreground mt-2">
              Un intercambio de regalos mas emocionante
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="relative bg-card rounded-2xl p-8 shadow-lg border border-border hover:border-primary/50 transition-colors">
              <div className="absolute -top-4 left-8 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                1
              </div>
              <div className="pt-4 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <GiftIcon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-card-foreground">
                  Crea el evento
                </h3>
                <p className="text-muted-foreground">
                  El admin define cuantos participantes seran (minimo 2) y
                  asigna un tipo de regalo a cada uno de forma secreta.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative bg-card rounded-2xl p-8 shadow-lg border border-border hover:border-secondary/50 transition-colors">
              <div className="absolute -top-4 left-8 w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center font-bold">
                2
              </div>
              <div className="pt-4 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center">
                  <SnowflakeIcon className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="text-xl font-semibold text-card-foreground">
                  Prepara tus regalos
                </h3>
                <p className="text-muted-foreground">
                  Cada participante recibe instrucciones: debe llevar N regalos
                  del mismo tipo, pero todos diferentes.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative bg-card rounded-2xl p-8 shadow-lg border border-border hover:border-accent/50 transition-colors">
              <div className="absolute -top-4 left-8 w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold">
                3
              </div>
              <div className="pt-4 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <StarIcon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold text-card-foreground">
                  Intercambio magico
                </h3>
                <p className="text-muted-foreground">
                  Al final, cada persona recibe exactamente 1 regalo de cada
                  participante: N regalos unicos.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Example Matrix - Show example with 4 people instead of 6 */}
        <section className="mt-32 space-y-8">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Ejemplo visual
            </h2>
            <p className="text-muted-foreground mt-2">
              Asi se distribuyen los regalos (ejemplo con 4 personas)
            </p>
          </div>

          <div className="overflow-x-auto">
            <div className="bg-card rounded-2xl p-6 shadow-lg border border-border min-w-[500px]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 font-semibold text-muted-foreground">
                      Tipo / Recibe
                    </th>
                    <th className="p-3 text-center font-medium">Ana</th>
                    <th className="p-3 text-center font-medium">Luis</th>
                    <th className="p-3 text-center font-medium">Maria</th>
                    <th className="p-3 text-center font-medium">Pedro</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { type: "Calcetas", color: "bg-primary/20 text-primary" },
                    {
                      type: "Chocolates",
                      color: "bg-secondary/20 text-secondary",
                    },
                    { type: "Tazas", color: "bg-accent/20 text-accent" },
                    { type: "Velas", color: "bg-chart-4/20 text-chart-4" },
                  ].map((row) => (
                    <tr
                      key={row.type}
                      className="border-b border-border/50 last:border-0"
                    >
                      <td
                        className={`p-3 font-medium rounded-l-lg ${row.color}`}
                      >
                        {row.type}
                      </td>
                      {[...Array(4)].map((_, i) => (
                        <td key={i} className="p-3 text-center">
                          <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-secondary/10 text-secondary text-xs">
                            1
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-center text-muted-foreground text-sm mt-4">
                Cada persona recibe exactamente 1 de cada tipo de regalo
              </p>
            </div>
          </div>
        </section>

        {/* Footer CTA */}
        <section className="mt-32 text-center">
          <div className="bg-linear-to-r from-primary/10 via-secondary/10 to-accent/10 rounded-3xl p-12 border border-border">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Listo para comenzar?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Crea tu evento de Amigo Secreto y sorprende a tus amigos con un
              intercambio diferente.
            </p>
            <Link href="/admin/new">
              <Button
                size="lg"
                className="text-lg px-8 py-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
              >
                Crear mi evento ahora
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border py-8 px-4">
        <div className="max-w-6xl mx-auto text-center text-muted-foreground text-sm">
          <p>Hecho con amor para estas fiestas</p>
        </div>
      </footer>
    </div>
  );
}

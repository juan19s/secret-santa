"use client";

import type React from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SnowEffect } from "@/components/snow-effect";
import { GiftIcon } from "@/components/christmas-icons";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function CreateEventPage() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [deadline, setDeadline] = useState("");
  const [maxParticipants, setMaxParticipants] = useState(6);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (maxParticipants < 2) {
      setError("El minimo de participantes es 2");
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();

      const { data, error: insertError } = await supabase
        .from("events")
        .insert({
          name,
          description: description || null,
          event_date: eventDate || null,
          deadline: deadline || null,
          status: "draft",
          max_participants: maxParticipants,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      router.push(`/admin/${data.admin_token}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear el evento");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-secondary/20 via-background to-background relative overflow-hidden">
      <SnowEffect />

      <header className="relative z-10 py-6 px-4">
        <nav className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <GiftIcon className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold text-foreground">
              Amigo Secreto
            </span>
          </Link>
        </nav>
      </header>

      <main className="relative z-10 max-w-lg mx-auto px-4 pt-8 pb-16">
        <Card className="shadow-xl border-border">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <GiftIcon className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Crear nuevo evento</CardTitle>
            <CardDescription>
              Configura los detalles de tu intercambio de regalos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre del evento *</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="ej: Intercambio de regalos de la oficina"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripcion (opcional)</Label>
                <Textarea
                  id="description"
                  placeholder="Detalles adicionales sobre el evento..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxParticipants">
                  Numero de participantes *
                </Label>
                <Input
                  id="maxParticipants"
                  type="number"
                  min={0}
                  max={20}
                  value={maxParticipants}
                  onChange={(e) =>
                    setMaxParticipants(Number.parseInt(e.target.value) || 0)
                  }
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Cada participante llevara {maxParticipants} regalos del mismo
                  tipo (todos diferentes). Puedes modificar este numero mas
                  tarde si aun no has ejecutado el sorteo.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="eventDate">Fecha del evento</Label>
                  <Input
                    id="eventDate"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deadline">Fecha limite</Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                  />
                </div>
              </div>

              {error && (
                <p className="text-sm text-destructive text-center">{error}</p>
              )}

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                disabled={isLoading}
              >
                {isLoading ? "Creando..." : "Crear evento"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

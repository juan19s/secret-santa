"use client";

import type React from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SnowEffect } from "@/components/snow-effect";
import { GiftIcon } from "@/components/christmas-icons";
import Link from "next/link";

export default function ParticipatePage() {
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token.trim()) {
      setError("Por favor ingresa tu codigo de participante");
      return;
    }

    // Clean the token - extract UUID if full URL is pasted
    let cleanToken = token.trim();
    if (cleanToken.includes("/")) {
      const parts = cleanToken.split("/");
      cleanToken = parts[parts.length - 1];
    }

    router.push(`/p/${cleanToken}`);
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-secondary/20 via-background to-background relative overflow-hidden">
      <SnowEffect />

      {/* Header */}
      <header className="relative z-10 py-6 px-4">
        <nav className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <GiftIcon className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold text-foreground">
              Amigo Secreto 6x6
            </span>
          </Link>
        </nav>
      </header>

      <main className="relative z-10 max-w-md mx-auto px-4 pt-16">
        <Card className="shadow-xl border-border">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <GiftIcon className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Accede a tu invitacion</CardTitle>
            <CardDescription>
              Ingresa el codigo que recibiste por correo o pega el enlace
              completo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="token">Codigo o enlace de participante</Label>
                <Input
                  id="token"
                  type="text"
                  placeholder="ej: abc123-def456-..."
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="text-center"
                />
              </div>
              {error && (
                <p className="text-sm text-destructive text-center">{error}</p>
              )}
              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Ver mis instrucciones
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-muted-foreground text-sm mt-8">
          No tienes codigo?{" "}
          <Link href="/" className="text-primary hover:underline">
            Vuelve al inicio
          </Link>
        </p>
      </main>
    </div>
  );
}

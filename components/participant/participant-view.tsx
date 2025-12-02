"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { SnowEffect } from "@/components/snow-effect";
import { GiftIcon, StarIcon } from "@/components/christmas-icons";
import { createClient } from "@/lib/supabase/client";
import type { Event, Participant, Assignment } from "@/lib/types";
import Link from "next/link";
import { CheckCircle2, Gift, Calendar, Clock, Users } from "lucide-react";
import confetti from "canvas-confetti";

interface ParticipantViewProps {
  participant: Participant;
  event: Event;
  token: string;
  assignments: Assignment[];
  totalParticipants: number;
}

export function ParticipantView({
  participant: initialParticipant,
  event,
  token,
  assignments,
  totalParticipants,
}: ParticipantViewProps) {
  const [participant, setParticipant] = useState(initialParticipant);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // The participant needs to buy gifts for all OTHER participants and themselves
  const otherParticipantsCount = totalParticipants;

  // Get the assigned gift type from assignments (all should have the same gift_type)
  const assignedGiftType =
    assignments.length > 0 ? assignments[0].gift_type : null;

  // Use otherParticipantsCount as the max gifts needed
  const maxGifts = otherParticipantsCount > 0 ? otherParticipantsCount : 1;
  const progressPercentage = (participant.ready_count / maxGifts) * 100;
  const isComplete = participant.ready_count >= maxGifts;

  useEffect(() => {
    if (isComplete && !showConfetti) {
      setShowConfetti(true);
      triggerConfetti();
    }
  }, [isComplete, showConfetti]);

  const triggerConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    const colors = ["#b91c1c", "#166534", "#fbbf24", "#ffffff"];
    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    })();
  };

  const incrementProgress = async () => {
    if (participant.ready_count >= maxGifts) return;

    setIsUpdating(true);
    try {
      const supabase = createClient();
      const newCount = participant.ready_count + 1;
      const isNowReady = newCount >= maxGifts;

      const { error } = await supabase
        .from("participants")
        .update({
          ready_count: newCount,
          is_ready: isNowReady,
        })
        .eq("token", token);

      if (error) throw error;

      setParticipant({
        ...participant,
        ready_count: newCount,
        is_ready: isNowReady,
      });

      if (isNowReady) {
        triggerConfetti();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const decrementProgress = async () => {
    if (participant.ready_count <= 0) return;

    setIsUpdating(true);
    try {
      const supabase = createClient();
      const newCount = participant.ready_count - 1;

      const { error } = await supabase
        .from("participants")
        .update({
          ready_count: newCount,
          is_ready: false,
        })
        .eq("token", token);

      if (error) throw error;

      setParticipant({
        ...participant,
        ready_count: newCount,
        is_ready: false,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  const markAllReady = async () => {
    setIsUpdating(true);
    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("participants")
        .update({
          ready_count: maxGifts,
          is_ready: true,
        })
        .eq("token", token);

      if (error) throw error;

      setParticipant({
        ...participant,
        ready_count: maxGifts,
        is_ready: true,
      });

      triggerConfetti();
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-secondary/20 via-background to-background relative overflow-hidden">
      <SnowEffect />

      <header className="relative z-10 py-6 px-4">
        <nav className="max-w-6xl mx-auto flex items-center justify-center">
          <Link href="/" className="flex items-center gap-2">
            <GiftIcon className="w-8 h-8 text-primary" />
            <span className=" text-xl font-bold text-foreground">
              Amigo Secreto
            </span>
          </Link>
        </nav>
      </header>

      <main className="relative z-10 max-w-lg mx-auto px-4 pt-4 pb-16">
        {/* Greeting */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl  font-bold text-foreground">
            Hola, {participant.name.split(" ")[0]}!
          </h1>
          <p className="text-muted-foreground mt-2">
            Estás participando en {event.name}
          </p>
        </div>

        {/* Event Status Check */}
        {event.status === "draft" || !assignedGiftType ? (
          <Card className="shadow-xl border-border mb-6">
            <CardContent className="pt-6 text-center">
              <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
                <Clock className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold mb-2">
                {event.status === "draft"
                  ? "Evento en preparacion"
                  : "Esperando el sorteo"}
              </h2>
              <p className="text-muted-foreground">
                {event.status === "draft"
                  ? "El organizador aun esta configurando el evento. Te notificaremos cuando este listo."
                  : "El organizador aún no ha ejecutado el sorteo. Pronto sabrás qué tipo de regalo te toca llevar."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Mission Card - Use assigned gift type */}
            <Card className="shadow-xl border-2 border-primary/20 mb-6 overflow-hidden">
              {/* <div className="bg-linear-to-r from-primary/10 to-secondary/10 p-1" /> */}
              <CardHeader className="text-center pb-2">
                <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                  <Gift className="w-10 h-10 text-primary" />
                </div>
                <CardTitle className="text-xl">Tu regalo</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="py-4 px-6 rounded-xl bg-primary/5 border border-primary/20">
                  <p className="text-sm text-muted-foreground mb-1">
                    Debes comprar los siguientes regalos:
                  </p>
                  <p className="text-3xl font-bold text-primary capitalize">
                    {assignedGiftType}
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-secondary/10 border border-secondary/20">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Users className="w-5 h-5 text-secondary" />
                    <span className="font-medium text-secondary">
                      {maxGifts} regalos
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Debes comprar {maxGifts} "{assignedGiftType}" diferentes,
                    uno para cada participante, incluyendo el tuyo.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Progress Card */}
            <Card className="shadow-xl border-border mb-6">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Tu progreso</span>
                  <Badge
                    variant={isComplete ? "default" : "secondary"}
                    className={
                      isComplete ? "bg-primary text-secondary-foreground" : ""
                    }
                  >
                    {participant.ready_count}/{maxGifts}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Marca los regalos que ya tienes listos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Progress value={progressPercentage} className="h-3" />
                  <p className="text-sm text-muted-foreground text-center">
                    {isComplete
                      ? "Tienes todos tus regalos listos!"
                      : `Te faltan ${
                          maxGifts - participant.ready_count
                        } regalo${
                          maxGifts - participant.ready_count !== 1 ? "s" : ""
                        }`}
                  </p>
                </div>

                {/* Gift Checklist Visual */}
                <div className="flex flex-wrap gap-2 justify-center">
                  {[...Array(maxGifts)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                        i < participant.ready_count
                          ? "bg-secondary/20 border-2 border-secondary"
                          : "bg-muted border-2 border-border"
                      }`}
                    >
                      {i < participant.ready_count ? (
                        <CheckCircle2 className="w-5 h-5 text-secondary" />
                      ) : (
                        <Gift className="w-5 h-5 text-muted-foreground/50" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Progress Buttons */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={decrementProgress}
                    disabled={isUpdating || participant.ready_count <= 0}
                    className="flex-1 bg-transparent"
                  >
                    - Quitar uno
                  </Button>
                  <Button
                    onClick={incrementProgress}
                    disabled={isUpdating || participant.ready_count >= maxGifts}
                    className="flex-1 bg-primary text-primary-foreground"
                  >
                    + Agregar uno
                  </Button>
                </div>

                {!isComplete && (
                  <Button
                    variant="secondary"
                    onClick={markAllReady}
                    disabled={isUpdating}
                    className="w-full"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Marcar todos como listos
                  </Button>
                )}

                {isComplete && (
                  <div className="p-4 rounded-lg bg-secondary/10 border border-secondary/20 text-center">
                    <p className="text-secondary font-medium flex items-center justify-center gap-2">
                      <StarIcon className="w-5 h-5" />
                      ¡Excelente! Estás listo para el intercambio
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Event Info */}
            <Card className="shadow-lg border-border">
              <CardHeader>
                <CardTitle className="text-lg">Detalles del evento</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Fecha del evento
                    </p>
                    <p className="font-medium">
                      {event.event_date
                        ? new Date(event.event_date).toLocaleDateString(
                            "es-ES",
                            {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )
                        : "Por definir"}
                    </p>
                  </div>
                </div>
                {event.deadline && (
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Fecha limite para tener todo
                      </p>
                      <p className="font-medium">
                        {new Date(event.deadline).toLocaleDateString("es-ES", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                )}
                {event.description && (
                  <div className="pt-2 border-t border-border">
                    <p className="text-sm text-muted-foreground">
                      {event.description}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {/* Rules Reminder */}
        <div className="mt-8 p-4 rounded-lg bg-muted/50 border border-border">
          <h3 className="font-medium mb-2 text-sm">Recuerda las reglas:</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>
              • Tu regalo asignado es:{" "}
              <span className="font-medium text-primary capitalize">
                {assignedGiftType || "Pendiente"}
              </span>
            </li>
            <li>
              • Compra {maxGifts} regalos de ese tipo (uno por participante y
              para ti)
            </li>
            <li>• Todos deben ser diferentes entre sí</li>
            <li>• No reveles tu tipo de regalo a los demás</li>
            <li>
              • Al final recibirás {maxGifts} regalos de diferentes tipos!
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}

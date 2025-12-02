"use client";

import type React from "react";

import { useState } from "react";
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
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SnowEffect } from "@/components/snow-effect";
import { GiftIcon } from "@/components/christmas-icons";
import { createClient } from "@/lib/supabase/client";
import type { Event, Participant, Assignment, Gift } from "@/lib/types";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trash2,
  Mail,
  Shuffle,
  CheckCircle2,
  Clock,
  Users,
  Copy,
  Check,
  Settings,
  AlertTriangle,
  Package,
  Lock,
} from "lucide-react";

interface AdminDashboardProps {
  event: Event;
  initialParticipants: Participant[];
  initialAssignments: Assignment[];
  initialGifts: Gift[];
  adminToken: string;
}

export function AdminDashboard({
  event: initialEvent,
  initialParticipants,
  initialAssignments,
  initialGifts,
  adminToken,
}: AdminDashboardProps) {
  const [event, setEvent] = useState<Event>(initialEvent);
  const [participants, setParticipants] =
    useState<Participant[]>(initialParticipants);
  const [assignments, setAssignments] =
    useState<Assignment[]>(initialAssignments);
  const [gifts, setGifts] = useState<Gift[]>(initialGifts);

  // Participant form
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [isAddingParticipant, setIsAddingParticipant] = useState(false);

  // Gift form
  const [newGiftType, setNewGiftType] = useState("");
  const [newGiftDescription, setNewGiftDescription] = useState("");
  const [isAddingGift, setIsAddingGift] = useState(false);

  const [isShuffling, setIsShuffling] = useState(false);
  const [isSendingEmails, setIsSendingEmails] = useState(false);
  const [isUpdatingMax, setIsUpdatingMax] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const router = useRouter();

  const maxParticipants = event.max_participants || 6;
  const readyCount = participants.filter((p) => p.is_ready).length;
  const hasEnoughGifts = gifts.length >= participants.length;
  const hasMinParticipants = participants.length >= 2;
  const canShuffle =
    hasMinParticipants && hasEnoughGifts && assignments.length === 0;
  const hasSorteo = assignments.length > 0;

  const updateMaxParticipants = async (newMax: number) => {
    if (newMax < 2) return;
    if (newMax < participants.length) {
      setError(
        `No puedes reducir a ${newMax} porque ya tienes ${participants.length} participantes`
      );
      return;
    }

    setIsUpdatingMax(true);
    setError("");

    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("events")
        .update({ max_participants: newMax })
        .eq("id", event.id);

      if (updateError) throw updateError;

      setEvent({ ...event, max_participants: newMax });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar");
    } finally {
      setIsUpdatingMax(false);
    }
  };

  const addParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (participants.length >= maxParticipants) {
      setError(`Ya tienes el máximo de ${maxParticipants} participantes`);
      return;
    }

    setError("");
    setIsAddingParticipant(true);

    try {
      const supabase = createClient();
      const { data, error: insertError } = await supabase
        .from("participants")
        .insert({
          event_id: event.id,
          name: newName,
          email: newEmail,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      setParticipants([...participants, data]);
      setNewName("");
      setNewEmail("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al agregar participante"
      );
    } finally {
      setIsAddingParticipant(false);
    }
  };

  const deleteParticipant = async (participantId: string) => {
    try {
      const supabase = createClient();
      await supabase.from("participants").delete().eq("id", participantId);
      setParticipants(participants.filter((p) => p.id !== participantId));
      setError("");
    } catch (err) {
      console.error(err);
    }
  };

  const addGift = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsAddingGift(true);

    try {
      const supabase = createClient();
      const { data, error: insertError } = await supabase
        .from("gifts")
        .insert({
          event_id: event.id,
          gift_type: newGiftType,
          gift_description: newGiftDescription || null,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      setGifts([...gifts, data]);
      setNewGiftType("");
      setNewGiftDescription("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al agregar regalo");
    } finally {
      setIsAddingGift(false);
    }
  };

  const deleteGift = async (giftId: string) => {
    try {
      const supabase = createClient();
      await supabase.from("gifts").delete().eq("id", giftId);
      setGifts(gifts.filter((g) => g.id !== giftId));
      setError("");
    } catch (err) {
      console.error(err);
    }
  };

  const executeSorteo = async () => {
    if (!canShuffle) return;

    setIsShuffling(true);
    setError("");

    try {
      const supabase = createClient();

      // Shuffle gifts and participants arrays
      const shuffledGifts = [...gifts].sort(() => Math.random() - 0.5);
      const shuffledParticipants = [...participants].sort(
        () => Math.random() - 0.5
      );

      // Each participant gets assigned ONE gift type
      // They will buy that gift type for ALL other participants
      const newAssignments: {
        giver_id: string;
        receiver_id: string;
        gift_type: string;
        gift_id: string;
      }[] = [];

      // Assign one gift type to each participant (giver)
      // Each giver buys their assigned gift for everyone else
      shuffledParticipants.forEach((giver, index) => {
        // Assign a gift type to this giver (cycle through if more participants than gifts)
        const assignedGift = shuffledGifts[index % shuffledGifts.length];

        // This giver gives their assigned gift to ALL other participants
        for (const receiver of participants) {
          if (receiver.id !== giver.id) {
            newAssignments.push({
              giver_id: giver.id,
              receiver_id: receiver.id,
              gift_type: assignedGift.gift_type,
              gift_id: assignedGift.id,
            });
          }
        }
      });

      const { error: insertError } = await supabase.from("assignments").insert(
        newAssignments.map((a) => ({
          ...a,
          event_id: event.id,
        }))
      );

      if (insertError) throw insertError;

      // Update event status
      await supabase
        .from("events")
        .update({ status: "ready" })
        .eq("id", event.id);

      // Refresh data
      const { data: newAssignmentsData } = await supabase
        .from("assignments")
        .select("*")
        .eq("event_id", event.id);

      setAssignments(newAssignmentsData || []);
      setEvent({ ...event, status: "ready" });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al ejecutar sorteo");
    } finally {
      setIsShuffling(false);
    }
  };

  const sendEmails = async () => {
    setIsSendingEmails(true);
    setError("");

    try {
      const response = await fetch("/api/send-emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: event.id }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Error al enviar correos");
      }

      // Update local state to show emails were sent
      setParticipants(participants.map((p) => ({ ...p, email_sent: true })));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al enviar correos");
    } finally {
      setIsSendingEmails(false);
    }
  };

  const copyLink = (token: string) => {
    const url = `${window.location.origin}/p/${token}`;
    navigator.clipboard.writeText(url);
    setCopied(token);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-secondary/20 via-background to-background relative overflow-hidden">
      <SnowEffect />

      <header className="z-10 py-6 px-4 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0">
        <nav className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <GiftIcon className="w-8 h-8 text-primary" />
            <span className=" text-xl font-bold text-foreground">
              Amigo Secreto
            </span>
          </Link>
          <Badge
            variant={event.status === "ready" ? "default" : "secondary"}
            className="text-sm"
          >
            {event.status === "draft"
              ? "Borrador"
              : event.status === "ready"
              ? "Listo"
              : "Completado"}
          </Badge>
        </nav>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 py-8">
        {/* Event Header */}
        <div className="mb-8">
          <h1 className="text-3xl  font-bold text-foreground">{event.name}</h1>
          {event.description && (
            <p className="text-muted-foreground mt-2">{event.description}</p>
          )}
          <div className="flex gap-4 mt-4 text-sm text-muted-foreground">
            {event.event_date && (
              <span>
                Fecha: {new Date(event.event_date).toLocaleDateString("es-ES")}
              </span>
            )}
            {event.deadline && (
              <span>
                Limite: {new Date(event.deadline).toLocaleDateString("es-ES")}
              </span>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {participants.length} / {event.max_participants}
                  </p>
                  <p className="text-sm text-muted-foreground">Participantes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
                  <Package className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{gifts.length}</p>
                  <p className="text-sm text-muted-foreground">
                    Tipos de regalo
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {readyCount}/{participants.length}
                  </p>
                  <p className="text-sm text-muted-foreground">Listos</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-chart-4/10 flex items-center justify-center">
                  <Mail className="w-6 h-6 text-chart-4" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {participants.filter((p) => p.email_sent).length}/
                    {participants.length}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Correos enviados
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="participants" className="space-y-6">
          <TabsList className="grid w-full max-w-lg grid-cols-4">
            <TabsTrigger value="participants">Participantes</TabsTrigger>
            <TabsTrigger value="gifts">Regalos</TabsTrigger>
            <TabsTrigger value="sorteo">Sorteo</TabsTrigger>
            <TabsTrigger value="settings">Ajustes</TabsTrigger>
          </TabsList>

          {/* Participants Tab */}
          <TabsContent value="participants" className="space-y-6">
            {/* Add Participant Form */}
            {!hasSorteo && (
              <Card>
                <CardHeader>
                  <CardTitle>Agregar participante</CardTitle>
                  <CardDescription>
                    Agrega a los participantes del intercambio (mínimo 2)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={addParticipant} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Nombre *</Label>
                        <Input
                          id="name"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          placeholder="ej: Ana Garcia"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                          placeholder="ana@email.com"
                          required
                        />
                      </div>
                    </div>
                    {error && (
                      <p className="text-sm text-destructive">{error}</p>
                    )}
                    <Button
                      type="submit"
                      disabled={isAddingParticipant}
                      className="bg-primary text-primary-foreground"
                    >
                      {isAddingParticipant
                        ? "Agregando..."
                        : "Agregar participante"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Participants List */}
            <Card>
              <CardHeader>
                <CardTitle>Lista de participantes</CardTitle>
                <CardDescription>
                  {hasSorteo
                    ? "El sorteo ya fue realizado"
                    : `Participantes registrados (${participants.length})`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {participants.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Aún no hay participantes. Agrega el primero arriba.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {participants.map((participant, index) => (
                      <div
                        key={participant.id}
                        className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card"
                      >
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium truncate">
                              {participant.name}
                            </p>
                            {participant.is_ready && (
                              <CheckCircle2 className="w-4 h-4 text-secondary" />
                            )}
                            {participant.email_sent && (
                              <Mail className="w-4 h-4 text-chart-4" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {participant.email}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => copyLink(participant.token)}
                            title="Copiar enlace"
                          >
                            {copied === participant.token ? (
                              <Check className="w-4 h-4 text-secondary" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                          {!hasSorteo && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteParticipant(participant.id)}
                              className="text-destructive hover:text-destructive"
                              title="Eliminar participante"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Gifts Tab */}
          <TabsContent value="gifts" className="space-y-6">
            {/* Add Gift Form */}
            {!hasSorteo && (
              <Card>
                <CardHeader>
                  <CardTitle>Agregar tipo de regalo</CardTitle>
                  <CardDescription>
                    Agrega los tipos de regalo para el intercambio. Necesitas al
                    menos {participants.length || 2} regalos (uno por
                    participante).
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={addGift} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="giftType">Tipo de regalo *</Label>
                        <Input
                          id="giftType"
                          value={newGiftType}
                          onChange={(e) => setNewGiftType(e.target.value)}
                          placeholder="ej: Calcetas, Chocolates, Libro..."
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="giftDesc">Descripción (opcional)</Label>
                        <Input
                          id="giftDesc"
                          value={newGiftDescription}
                          onChange={(e) =>
                            setNewGiftDescription(e.target.value)
                          }
                          placeholder="ej: Colores vivos, sin nueces..."
                        />
                      </div>
                    </div>
                    {error && (
                      <p className="text-sm text-destructive">{error}</p>
                    )}
                    <Button
                      type="submit"
                      disabled={isAddingGift}
                      className="bg-secondary text-secondary-foreground"
                    >
                      {isAddingGift ? "Agregando..." : "Agregar regalo"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Gifts List */}
            <Card>
              <CardHeader>
                <CardTitle>Lista de regalos</CardTitle>
                <CardDescription>
                  {hasSorteo
                    ? "El sorteo ya fue realizado"
                    : `Tipos de regalo disponibles (${gifts.length}/${participants.length} mínimo)`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {gifts.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Aún no hay regalos. Agrega el primero arriba.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {gifts.map((gift) => (
                      <div
                        key={gift.id}
                        className="flex items-center gap-3 p-4 rounded-lg border border-border bg-card"
                      >
                        <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                          <GiftIcon className="w-5 h-5 text-secondary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {gift.gift_type}
                          </p>
                          {gift.gift_description && (
                            <p className="text-sm text-muted-foreground truncate">
                              {gift.gift_description}
                            </p>
                          )}
                        </div>
                        {!hasSorteo && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteGift(gift.id)}
                            className="text-destructive hover:text-destructive"
                            title="Eliminar regalo"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sorteo Tab */}
          <TabsContent value="sorteo" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shuffle className="w-5 h-5" />
                  Ejecutar sorteo
                </CardTitle>
                <CardDescription>
                  El sorteo asignará aleatoriamente qué tipo de regalo lleva
                  cada participante a cada persona. Las asignaciones son
                  secretas y no se mostrarán aquí.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Checklist */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {hasMinParticipants ? (
                      <CheckCircle2 className="w-5 h-5 text-secondary" />
                    ) : (
                      <Clock className="w-5 h-5 text-muted-foreground" />
                    )}
                    <span
                      className={
                        hasMinParticipants
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }
                    >
                      Mínimo 2 participantes ({participants.length} agregados)
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {hasEnoughGifts ? (
                      <CheckCircle2 className="w-5 h-5 text-secondary" />
                    ) : (
                      <Clock className="w-5 h-5 text-muted-foreground" />
                    )}
                    <span
                      className={
                        hasEnoughGifts
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }
                    >
                      Al menos {participants.length} tipos de regalo (
                      {gifts.length} agregados)
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {!hasSorteo ? (
                      <Clock className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 text-secondary" />
                    )}
                    <span
                      className={
                        hasSorteo ? "text-foreground" : "text-muted-foreground"
                      }
                    >
                      Sorteo ejecutado
                    </span>
                  </div>
                </div>

                {error && <p className="text-sm text-destructive">{error}</p>}

                {!hasSorteo ? (
                  <Button
                    onClick={executeSorteo}
                    disabled={!canShuffle || isShuffling}
                    className="w-full bg-primary text-primary-foreground"
                    size="lg"
                  >
                    {isShuffling ? (
                      "Ejecutando sorteo..."
                    ) : (
                      <>
                        <Shuffle className="w-5 h-5 mr-2" />
                        Ejecutar sorteo secreto
                      </>
                    )}
                  </Button>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg bg-secondary/10 border border-secondary/20">
                      <p className="text-secondary font-medium flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5" />
                        Sorteo completado exitosamente
                      </p>
                    </div>

                    <div className="p-4 rounded-lg bg-muted border border-border">
                      <p className="text-muted-foreground flex items-center gap-2">
                        <Lock className="w-5 h-5" />
                        Las asignaciones son secretas. Cada participante verá su
                        asignación en su enlace personal o por correo.
                      </p>
                    </div>

                    <Button
                      onClick={sendEmails}
                      disabled={isSendingEmails}
                      className="w-full bg-chart-4 hover:bg-chart-4/90 text-white"
                      size="lg"
                    >
                      {isSendingEmails ? (
                        "Enviando correos..."
                      ) : (
                        <>
                          <Mail className="w-5 h-5 mr-2" />
                          Enviar correos a todos
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Configuración del evento
                </CardTitle>
                <CardDescription>
                  Ajusta el número máximo de participantes y otras opciones
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {hasSorteo ? (
                  <div className="p-4 rounded-lg bg-muted border border-border">
                    <p className="text-muted-foreground flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      No puedes modificar la configuración después de ejecutar
                      el sorteo
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="maxParticipants">
                        Número máximo de participantes
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="maxParticipants"
                          type="number"
                          min={2}
                          max={50}
                          value={maxParticipants}
                          onChange={(e) =>
                            updateMaxParticipants(
                              Number.parseInt(e.target.value) || 2
                            )
                          }
                          disabled={isUpdatingMax}
                          className="w-32"
                        />
                        <p className="text-sm text-muted-foreground self-center">
                          (mínimo 2, actualmente tienes {participants.length})
                        </p>
                      </div>
                      {participants.length > 0 && (
                        <p className="text-xs text-muted-foreground">
                          No puedes reducir a menos de {participants.length}{" "}
                          porque ya tienes esa cantidad de participantes.
                        </p>
                      )}
                    </div>

                    <div className="p-4 rounded-lg bg-muted/50 border border-border">
                      <h4 className="font-medium mb-2">Cómo funciona:</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Agrega participantes (nombre y email)</li>
                        <li>
                          • Agrega tipos de regalo (mínimo uno por participante)
                        </li>
                        <li>• Ejecuta el sorteo secreto</li>
                        <li>
                          • Cada participante recibirá su asignación por email o
                          enlace
                        </li>
                        <li>
                          • Las asignaciones son secretas, solo el participante
                          las ve
                        </li>
                      </ul>
                    </div>

                    {error && (
                      <p className="text-sm text-destructive">{error}</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

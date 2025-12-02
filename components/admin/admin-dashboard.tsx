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
import { GiftIcon, StarIcon } from "@/components/christmas-icons";
import { createClient } from "@/lib/supabase/client";
import type { Event, Participant, Assignment } from "@/lib/types";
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
} from "lucide-react";

interface AdminDashboardProps {
  event: Event;
  initialParticipants: Participant[];
  initialAssignments: Assignment[];
  adminToken: string;
}

export function AdminDashboard({
  event: initialEvent,
  initialParticipants,
  initialAssignments,
  adminToken,
}: AdminDashboardProps) {
  const [event, setEvent] = useState<Event>(initialEvent);
  const [participants, setParticipants] =
    useState<Participant[]>(initialParticipants);
  const [assignments, setAssignments] =
    useState<Assignment[]>(initialAssignments);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newGiftType, setNewGiftType] = useState("");
  const [newGiftDescription, setNewGiftDescription] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const [isSendingEmails, setIsSendingEmails] = useState(false);
  const [isUpdatingMax, setIsUpdatingMax] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const router = useRouter();

  const maxParticipants = event.max_participants || 6;
  const readyCount = participants.filter((p) => p.is_ready).length;
  const hasAllParticipants = participants.length === maxParticipants;
  const allHaveGiftTypes = participants.every((p) => p.gift_type);
  const canShuffle =
    hasAllParticipants && allHaveGiftTypes && assignments.length === 0;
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
      setError(`Ya tienes ${maxParticipants} participantes`);
      return;
    }

    setError("");
    setIsAdding(true);

    try {
      const supabase = createClient();
      const { data, error: insertError } = await supabase
        .from("participants")
        .insert({
          event_id: event.id,
          name: newName,
          email: newEmail,
          gift_type: newGiftType || null,
          gift_description: newGiftDescription || null,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      setParticipants([...participants, data]);
      setNewName("");
      setNewEmail("");
      setNewGiftType("");
      setNewGiftDescription("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al agregar participante"
      );
    } finally {
      setIsAdding(false);
    }
  };

  const updateGiftType = async (participantId: string, giftType: string) => {
    try {
      const supabase = createClient();
      await supabase
        .from("participants")
        .update({ gift_type: giftType })
        .eq("id", participantId);

      setParticipants(
        participants.map((p) =>
          p.id === participantId ? { ...p, gift_type: giftType } : p
        )
      );
    } catch (err) {
      console.error(err);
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

  const executeSorteo = async () => {
    if (!canShuffle) return;

    setIsShuffling(true);
    setError("");

    try {
      const supabase = createClient();

      // Each person gives 1 gift to each person (including themselves)
      // Each person receives 1 gift of each type
      const newAssignments: {
        giver_id: string;
        receiver_id: string;
        gift_type: string;
      }[] = [];

      // Simple approach: each giver gives their gift type to everyone
      for (const giver of participants) {
        for (const receiver of participants) {
          newAssignments.push({
            giver_id: giver.id,
            receiver_id: receiver.id,
            gift_type: giver.gift_type!,
          });
        }
      }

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

  const getParticipantName = (id: string) => {
    return participants.find((p) => p.id === id)?.name || "Desconocido";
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

        {/* Stats Cards - Use dynamic maxParticipants */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {participants.length}/{maxParticipants}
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
                  <GiftIcon className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {participants.filter((p) => p.gift_type).length}/
                    {maxParticipants}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Tipos asignados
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
                    {readyCount}/{maxParticipants}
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
                    {maxParticipants}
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
            <TabsTrigger value="sorteo">Sorteo</TabsTrigger>
            <TabsTrigger value="results">Resultados</TabsTrigger>
            <TabsTrigger value="settings">Ajustes</TabsTrigger>
          </TabsList>

          {/* Participants Tab */}
          <TabsContent value="participants" className="space-y-6">
            {/* Add Participant Form - Use dynamic max */}
            {participants.length < maxParticipants && !hasSorteo && (
              <Card>
                <CardHeader>
                  <CardTitle>Agregar participante</CardTitle>
                  <CardDescription>
                    Agrega a los {maxParticipants} participantes del intercambio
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
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="giftType">
                          Tipo de regalo (secreto)
                        </Label>
                        <Input
                          id="giftType"
                          value={newGiftType}
                          onChange={(e) => setNewGiftType(e.target.value)}
                          placeholder="ej: Calcetas, Chocolates..."
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="giftDesc">
                          Descripcion/Inspiracion
                        </Label>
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
                      disabled={isAdding}
                      className="bg-primary text-primary-foreground"
                    >
                      {isAdding ? "Agregando..." : "Agregar participante"}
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
                    : `Asigna un tipo de regalo diferente a cada participante (${participants.length}/${maxParticipants})`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {participants.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Aun no hay participantes. Agrega el primero arriba.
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
                          {!hasSorteo ? (
                            <Input
                              value={participant.gift_type || ""}
                              onChange={(e) =>
                                updateGiftType(participant.id, e.target.value)
                              }
                              placeholder="Tipo de regalo"
                              className="w-40"
                            />
                          ) : (
                            <Badge
                              variant="outline"
                              className="bg-secondary/10"
                            >
                              {participant.gift_type}
                            </Badge>
                          )}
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
                              title="Eliminar participante (su tipo de regalo se eliminara)"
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

          {/* Sorteo Tab - Use dynamic maxParticipants */}
          <TabsContent value="sorteo" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shuffle className="w-5 h-5" />
                  Ejecutar sorteo
                </CardTitle>
                <CardDescription>
                  Una vez ejecutado, cada participante recibira instrucciones de
                  que tipo de regalo llevar
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Checklist */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {hasAllParticipants ? (
                      <CheckCircle2 className="w-5 h-5 text-secondary" />
                    ) : (
                      <Clock className="w-5 h-5 text-muted-foreground" />
                    )}
                    <span
                      className={
                        hasAllParticipants
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }
                    >
                      {maxParticipants} participantes agregados (
                      {participants.length}/{maxParticipants})
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {allHaveGiftTypes ? (
                      <CheckCircle2 className="w-5 h-5 text-secondary" />
                    ) : (
                      <Clock className="w-5 h-5 text-muted-foreground" />
                    )}
                    <span
                      className={
                        allHaveGiftTypes
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }
                    >
                      Todos tienen tipo de regalo asignado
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
                        Ejecutar sorteo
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

          {/* Results Tab */}
          <TabsContent value="results" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <StarIcon className="w-5 h-5 text-accent" />
                  Matriz de distribucion
                </CardTitle>
                <CardDescription>
                  Vista completa de quien recibe que de quien
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!hasSorteo ? (
                  <p className="text-muted-foreground text-center py-8">
                    Ejecuta el sorteo primero para ver los resultados
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm min-w-[600px]">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left p-3 font-semibold text-muted-foreground">
                            Tipo / Recibe
                          </th>
                          {participants.map((p) => (
                            <th
                              key={p.id}
                              className="p-3 text-center font-medium"
                            >
                              {p.name.split(" ")[0]}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {participants.map((giver) => (
                          <tr
                            key={giver.id}
                            className="border-b border-border/50 last:border-0"
                          >
                            <td className="p-3 font-medium bg-primary/5">
                              {giver.gift_type}
                              <span className="text-xs text-muted-foreground block">
                                (de {giver.name.split(" ")[0]})
                              </span>
                            </td>
                            {participants.map((receiver) => {
                              const assignment = assignments.find(
                                (a) =>
                                  a.giver_id === giver.id &&
                                  a.receiver_id === receiver.id
                              );
                              return (
                                <td
                                  key={receiver.id}
                                  className="p-3 text-center"
                                >
                                  {assignment && (
                                    <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-secondary/20 text-secondary text-xs font-medium">
                                      1
                                    </span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Individual breakdown */}
            {hasSorteo && (
              <Card>
                <CardHeader>
                  <CardTitle>Resumen por participante</CardTitle>
                  <CardDescription>Que recibe cada persona</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {participants.map((receiver) => {
                      const receiverAssignments = assignments.filter(
                        (a) => a.receiver_id === receiver.id
                      );
                      return (
                        <div
                          key={receiver.id}
                          className="p-4 rounded-lg border border-border bg-card"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                              {receiver.name.charAt(0)}
                            </div>
                            <p className="font-medium">{receiver.name}</p>
                          </div>
                          <div className="space-y-1">
                            {receiverAssignments.map((a) => (
                              <div
                                key={a.id}
                                className="flex items-center justify-between text-sm"
                              >
                                <span className="text-muted-foreground">
                                  {getParticipantName(a.giver_id).split(" ")[0]}
                                  :
                                </span>
                                <Badge variant="outline" className="text-xs">
                                  {a.gift_type}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Configuracion del evento
                </CardTitle>
                <CardDescription>
                  Ajusta el numero de participantes y otras opciones
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {hasSorteo ? (
                  <div className="p-4 rounded-lg bg-muted border border-border">
                    <p className="text-muted-foreground flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      No puedes modificar la configuracion despues de ejecutar
                      el sorteo
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="maxParticipants">
                        Numero de participantes
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="maxParticipants"
                          type="number"
                          min={2}
                          max={20}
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
                          (minimo 2, actualmente tienes {participants.length})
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
                      <h4 className="font-medium mb-2">Como funciona:</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>
                          - Cada participante llevara{" "}
                          <strong>{maxParticipants} regalos</strong> de su tipo
                          asignado
                        </li>
                        <li>
                          - Al final cada persona recibira{" "}
                          <strong>{maxParticipants} regalos</strong> (uno de
                          cada tipo)
                        </li>
                        <li>
                          - Si eliminas un participante, su tipo de regalo se
                          elimina del intercambio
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

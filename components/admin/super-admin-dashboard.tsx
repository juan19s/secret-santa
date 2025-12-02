"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SnowEffect } from "@/components/snow-effect";
import { GiftIcon } from "@/components/christmas-icons";
import { createClient } from "@/lib/supabase/client";
import type {
  Event,
  Participant,
  Assignment,
  Gift as GiftType,
} from "@/lib/types";
import Link from "next/link";
import {
  Eye,
  Power,
  PowerOff,
  Users,
  Calendar,
  Gift,
  ArrowRight,
  Package,
  User,
  Check,
  Copy,
} from "lucide-react";

interface SuperAdminDashboardProps {
  events: Event[];
  participants: Participant[];
  assignments: Assignment[];
  gifts: GiftType[];
}

export function SuperAdminDashboard({
  events: initialEvents,
  participants,
  assignments,
  gifts,
}: SuperAdminDashboardProps) {
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const getEventParticipants = (eventId: string) => {
    return participants.filter((p) => p.event_id === eventId);
  };

  const getEventAssignments = (eventId: string) => {
    return assignments.filter((a) => a.event_id === eventId);
  };

  const getEventGifts = (eventId: string) => {
    return gifts.filter((g) => g.event_id === eventId);
  };

  const getParticipantName = (participantId: string) => {
    const participant = participants.find((p) => p.id === participantId);
    return participant?.name || "Desconocido";
  };

  const toggleEventActive = async (eventId: string, currentActive: boolean) => {
    setIsUpdating(eventId);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("events")
        .update({ is_active: !currentActive })
        .eq("id", eventId);

      if (error) throw error;

      setEvents(
        events.map((e) =>
          e.id === eventId ? { ...e, is_active: !currentActive } : e
        )
      );
    } catch (err) {
      console.error("Error updating event:", err);
    } finally {
      setIsUpdating(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "draft":
        return <Badge variant="secondary">Borrador</Badge>;
      case "ready":
        return <Badge variant="default">Listo</Badge>;
      case "completed":
        return (
          <Badge className="bg-green-500 hover:bg-green-600">Completado</Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getActiveBadge = (isActive: boolean | undefined) => {
    const active = isActive ?? true;
    return active ? (
      <Badge className="bg-green-500 hover:bg-green-600">Activo</Badge>
    ) : (
      <Badge variant="destructive">Inactivo</Badge>
    );
  };

  // Group assignments by giver for display
  const groupAssignmentsByGiver = (eventAssignments: Assignment[]) => {
    const grouped: Record<string, { receiver: string; giftType: string }[]> =
      {};
    for (const assignment of eventAssignments) {
      if (!grouped[assignment.giver_id]) {
        grouped[assignment.giver_id] = [];
      }
      grouped[assignment.giver_id].push({
        receiver: assignment.receiver_id,
        giftType: assignment.gift_type,
      });
    }
    return grouped;
  };

  const copyLink = (token: string) => {
    const url = `${window.location.origin}/p/${token}`;
    navigator.clipboard.writeText(url);
    setCopied(token);
    setTimeout(() => setCopied(null), 2000);
  };

  const copyAdminLink = (adminToken: string) => {
    const url = `${window.location.origin}/admin/${adminToken}`;
    navigator.clipboard.writeText(url);
    setCopied(`admin-${adminToken}`);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-secondary/20 via-background to-background relative overflow-hidden">
      <SnowEffect />

      <header className="z-10 py-6 px-4 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0">
        <nav className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <GiftIcon className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold text-foreground">
              Amigo Secreto
            </span>
          </Link>
          <Badge variant="outline" className="text-sm">
            Panel de Administración
          </Badge>
        </nav>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Administración de Eventos
          </h1>
          <p className="text-muted-foreground mt-2">
            Vista general de todos los eventos y participantes
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{events.length}</p>
                  <p className="text-sm text-muted-foreground">
                    Total de eventos
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
                  <Power className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {events.filter((e) => e.is_active ?? true).length}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Eventos activos
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{participants.length}</p>
                  <p className="text-sm text-muted-foreground">
                    Total participantes
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-chart-4/10 flex items-center justify-center">
                  <Package className="w-6 h-6 text-chart-4" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{gifts.length}</p>
                  <p className="text-sm text-muted-foreground">
                    Total de regalos
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Events Table */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Eventos</CardTitle>
            <CardDescription>
              Visualiza y administra todos los eventos creados
            </CardDescription>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <div className="text-center py-12">
                <GiftIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  No hay eventos creados aún
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Fecha del evento</TableHead>
                    <TableHead>Participantes</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Creado</TableHead>
                    <TableHead>Admin</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.map((event) => {
                    const eventParticipants = getEventParticipants(event.id);
                    const eventAssignments = getEventAssignments(event.id);
                    return (
                      <TableRow key={event.id}>
                        <TableCell className="font-medium">
                          {event.name}
                        </TableCell>
                        <TableCell>
                          {event.event_date
                            ? new Date(event.event_date).toLocaleDateString(
                                "es-ES"
                              )
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4 text-muted-foreground" />
                            {eventParticipants.length}/{event.max_participants}
                          </span>
                        </TableCell>
                        <TableCell>{getStatusBadge(event.status)}</TableCell>
                        <TableCell>{getActiveBadge(event.is_active)}</TableCell>
                        <TableCell>
                          {new Date(event.created_at).toLocaleDateString(
                            "es-ES"
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => copyAdminLink(event.admin_token)}
                            title="Copiar enlace de admin"
                          >
                            {copied === `admin-${event.admin_token}` ? (
                              <Check className="w-4 h-4 text-secondary" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedEvent(event)}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              Ver
                            </Button>
                            <Button
                              variant={
                                event.is_active ?? true
                                  ? "destructive"
                                  : "default"
                              }
                              size="sm"
                              onClick={() =>
                                toggleEventActive(
                                  event.id,
                                  event.is_active ?? true
                                )
                              }
                              disabled={isUpdating === event.id}
                            >
                              {event.is_active ?? true ? (
                                <>
                                  <PowerOff className="w-4 h-4 mr-1" />
                                  Desactivar
                                </>
                              ) : (
                                <>
                                  <Power className="w-4 h-4 mr-1" />
                                  Activar
                                </>
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Event Details Dialog */}
        <Dialog
          open={selectedEvent !== null}
          onOpenChange={() => setSelectedEvent(null)}
        >
          <DialogContent size="xl">
            {selectedEvent && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <GiftIcon className="w-6 h-6 text-primary" />
                    {selectedEvent.name}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedEvent.description || "Sin descripción"}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 mt-4">
                  {/* Event Info */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground">Status</p>
                      <div className="mt-1">
                        {getStatusBadge(selectedEvent.status)}
                      </div>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground">Estado</p>
                      <div className="mt-1">
                        {getActiveBadge(selectedEvent.is_active)}
                      </div>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground">
                        Fecha del evento
                      </p>
                      <p className="font-medium mt-1">
                        {selectedEvent.event_date
                          ? new Date(
                              selectedEvent.event_date
                            ).toLocaleDateString("es-ES")
                          : "-"}
                      </p>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground">
                        Fecha límite
                      </p>
                      <p className="font-medium mt-1">
                        {selectedEvent.deadline
                          ? new Date(selectedEvent.deadline).toLocaleDateString(
                              "es-ES"
                            )
                          : "-"}
                      </p>
                    </div>
                  </div>

                  {/* Participants */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Participantes (
                        {getEventParticipants(selectedEvent.id).length}/
                        {selectedEvent.max_participants})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {getEventParticipants(selectedEvent.id).length === 0 ? (
                        <p className="text-muted-foreground text-center py-4">
                          No hay participantes registrados
                        </p>
                      ) : (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Nombre</TableHead>
                              <TableHead>Email</TableHead>
                              <TableHead>Listo</TableHead>
                              <TableHead>Email enviado</TableHead>
                              <TableHead>Copiar link</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {getEventParticipants(selectedEvent.id).map((p) => (
                              <TableRow key={p.id}>
                                <TableCell className="font-medium">
                                  {p.name}
                                </TableCell>
                                <TableCell>{p.email}</TableCell>
                                <TableCell>
                                  {p.is_ready ? (
                                    <Badge className="bg-green-500">Sí</Badge>
                                  ) : (
                                    <Badge variant="secondary">No</Badge>
                                  )}
                                </TableCell>
                                <TableCell>
                                  {p.email_sent ? (
                                    <Badge className="bg-green-500">Sí</Badge>
                                  ) : (
                                    <Badge variant="secondary">No</Badge>
                                  )}
                                </TableCell>
                                <TableCell>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => copyLink(p.token)}
                                    title="Copiar enlace"
                                  >
                                    {copied === p.token ? (
                                      <Check className="w-4 h-4 text-secondary" />
                                    ) : (
                                      <Copy className="w-4 h-4" />
                                    )}
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </CardContent>
                  </Card>

                  {/* Gifts */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Package className="w-5 h-5" />
                        Tipos de Regalo (
                        {getEventGifts(selectedEvent.id).length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {getEventGifts(selectedEvent.id).length === 0 ? (
                        <p className="text-muted-foreground text-center py-4">
                          No hay regalos registrados
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {getEventGifts(selectedEvent.id).map((g) => (
                            <Badge
                              key={g.id}
                              variant="secondary"
                              className="text-sm"
                            >
                              {g.gift_type}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Assignments */}
                  {getEventAssignments(selectedEvent.id).length > 0 && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Gift className="w-5 h-5" />
                          Asignaciones del Sorteo
                        </CardTitle>
                        <CardDescription>
                          Quién regala qué a quién
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Accordion type="single" collapsible className="w-full">
                          {Object.entries(
                            groupAssignmentsByGiver(
                              getEventAssignments(selectedEvent.id)
                            )
                          ).map(([giverId, receivers]) => (
                            <AccordionItem key={giverId} value={giverId}>
                              <AccordionTrigger className="hover:no-underline">
                                <div className="flex items-center gap-2">
                                  <User className="w-4 h-4 text-muted-foreground" />
                                  <span className="font-medium">
                                    {getParticipantName(giverId)}
                                  </span>
                                  <Badge variant="outline">
                                    {receivers.length} regalo
                                    {receivers.length > 1 ? "s" : ""}
                                  </Badge>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="space-y-2 pl-4">
                                  {receivers.map((r, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-center gap-2 text-sm"
                                    >
                                      <span className="text-muted-foreground">
                                        Regala
                                      </span>
                                      <Badge variant="secondary">
                                        {r.giftType}
                                      </Badge>
                                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                                      <User className="w-4 h-4 text-muted-foreground" />
                                      <span className="font-medium">
                                        {getParticipantName(r.receiver)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          ))}
                        </Accordion>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}

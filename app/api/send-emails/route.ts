import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { eventId } = await request.json()

    if (!eventId) {
      return NextResponse.json({ error: "Event ID required" }, { status: 400 })
    }

    const supabase = await createClient()

    // Get event details
    const { data: event, error: eventError } = await supabase.from("events").select("*").eq("id", eventId).single()

    if (eventError || !event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    const maxParticipants = event.max_participants || 6

    // Get all participants
    const { data: participants, error: participantsError } = await supabase
      .from("participants")
      .select("*")
      .eq("event_id", eventId)

    if (participantsError || !participants) {
      return NextResponse.json({ error: "Participants not found" }, { status: 404 })
    }

    // Get base URL from environment or request
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.headers.get("origin") || "http://localhost:3000"

    // Send emails to each participant
    const emailPromises = participants.map(async (participant) => {
      const participantUrl = `${baseUrl}/p/${participant.token}`

      const emailContent = {
        to: participant.email,
        subject: `Ho ho ho! Tu invitacion a ${event.name}`,
        html: generateEmailHtml({
          name: participant.name,
          eventName: event.name,
          giftType: participant.gift_type || "regalo sorpresa",
          participantUrl,
          eventDate: event.event_date,
          deadline: event.deadline,
          maxParticipants,
        }),
      }

      // Log the email for development
      console.log(`[Email] Sending to ${participant.email}:`, emailContent.subject)
      console.log(`[Email] Link: ${participantUrl}`)

      // Mark email as sent
      await supabase.from("participants").update({ email_sent: true }).eq("id", participant.id)

      return emailContent
    })

    await Promise.all(emailPromises)

    return NextResponse.json({
      success: true,
      message: `${participants.length} emails processed`,
      // Include links for development/testing
      links: participants.map((p) => ({
        name: p.name,
        email: p.email,
        url: `${baseUrl}/p/${p.token}`,
      })),
    })
  } catch (error) {
    console.error("Error sending emails:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to send emails" },
      { status: 500 },
    )
  }
}

interface EmailData {
  name: string
  eventName: string
  giftType: string
  participantUrl: string
  eventDate: string | null
  deadline: string | null
  maxParticipants: number
}

function generateEmailHtml(data: EmailData): string {
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null
    return new Date(dateStr).toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Amigo Secreto</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8f9fa;">
  <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <!-- Header -->
    <div style="text-align: center; padding: 40px 20px; background: linear-gradient(135deg, #166534 0%, #14532d 100%); border-radius: 16px 16px 0 0;">
      <h1 style="color: #ffffff; font-size: 32px; margin: 0;">
        Ho ho ho!
      </h1>
      <p style="color: #bbf7d0; font-size: 18px; margin-top: 8px;">
        Amigo Secreto
      </p>
    </div>

    <!-- Content -->
    <div style="background: #ffffff; padding: 40px; border-radius: 0 0 16px 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
      <p style="font-size: 18px; color: #1f2937; margin-bottom: 24px;">
        Hola <strong>${data.name}</strong>,
      </p>
      
      <p style="font-size: 16px; color: #4b5563; line-height: 1.6; margin-bottom: 24px;">
        Has sido invitado a participar en <strong>${data.eventName}</strong>, un intercambio de regalos especial donde cada persona lleva ${data.maxParticipants} regalos del mismo tipo.
      </p>

      <!-- Mission Box -->
      <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border: 2px solid #f59e0b; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
        <p style="font-size: 14px; color: #92400e; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 1px;">
          Tu mision
        </p>
        <p style="font-size: 28px; color: #78350f; font-weight: bold; margin: 0;">
          ${data.maxParticipants} ${data.giftType}
        </p>
        <p style="font-size: 14px; color: #92400e; margin: 8px 0 0 0;">
          (todos diferentes entre si)
        </p>
      </div>

      ${
        data.eventDate
          ? `
      <p style="font-size: 14px; color: #6b7280; margin-bottom: 8px;">
        <strong>Fecha del evento:</strong> ${formatDate(data.eventDate)}
      </p>
      `
          : ""
      }

      ${
        data.deadline
          ? `
      <p style="font-size: 14px; color: #6b7280; margin-bottom: 24px;">
        <strong>Fecha limite:</strong> ${formatDate(data.deadline)}
      </p>
      `
          : ""
      }

      <!-- CTA Button -->
      <div style="text-align: center; margin: 32px 0;">
        <a href="${data.participantUrl}" 
           style="display: inline-block; background: #b91c1c; color: #ffffff; text-decoration: none; padding: 16px 32px; border-radius: 8px; font-size: 16px; font-weight: bold;">
          Ver mis instrucciones
        </a>
      </div>

      <!-- Rules -->
      <div style="background: #f3f4f6; border-radius: 8px; padding: 16px; margin-top: 24px;">
        <p style="font-size: 14px; color: #4b5563; font-weight: bold; margin: 0 0 8px 0;">
          Recuerda:
        </p>
        <ul style="font-size: 14px; color: #6b7280; margin: 0; padding-left: 20px;">
          <li>Lleva ${data.maxParticipants} regalos del tipo asignado</li>
          <li>Todos deben ser diferentes entre si</li>
          <li>No reveles tu tipo de regalo a los demas</li>
          <li>Al final recibiras ${data.maxParticipants} regalos unicos!</li>
        </ul>
      </div>
    </div>

    <!-- Footer -->
    <div style="text-align: center; padding: 24px; color: #9ca3af; font-size: 12px;">
      <p style="margin: 0;">
        Amigo Secreto - Hecho con amor para estas fiestas
      </p>
    </div>
  </div>
</body>
</html>
  `
}

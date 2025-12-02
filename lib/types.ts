export interface Event {
  id: string
  name: string
  description: string | null
  event_date: string | null
  deadline: string | null
  status: "draft" | "ready" | "completed"
  admin_token: string
  max_participants: number
  created_at: string
  updated_at: string
}

export interface Participant {
  id: string
  event_id: string
  name: string
  email: string
  gift_type: string | null
  gift_description: string | null
  token: string
  is_ready: boolean
  ready_count: number
  email_sent: boolean
  created_at: string
  updated_at: string
}

export interface Assignment {
  id: string
  event_id: string
  giver_id: string
  receiver_id: string
  gift_type: string
  created_at: string
}

export interface ParticipantWithGifts extends Participant {
  gifts_to_receive?: {
    gift_type: string
    giver_name: string
  }[]
}

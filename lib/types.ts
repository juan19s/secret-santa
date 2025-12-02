export interface Event {
  id: string
  name: string
  description: string | null
  event_date: string | null
  deadline: string | null
  status: "draft" | "ready" | "completed"
  admin_token: string
  max_participants: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Participant {
  id: string
  event_id: string
  name: string
  email: string
  gift_type: string | null // deprecated - kept for backwards compatibility
  gift_description: string | null // deprecated - kept for backwards compatibility
  token: string
  is_ready: boolean
  ready_count: number
  email_sent: boolean
  created_at: string
  updated_at: string
}

export interface Gift {
  id: string
  event_id: string
  gift_type: string
  gift_description: string | null
  created_at: string
}

export interface Assignment {
  id: string
  event_id: string
  giver_id: string
  receiver_id: string
  gift_type: string
  gift_id: string | null
  created_at: string
}

export interface ParticipantWithGifts extends Participant {
  gifts_to_receive?: {
    gift_type: string
    giver_name: string
  }[]
}

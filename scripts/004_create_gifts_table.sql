-- Create gifts table to separate gifts from participants
-- This allows admin to add gifts independently and do a secret sorteo

-- Create gifts table
CREATE TABLE IF NOT EXISTS gifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  gift_type TEXT NOT NULL,
  gift_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_gifts_event_id ON gifts(event_id);

-- RLS Policies for gifts
ALTER TABLE gifts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read gifts" ON gifts FOR SELECT USING (true);
CREATE POLICY "Allow public insert gifts" ON gifts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update gifts" ON gifts FOR UPDATE USING (true);
CREATE POLICY "Allow public delete gifts" ON gifts FOR DELETE USING (true);

-- Modify assignments table to reference gifts instead of having gift_type directly
-- We'll keep gift_type in assignments for backwards compatibility but add gift_id
ALTER TABLE assignments 
ADD COLUMN IF NOT EXISTS gift_id UUID REFERENCES gifts(id) ON DELETE SET NULL;

-- Note: The gift_type column in participants can be deprecated
-- but we keep it for backwards compatibility

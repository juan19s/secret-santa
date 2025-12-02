-- Add max_participants column to events table
-- Allow dynamic participant count instead of fixed 6

ALTER TABLE events 
ADD COLUMN IF NOT EXISTS max_participants INTEGER DEFAULT 6 CHECK (max_participants >= 2);

-- Update existing events to have default value
UPDATE events SET max_participants = 6 WHERE max_participants IS NULL;

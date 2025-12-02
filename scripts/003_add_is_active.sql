-- Add is_active column to events table
-- Allows admin to deactivate events

ALTER TABLE events 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

-- Update existing events to be active by default
UPDATE events SET is_active = TRUE WHERE is_active IS NULL;

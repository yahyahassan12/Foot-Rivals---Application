-- =====================================================
-- INVITATIONS TABLE
-- =====================================================
-- Run this SQL in your Supabase SQL Editor
-- This creates the invitations table for sending game invitations
-- =====================================================

-- Enable UUID extension (usually already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create invitations table
CREATE TABLE IF NOT EXISTS invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  recipient_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS invitations_booking_id_idx ON invitations(booking_id);
CREATE INDEX IF NOT EXISTS invitations_sender_id_idx ON invitations(sender_id);
CREATE INDEX IF NOT EXISTS invitations_recipient_user_id_idx ON invitations(recipient_user_id);
CREATE INDEX IF NOT EXISTS invitations_status_idx ON invitations(status);
CREATE INDEX IF NOT EXISTS invitations_recipient_name_idx ON invitations(recipient_name);

-- Enable Row Level Security
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view invitations they sent or received
CREATE POLICY "Users can view their invitations"
  ON invitations FOR SELECT
  USING (
    auth.role() = 'authenticated' AND (
      sender_id = auth.uid() OR
      recipient_user_id = auth.uid()
    )
  );

-- Policy: Users can insert invitations they send
CREATE POLICY "Users can insert invitations they send"
  ON invitations FOR INSERT
  WITH CHECK (
    auth.role() = 'authenticated' AND
    auth.uid() = sender_id
  );

-- Policy: Users can update invitations they received or sent
CREATE POLICY "Users can update their invitations"
  ON invitations FOR UPDATE
  USING (
    auth.role() = 'authenticated' AND (
      sender_id = auth.uid() OR
      recipient_user_id = auth.uid()
    )
  );

-- Ensure the update_updated_at_column function exists (from main schema)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc', NOW());
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at timestamp
DROP TRIGGER IF EXISTS update_invitations_updated_at ON invitations;
CREATE TRIGGER update_invitations_updated_at
  BEFORE UPDATE ON invitations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- DONE!
-- =====================================================
-- The invitations table is now ready to use!
-- Users can now send invitations from the booking details screen.
-- =====================================================


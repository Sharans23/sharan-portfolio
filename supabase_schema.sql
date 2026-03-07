-- Run this in your Supabase SQL Editor
CREATE TABLE visitors (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  name TEXT DEFAULT 'Guest',
  location TEXT,
  device TEXT,
  browser TEXT,
  os TEXT,
  screen_resolution TEXT,
  path TEXT DEFAULT '/',
  query_params JSONB
);

-- Enable Row Level Security (RLS) but allow inserts for tracking
ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous inserts" ON visitors FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated selects" ON visitors FOR SELECT USING (true);

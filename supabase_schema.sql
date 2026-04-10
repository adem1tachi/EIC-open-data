-- Create University Enum
CREATE TYPE university_type AS ENUM ('ESI', 'ENSSEA', 'ENSIA', 'NHSM');

-- Create Teams Table
-- Note: id is UUID to allow easy Supabase integration, but team_number is also unique and indexed.
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_number SERIAL UNIQUE NOT NULL,
    drive_link TEXT
);

-- Note: In Supabase table creation, we'll manually insert 10 teams.

-- Create Participants Table
CREATE TABLE participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    university university_type NOT NULL,
    specialty TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
    profile_image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Feedback Table
CREATE TABLE feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    participant_id UUID REFERENCES participants(id) ON DELETE CASCADE,
    experience_rating INT CHECK (experience_rating >= 1 AND experience_rating <= 5),
    organization_rating INT CHECK (organization_rating >= 1 AND organization_rating <= 5),
    favorite_part TEXT,
    added_value BOOLEAN,
    improvements TEXT,
    additional_feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Settings Table
CREATE TABLE settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    feedback_enabled BOOLEAN DEFAULT FALSE,
    mission_start_time TIMESTAMPTZ
);

-- Create Admin Auth Table
CREATE TABLE admin_auth (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    password_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert initial admin password
INSERT INTO admin_auth (password_text) VALUES ('cas and u');

-- Insert initial settings record
INSERT INTO settings (feedback_enabled) VALUES (FALSE);

-- Insert initial 10 teams (this depends on SERIAL if using SERIAL)
-- Better to manually insert if SERIAL is not used for specific IDs.
DO $$
BEGIN
    FOR i IN 1..10 LOOP
        INSERT INTO teams (team_number) VALUES (i);
    END LOOP;
END $$;

-- =============================================
-- Storage RLS Policies for 'participants' bucket
-- Note: Create a PUBLIC bucket named 'participants' in Supabase Storage first.
-- =============================================
CREATE POLICY "Public Read Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'participants');

CREATE POLICY "Allow Upload"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'participants');

CREATE POLICY "Allow Update"
ON storage.objects FOR UPDATE
USING (bucket_id = 'participants');

CREATE POLICY "Allow Delete"
ON storage.objects FOR DELETE
USING (bucket_id = 'participants');

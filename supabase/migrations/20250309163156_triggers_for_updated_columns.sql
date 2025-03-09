-- Function to automatically set updated_at timestamp
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for friendships table
CREATE TRIGGER set_timestamp_friendships
    BEFORE UPDATE ON friendships
    FOR EACH ROW
    EXECUTE FUNCTION handle_updated_at();

-- Trigger for profiles table
CREATE TRIGGER set_timestamp_profiles
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION handle_updated_at();

-- Trigger for travel_posts table
CREATE TRIGGER set_timestamp_travel_posts
    BEFORE UPDATE ON travel_posts
    FOR EACH ROW
    EXECUTE FUNCTION handle_updated_at();

-- Add updated_at column to trips table
ALTER TABLE trips
    ADD COLUMN updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP;

-- Trigger for trips table
CREATE TRIGGER set_timestamp_trips
    BEFORE UPDATE ON trips
    FOR EACH ROW
    EXECUTE FUNCTION handle_updated_at();

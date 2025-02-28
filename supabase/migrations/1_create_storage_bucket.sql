DO $$
BEGIN
  -- Check if bucket doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM storage.buckets WHERE id = 'travel-images'
  ) THEN
    -- Create bucket with default values
    INSERT INTO storage.buckets (id, name, public)
    VALUES ('travel-images', 'travel-images', true);
  END IF;
END $$; 
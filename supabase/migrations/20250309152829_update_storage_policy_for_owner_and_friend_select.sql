-- First drop the existing policies
DROP POLICY IF EXISTS "Public Access" ON storage.objects;

-- Create new policy that allows viewing images if they're in the travel-images bucket
-- and the folder name matches either your ID or a friend's ID
CREATE POLICY "users can view their own images and friends images"
ON storage.objects
AS PERMISSIVE
FOR SELECT
TO authenticated
USING (
  bucket_id = 'travel-images'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR 
    EXISTS (
      SELECT 1 
      FROM friendships
      WHERE status = 'accepted'
      AND (
        (requester_id = auth.uid() AND receiver_id::text = (storage.foldername(name))[1])
        OR 
        (receiver_id = auth.uid() AND requester_id::text = (storage.foldername(name))[1])
      )
    )
  )
);

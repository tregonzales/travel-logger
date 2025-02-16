-- Create storage bucket for travel images if it doesn't exist
do $$
begin
  if not exists (select from storage.buckets where id = 'travel-images') then
    insert into storage.buckets (id, name, public)
    values ('travel-images', 'travel-images', true);
  end if;
end $$;

-- Set up security policies for the bucket
do $$
begin
  if not exists (
    select from pg_policies 
    where schemaname = 'storage' 
    and tablename = 'objects' 
    and policyname = 'Public Access'
  ) then
    create policy "Public Access"
      on storage.objects for select
      using ( bucket_id = 'travel-images' );
  end if;

  if not exists (
    select from pg_policies 
    where schemaname = 'storage' 
    and tablename = 'objects' 
    and policyname = 'Authenticated users can upload images'
  ) then
    create policy "Authenticated users can upload images"
      on storage.objects for insert
      to authenticated
      with check (
        bucket_id = 'travel-images' AND
        auth.uid()::text = (storage.foldername(name))[1]
      );
  end if;

  if not exists (
    select from pg_policies 
    where schemaname = 'storage' 
    and tablename = 'objects' 
    and policyname = 'Users can update their own images'
  ) then
    create policy "Users can update their own images"
      on storage.objects for update
      to authenticated
      using (
        bucket_id = 'travel-images' AND
        auth.uid()::text = (storage.foldername(name))[1]
      );
  end if;

  if not exists (
    select from pg_policies 
    where schemaname = 'storage' 
    and tablename = 'objects' 
    and policyname = 'Users can delete their own images'
  ) then
    create policy "Users can delete their own images"
      on storage.objects for delete
      to authenticated
      using (
        bucket_id = 'travel-images' AND
        auth.uid()::text = (storage.foldername(name))[1]
      );
  end if;
end $$; 
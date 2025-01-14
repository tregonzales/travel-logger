-- Create a storage bucket for travel images
insert into storage.buckets (id, name, public)
values ('travel-images', 'travel-images', true);

-- Allow authenticated users to upload their own images
create policy "Users can upload their own images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'travel-images' 
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

-- Allow users to view only their own images
create policy "Individual user access"
  on storage.objects for select
  to authenticated
  using ((select auth.uid()) = owner_id::uuid); 
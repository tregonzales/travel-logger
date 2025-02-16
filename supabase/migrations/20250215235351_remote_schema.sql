grant delete on table "storage"."s3_multipart_uploads" to "postgres";

grant insert on table "storage"."s3_multipart_uploads" to "postgres";

grant references on table "storage"."s3_multipart_uploads" to "postgres";

grant select on table "storage"."s3_multipart_uploads" to "postgres";

grant trigger on table "storage"."s3_multipart_uploads" to "postgres";

grant truncate on table "storage"."s3_multipart_uploads" to "postgres";

grant update on table "storage"."s3_multipart_uploads" to "postgres";

grant delete on table "storage"."s3_multipart_uploads_parts" to "postgres";

grant insert on table "storage"."s3_multipart_uploads_parts" to "postgres";

grant references on table "storage"."s3_multipart_uploads_parts" to "postgres";

grant select on table "storage"."s3_multipart_uploads_parts" to "postgres";

grant trigger on table "storage"."s3_multipart_uploads_parts" to "postgres";

grant truncate on table "storage"."s3_multipart_uploads_parts" to "postgres";

grant update on table "storage"."s3_multipart_uploads_parts" to "postgres";

create policy "Authenticated users can upload images"
on "storage"."objects"
as permissive
for insert
to authenticated
with check (((bucket_id = 'travel-images'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));


create policy "Individual user access"
on "storage"."objects"
as permissive
for select
to authenticated
using ((( SELECT auth.uid() AS uid) = (owner_id)::uuid));


create policy "Public Access"
on "storage"."objects"
as permissive
for select
to public
using ((bucket_id = 'travel-images'::text));


create policy "Users can delete their own images"
on "storage"."objects"
as permissive
for delete
to authenticated
using (((bucket_id = 'travel-images'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));


create policy "Users can update their own images"
on "storage"."objects"
as permissive
for update
to authenticated
using (((bucket_id = 'travel-images'::text) AND ((auth.uid())::text = (storage.foldername(name))[1])));


create policy "Users can upload their own images"
on "storage"."objects"
as permissive
for insert
to authenticated
with check (((bucket_id = 'travel-images'::text) AND ((storage.foldername(name))[1] = ( SELECT (auth.uid())::text AS uid))));




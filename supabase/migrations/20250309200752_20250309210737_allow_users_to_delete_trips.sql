create policy "Users can delete their own trips"
on "public"."trips"
as permissive
for delete
to public
using ((( SELECT auth.uid() AS uid) = user_id));




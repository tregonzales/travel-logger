drop policy "Users can only UPDATE for accept/reject if its their friend req" on "public"."friendships";

create policy "Users can only UPDATE for accept/reject if its their friend req"
on "public"."friendships"
as permissive
for update
to authenticated
using ((((receiver_id = auth.uid()) AND (status = 'pending'::text)) OR ((requester_id = auth.uid()) AND (status = 'rejected'::text))))
with check (((status = ANY (ARRAY['pending'::text, 'accepted'::text, 'rejected'::text])) AND ((requester_id, receiver_id) = ( SELECT friendships_1.requester_id,
    friendships_1.receiver_id
   FROM friendships friendships_1
  WHERE (friendships_1.id = friendships.id)))));




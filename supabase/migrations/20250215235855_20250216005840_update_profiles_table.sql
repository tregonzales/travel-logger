drop policy "Users can insert their own posts" on "public"."travel_posts";

drop policy "Enable users to view their own data only" on "public"."trips";

drop policy "Users can only insert their own data" on "public"."trips";

drop policy "Users can only update their own data" on "public"."trips";

alter table "public"."profiles" alter column "created_at" set default (now() AT TIME ZONE 'utc'::text);

alter table "public"."profiles" alter column "updated_at" set default (now() AT TIME ZONE 'utc'::text);

alter table "public"."travel_posts" alter column "date" drop default;

create policy "Users can create their own posts"
on "public"."travel_posts"
as permissive
for insert
to public
with check ((auth.uid() = user_id));


create policy "Enable users to view their own data only"
on "public"."trips"
as permissive
for select
to authenticated
using ((( SELECT auth.uid() AS uid) = user_id));


create policy "Users can only insert their own data"
on "public"."trips"
as permissive
for insert
to public
with check ((( SELECT auth.uid() AS uid) = user_id));


create policy "Users can only update their own data"
on "public"."trips"
as permissive
for update
to authenticated
using ((( SELECT auth.uid() AS uid) = user_id));




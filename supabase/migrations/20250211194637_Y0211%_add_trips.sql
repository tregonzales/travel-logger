-- Add trip_id to existing travel_posts table
alter table if exists "public"."travel_posts" 
add column if not exists "trip_id" uuid;

-- Create new trips table
create table if not exists "public"."trips" (
    "id" uuid not null default gen_random_uuid(),
    "created_at" timestamp with time zone not null default now(),
    "title" text not null,
    "content" text,
    "start_date" timestamp with time zone,
    "end_date" timestamp with time zone,
    "color" text,
    "user_id" uuid,
    "marker" text
);

alter table if exists "public"."trips" enable row level security;

-- Create trips primary key
CREATE UNIQUE INDEX if not exists trips_pkey ON public.trips USING btree (id);

do $$ 
begin
  if not exists (select constraint_name 
                from information_schema.table_constraints 
                where table_name = 'trips' and constraint_name = 'trips_pkey') then
    alter table "public"."trips" add constraint "trips_pkey" PRIMARY KEY using index "trips_pkey";
  end if;
end $$;

-- Add foreign key constraints
do $$
begin
  if not exists (select constraint_name 
                from information_schema.table_constraints 
                where table_name = 'trips' and constraint_name = 'trips_user_id_fkey') then
    alter table "public"."trips" add constraint "trips_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id);
  end if;
end $$;

do $$
begin
  if not exists (select constraint_name 
                from information_schema.table_constraints 
                where table_name = 'travel_posts' and constraint_name = 'travel_posts_trip_id_fkey') then
    alter table "public"."travel_posts" add constraint "travel_posts_trip_id_fkey" FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL;
  end if;
end $$;

-- Grants for trips table - only what's needed
grant select, insert, update on table "public"."trips" to "authenticated";
grant select, insert, update on table "public"."trips" to "service_role";

-- RLS policies for trips
create policy "Enable users to view their own data only"
on "public"."trips"
as permissive
for select
to authenticated
using ((auth.uid() = user_id));

create policy "Users can only insert their own data"
on "public"."trips"
as permissive
for insert
to public
with check ((auth.uid() = user_id));

create policy "Users can only update their own data"
on "public"."trips"
as permissive
for update
to authenticated
using ((auth.uid() = user_id));


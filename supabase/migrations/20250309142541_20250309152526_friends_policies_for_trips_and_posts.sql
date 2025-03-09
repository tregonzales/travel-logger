drop policy if exists "Users can view their own posts" on "public"."travel_posts";

drop policy if exists "Enable users to view their own data only" on "public"."trips";

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM pg_policies 
        WHERE policyname = 'Users and friends can view their own posts' 
        AND tablename = 'travel_posts' 
        AND schemaname = 'public'
    ) THEN
        create policy "Users and friends can view their own posts"
        on "public"."travel_posts"
        as permissive
        for select
        to public
        using (((auth.uid() = user_id) OR (EXISTS ( SELECT 1
           FROM friendships
          WHERE ((friendships.status = 'accepted'::text) AND (((friendships.requester_id = auth.uid()) AND (friendships.receiver_id = travel_posts.user_id)) OR ((friendships.receiver_id = auth.uid()) AND (friendships.requester_id = travel_posts.user_id))))))));
    END IF;

    IF NOT EXISTS (
        SELECT 1 
        FROM pg_policies 
        WHERE policyname = 'Enable users and friendsto view their own data' 
        AND tablename = 'trips' 
        AND schemaname = 'public'
    ) THEN
        create policy "Enable users and friendsto view their own data"
        on "public"."trips"
        as permissive
        for select
        to authenticated
        using (((( SELECT auth.uid() AS uid) = user_id) OR (EXISTS ( SELECT 1
           FROM friendships
          WHERE ((friendships.status = 'accepted'::text) AND (((friendships.requester_id = auth.uid()) AND (friendships.receiver_id = trips.user_id)) OR ((friendships.receiver_id = auth.uid()) AND (friendships.requester_id = trips.user_id))))))));
    END IF;
END $$;




-- Drop old functions that are no longer used
drop function if exists update_user_profile(text, text);
drop function if exists create_travel_post(text, text, double precision, double precision, text[], text, text, text, timestamp with time zone);
drop function if exists get_travel_posts(); 
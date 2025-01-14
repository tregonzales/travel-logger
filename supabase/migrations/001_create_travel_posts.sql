-- Create travel posts table
create table travel_posts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  title text not null,
  content text,
  latitude double precision not null,
  longitude double precision not null,
  image_urls text[],
  place_id text,
  place_name text,
  place_url text,
  date timestamp with time zone not null,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS
alter table travel_posts enable row level security;

-- Create policies
create policy "Users can create their own posts"
  on travel_posts for insert
  with check (auth.uid() = user_id);

create policy "Users can view their own posts"
  on travel_posts for select
  using (auth.uid() = user_id);

create policy "Users can update their own posts"
  on travel_posts for update
  using (auth.uid() = user_id);
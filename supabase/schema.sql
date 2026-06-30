create table if not exists polls (
  id uuid default gen_random_uuid() primary key,
  question text not null,
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz default now(),
  expires_at timestamptz
);

create table if not exists options (
  id uuid default gen_random_uuid() primary key,
  poll_id uuid references polls(id) on delete cascade not null,
  label text not null,
  position int not null default 0
);

create table if not exists votes (
  id uuid default gen_random_uuid() primary key,
  poll_id uuid references polls(id) on delete cascade not null,
  option_id uuid references options(id) on delete cascade not null,
  voter_email text not null,
  created_at timestamptz default now(),
  unique(poll_id, voter_email)
);

-- Indexes
create index if not exists options_poll_id_idx on options(poll_id);
create index if not exists votes_poll_id_idx on votes(poll_id);

-- RLS
alter table polls enable row level security;
alter table options enable row level security;
alter table votes enable row level security;

-- Polls: anyone can read, authenticated users can create, owners can delete
create policy "polls_select" on polls for select using (true);
create policy "polls_insert" on polls for insert with check (auth.uid() = owner_id);
create policy "polls_delete" on polls for delete using (auth.uid() = owner_id);

-- Options: anyone can read, poll owners can insert/delete
create policy "options_select" on options for select using (true);
create policy "options_insert" on options for insert with check (
  exists (select 1 from polls where id = poll_id and owner_id = auth.uid())
);
create policy "options_delete" on options for delete using (
  exists (select 1 from polls where id = poll_id and owner_id = auth.uid())
);

-- Votes: anyone can read counts, anyone can insert (one per email per poll enforced by unique constraint)
create policy "votes_select" on votes for select using (true);
create policy "votes_insert" on votes for insert with check (true);

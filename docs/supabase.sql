create table deal_tags (
  id uuid primary key default gen_random_uuid(),
  contract_deal_id text not null unique,
  label text not null,
  normalized_label text,
  creator_wallet text not null,
  threshold int not null,
  max_pool int not null,
  participant_count int not null default 0,
  ranking_triggered boolean not null default false,
  created_at timestamptz not null default now()
);

create table deal_tag_participants (
  id uuid primary key default gen_random_uuid(),
  deal_tag_id uuid not null references deal_tags(id) on delete cascade,
  wallet_address text not null,
  joined_at timestamptz not null default now(),
  unique (deal_tag_id, wallet_address)
);

alter table deal_tags enable row level security;
alter table deal_tag_participants enable row level security;

create policy "Public metadata read"
  on deal_tags for select
  using (true);

create policy "Public participant metadata read"
  on deal_tag_participants for select
  using (true);

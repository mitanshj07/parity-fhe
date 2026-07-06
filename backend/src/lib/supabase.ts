import { createClient, SupabaseClient } from "@supabase/supabase-js";

export type DealTag = {
  id: string;
  contractDealId: string;
  label: string;
  normalizedLabel?: string;
  creatorWallet: string;
  threshold: number;
  maxPool: number;
  participantCount: number;
  rankingTriggered: boolean;
  createdAt: string;
};

type Participant = {
  dealTagId: string;
  walletAddress: string;
  joinedAt: string;
};

const memoryDeals = new Map<string, DealTag>();
const memoryParticipants: Participant[] = [];

function supabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}

function mapDeal(row: Record<string, unknown>): DealTag {
  return {
    id: String(row.id),
    contractDealId: String(row.contract_deal_id),
    label: String(row.label),
    normalizedLabel: row.normalized_label ? String(row.normalized_label) : undefined,
    creatorWallet: String(row.creator_wallet),
    threshold: Number(row.threshold),
    maxPool: Number(row.max_pool),
    participantCount: Number(row.participant_count),
    rankingTriggered: Boolean(row.ranking_triggered),
    createdAt: String(row.created_at)
  };
}

export async function listDealTags(): Promise<DealTag[]> {
  const client = supabase();
  if (!client) return [...memoryDeals.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const { data, error } = await client.from("deal_tags").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapDeal);
}

export async function createDealTag(input: Omit<DealTag, "id" | "participantCount" | "rankingTriggered" | "createdAt">) {
  const client = supabase();
  if (!client) {
    const existing = memoryDeals.get(input.contractDealId);
    if (existing) return existing;

    const deal: DealTag = {
      ...input,
      id: crypto.randomUUID(),
      participantCount: 0,
      rankingTriggered: false,
      createdAt: new Date().toISOString()
    };
    memoryDeals.set(input.contractDealId, deal);
    return deal;
  }

  const { data, error } = await client
    .from("deal_tags")
    .insert({
      contract_deal_id: input.contractDealId,
      label: input.label,
      normalized_label: input.normalizedLabel,
      creator_wallet: input.creatorWallet,
      threshold: input.threshold,
      max_pool: input.maxPool
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapDeal(data);
}

export async function joinDealTag(contractDealId: string, walletAddress: string) {
  const client = supabase();
  if (!client) {
    const deal = memoryDeals.get(contractDealId);
    if (!deal) {
      const error = new Error("Deal tag not found");
      Object.assign(error, { statusCode: 404 });
      throw error;
    }

    const alreadyJoined = memoryParticipants.some(
      (participant) => participant.dealTagId === deal.id && participant.walletAddress === walletAddress
    );
    if (!alreadyJoined) {
      memoryParticipants.push({ dealTagId: deal.id, walletAddress, joinedAt: new Date().toISOString() });
      deal.participantCount += 1;
    }
    return deal;
  }

  const { data: dealRow, error: dealError } = await client
    .from("deal_tags")
    .select("*")
    .eq("contract_deal_id", contractDealId)
    .single();
  if (dealError) throw dealError;

  const deal = mapDeal(dealRow);
  const { error: participantError } = await client.from("deal_tag_participants").upsert(
    {
      deal_tag_id: deal.id,
      wallet_address: walletAddress
    },
    { onConflict: "deal_tag_id,wallet_address" }
  );
  if (participantError) throw participantError;

  const { count, error: countError } = await client
    .from("deal_tag_participants")
    .select("*", { count: "exact", head: true })
    .eq("deal_tag_id", deal.id);
  if (countError) throw countError;

  const { data: updated, error: updateError } = await client
    .from("deal_tags")
    .update({ participant_count: count ?? deal.participantCount })
    .eq("id", deal.id)
    .select("*")
    .single();
  if (updateError) throw updateError;
  return mapDeal(updated);
}

export function resetMemoryStore() {
  memoryDeals.clear();
  memoryParticipants.length = 0;
}

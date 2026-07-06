import { z } from "zod";

const forbiddenExactKeys = new Set([
  "bid",
  "amount",
  "price",
  "encryptedbid",
  "ciphertext",
  "otheruserpercentile",
  "allpercentiles",
  "median",
  "average",
  "spread"
]);

const forbiddenFragments = ["bid", "ciphertext", "median", "average", "spread"];

export type PrivacyViolation = {
  path: string;
};

export function privacyGuard(input: unknown, path = "$"): PrivacyViolation | null {
  if (!input || typeof input !== "object") return null;

  if (Array.isArray(input)) {
    for (let index = 0; index < input.length; index++) {
      const violation = privacyGuard(input[index], `${path}[${index}]`);
      if (violation) return violation;
    }
    return null;
  }

  for (const [key, value] of Object.entries(input)) {
    const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (forbiddenExactKeys.has(normalized) || forbiddenFragments.some((fragment) => normalized.includes(fragment))) {
      return { path: `${path}.${key}` };
    }
    const violation = privacyGuard(value, `${path}.${key}`);
    if (violation) return violation;
  }

  return null;
}

export const walletSchema = z
  .string()
  .regex(/^0x[a-fA-F0-9]{40}$/, "Expected an EVM wallet address")
  .transform((value) => value.toLowerCase());

export const dealTagCreateSchema = z
  .object({
    contractDealId: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
    label: z.string().min(3).max(160),
    normalizedLabel: z.string().min(3).max(160).optional(),
    creatorWallet: walletSchema,
    threshold: z.number().int().min(3).max(8),
    maxPool: z.number().int().min(3).max(8)
  })
  .strict()
  .refine((data) => data.maxPool >= data.threshold, {
    message: "maxPool must be greater than or equal to threshold",
    path: ["maxPool"]
  });

export const joinDealSchema = z
  .object({
    walletAddress: walletSchema
  })
  .strict();

export const normalizeTagSchema = z
  .object({
    newLabel: z.string().min(3).max(160),
    existingLabels: z.array(z.string().min(3).max(160)).max(50)
  })
  .strict();

export const interpretResultSchema = z
  .object({
    resultType: z.enum(["rank", "percentile"]),
    value: z.number().int().min(0).max(100),
    category: z.string().min(2).max(80)
  })
  .strict();

export function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const message = parsed.error.issues.map((issue) => `${issue.path.join(".") || "body"}: ${issue.message}`).join("; ");
    const error = new Error(message);
    Object.assign(error, { statusCode: 400 });
    throw error;
  }
  return parsed.data;
}

import { SplitType } from "@/generated/prisma";

export type SplitInput = {
  amount: bigint;
  splitType: SplitType;
  participants: {
    userId: string;
    percentage?: number;
    shares?: number;
    exactAmount?: bigint;
  }[];
  currency: string;
};

export type SplitResult = {
  userId: string;
  amount: bigint;
  currency: string;
}[];

export function calculateExpenseSplits(input: SplitInput): SplitResult {
  const { amount, splitType, participants, currency } = input;

  switch (splitType) {
    case "EQUAL":
      return splitEqual(amount, participants, currency);

    case "PERCENTAGE":
      return splitByPercentage(amount, participants, currency);

    case "SHARES":
      return splitByShares(amount, participants, currency);

    case "UNEQUAL":
      return splitUnequal(participants);

    default:
      throw new Error(`Unknown split type: ${splitType}`);
  }
}

function splitEqual(amount: bigint, participants: SplitInput["participants"], currency: string): SplitResult {
  const count = BigInt(participants.length);
  if (count === 0n) return [];

  const share = amount / count;
  const remainder = amount % count;

  return participants.map((p, index) => ({
    userId: p.userId,
    amount: index === 0 ? share + remainder : share,
    currency,
  }));
}

function splitByPercentage(amount: bigint, participants: SplitInput["participants"], currency: string): SplitResult {
  const totalPercentage = participants.reduce((sum, p) => sum + (p.percentage || 0), 0);

  if (Math.abs(totalPercentage - 100) > 0.01) {
    throw new Error("Percentages must sum to 100");
  }

  const results: SplitResult = [];
  let allocated = 0n;

  participants.forEach((p, index) => {
    const percentage = p.percentage || 0;
    const share = (amount * BigInt(Math.round(percentage * 100))) / 10000n;

    allocated += share;

    if (index === participants.length - 1) {
      results.push({
        userId: p.userId,
        amount: amount - allocated + share,
        currency,
      });
    } else {
      results.push({
        userId: p.userId,
        amount: share,
        currency,
      });
    }
  });

  return results;
}

function splitByShares(amount: bigint, participants: SplitInput["participants"], currency: string): SplitResult {
  const totalShares = participants.reduce((sum, p) => sum + (p.shares || 0), 0);

  if (totalShares === 0) {
    throw new Error("Shares must be greater than 0");
  }

  const results: SplitResult = [];
  let allocated = 0n;

  participants.forEach((p, index) => {
    const shares = p.shares || 0;
    const share = (amount * BigInt(shares)) / BigInt(totalShares);

    allocated += share;

    if (index === participants.length - 1) {
      results.push({
        userId: p.userId,
        amount: amount - allocated + share,
        currency,
      });
    } else {
      results.push({
        userId: p.userId,
        amount: share,
        currency,
      });
    }
  });

  return results;
}

function splitUnequal(participants: SplitInput["participants"]): SplitResult {
  return participants.map((p) => ({
    userId: p.userId,
    amount: p.exactAmount || 0n,
    currency: "USD",
  }));
}

import { z } from "zod";
import { protectedProcedure, createTRPCRouter } from "../trpc";
import { prisma } from "../../lib/prisma";
import { calculateNetBalances, simplifyDebts } from "../../lib/algorithms/settlement";

export const settlementRouter = createTRPCRouter({
  calculateBalances: protectedProcedure
    .input(z.object({ groupId: z.string() }))
    .query(async ({ input, ctx }) => {
      const expenses = await prisma.expense.findMany({
        where: {
          groupId: input.groupId,
        },
        include: {
          splits: {
            select: {
              userId: true,
              amount: true,
            },
          },
        },
      });

      const expenseData = expenses.map((expense) => ({
        paidBy: expense.paidBy,
        splits: expense.splits.map((split) => ({
          userId: split.userId,
          amount: split.amount,
        })),
      }));

      const balances = calculateNetBalances(expenseData);

      const balancesWithUsers = await Promise.all(
        balances.map(async (balance) => {
          const user = await prisma.user.findUnique({
            where: { id: balance.userId },
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          });
          return {
            ...balance,
            user,
          };
        })
      );

      return balancesWithUsers;
    }),

  getSimplifiedSettlements: protectedProcedure
    .input(z.object({ groupId: z.string() }))
    .query(async ({ input, ctx }) => {
      const expenses = await prisma.expense.findMany({
        where: {
          groupId: input.groupId,
        },
        include: {
          splits: {
            select: {
              userId: true,
              amount: true,
            },
          },
        },
      });

      const expenseData = expenses.map((expense) => ({
        paidBy: expense.paidBy,
        splits: expense.splits.map((split) => ({
          userId: split.userId,
          amount: split.amount,
        })),
      }));

      const balances = calculateNetBalances(expenseData);
      const settlements = simplifyDebts(balances);

      const settlementsWithUsers = await Promise.all(
        settlements.map(async (settlement) => {
          const [fromUser, toUser] = await Promise.all([
            prisma.user.findUnique({
              where: { id: settlement.from },
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
              },
            }),
            prisma.user.findUnique({
              where: { id: settlement.to },
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
              },
            }),
          ]);

          return {
            ...settlement,
            fromUser,
            toUser,
          };
        })
      );

      return settlementsWithUsers;
    }),

  createSettlement: protectedProcedure
    .input(
      z.object({
        groupId: z.string(),
        fromUserId: z.string(),
        toUserId: z.string(),
        amount: z.string().transform((val) => BigInt(Math.round(parseFloat(val) * 100))),
        currency: z.string().default("USD"),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id!;
      const group = await prisma.group.findFirst({
        where: {
          id: input.groupId,
          members: {
            some: {
              userId,
            },
          },
        },
      });

      if (!group) {
        throw new Error("Group not found or no access");
      }

      const settlement = await prisma.settlement.create({
        data: {
          groupId: input.groupId,
          fromUserId: input.fromUserId,
          toUserId: input.toUserId,
          amount: input.amount,
          currency: input.currency,
          notes: input.notes,
        },
        include: {
          fromUser: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          toUser: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
        },
      });

      return settlement;
    }),

  markAsCompleted: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id!;
      const settlement = await prisma.settlement.findFirst({
        where: {
          id: input.id,
          toUserId: userId,
          status: "PENDING",
        },
      });

      if (!settlement) {
        throw new Error("Settlement not found or not pending");
      }

      const updated = await prisma.settlement.update({
        where: { id: input.id },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });

      return updated;
    }),

  list: protectedProcedure
    .input(
      z.object({
        groupId: z.string(),
        status: z.enum(["PENDING", "COMPLETED", "CANCELLED"]).optional(),
        limit: z.number().min(1).max(100).default(50),
      })
    )
    .query(async ({ input, ctx }) => {
      const settlements = await prisma.settlement.findMany({
        where: {
          groupId: input.groupId,
          ...(input.status && { status: input.status }),
        },
        include: {
          fromUser: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          toUser: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        take: input.limit,
      });

      return settlements;
    }),
});

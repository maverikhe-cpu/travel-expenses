import { z } from "zod";
import { protectedProcedure, createTRPCRouter } from "../trpc";
import { prisma } from "../../lib/prisma";
import { calculateExpenseSplits } from "../../lib/algorithms/split";

export const expenseRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        groupId: z.string(),
        description: z.string().min(1).max(500),
        amount: z.string().transform((val) => BigInt(Math.round(parseFloat(val) * 100))),
        currency: z.string().default("USD"),
        splitType: z.enum(["EQUAL", "UNEQUAL", "SHARES", "PERCENTAGE"]),
        category: z.enum(["ACCOMMODATION", "TRANSPORTATION", "FOOD", "ACTIVITIES", "SHOPPING", "OTHERS"]),
        date: z.date().optional(),
        receiptUrl: z.string().optional(),
        participants: z.array(
          z.object({
            userId: z.string(),
            percentage: z.number().optional(),
            shares: z.number().optional(),
            exactAmount: z.string().optional().transform((val) => val ? BigInt(Math.round(parseFloat(val) * 100)) : undefined),
          })
        ),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const splits = calculateExpenseSplits({
        amount: input.amount,
        splitType: input.splitType,
        participants: input.participants,
        currency: input.currency,
      });

      const userId = ctx.user.id!;
      const expense = await prisma.expense.create({
        data: {
          groupId: input.groupId,
          paidBy: userId,
          description: input.description,
          amount: input.amount,
          currency: input.currency,
          splitType: input.splitType,
          category: input.category,
          date: input.date,
          receiptUrl: input.receiptUrl,
          splits: {
            create: splits.map((split) => ({
              userId: split.userId,
              amount: split.amount,
              currency: split.currency,
            })),
          },
        },
        include: {
          paidByUser: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          splits: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  image: true,
                },
              },
            },
          },
        },
      });

      return expense;
    }),

  list: protectedProcedure
    .input(
      z.object({
        groupId: z.string(),
        category: z.enum(["ACCOMMODATION", "TRANSPORTATION", "FOOD", "ACTIVITIES", "SHOPPING", "OTHERS"]).optional(),
        limit: z.number().min(1).max(100).default(50),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const expenses = await prisma.expense.findMany({
        where: {
          groupId: input.groupId,
          ...(input.category && { category: input.category }),
        },
        include: {
          paidByUser: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          splits: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  image: true,
                },
              },
            },
          },
        },
        orderBy: {
          date: "desc",
        },
        take: input.limit,
      });

      return expenses;
    }),

  byId: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const expense = await prisma.expense.findUnique({
        where: { id: input.id },
        include: {
          paidByUser: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          splits: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  image: true,
                },
              },
            },
          },
        },
      });

      return expense;
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        description: z.string().min(1).max(500).optional(),
        amount: z.string().optional().transform((val) => val ? BigInt(Math.round(parseFloat(val) * 100)) : undefined),
        category: z.enum(["ACCOMMODATION", "TRANSPORTATION", "FOOD", "ACTIVITIES", "SHOPPING", "OTHERS"]).optional(),
        receiptUrl: z.string().optional(),
        splitType: z.enum(["EQUAL", "UNEQUAL", "SHARES", "PERCENTAGE"]).optional(),
        participants: z.array(
          z.object({
            userId: z.string(),
            percentage: z.number().optional(),
            shares: z.number().optional(),
            exactAmount: z.string().optional().transform((val) => val ? BigInt(Math.round(parseFloat(val) * 100)) : undefined),
          })
        ).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id!;
      const expense = await prisma.expense.findFirst({
        where: {
          id: input.id,
          group: {
            members: {
              some: {
                userId,
              },
            },
          },
        },
      });

      if (!expense) {
        throw new Error("Expense not found or no access");
      }

      let splits = undefined;
      if (input.splitType && input.participants && input.amount) {
        splits = calculateExpenseSplits({
          amount: input.amount,
          splitType: input.splitType,
          participants: input.participants,
          currency: expense.currency,
        });
      }

      const updated = await prisma.expense.update({
        where: { id: input.id },
        data: {
          ...(input.description && { description: input.description }),
          ...(input.amount !== undefined && { amount: input.amount }),
          ...(input.category && { category: input.category }),
          ...(input.receiptUrl !== undefined && { receiptUrl: input.receiptUrl }),
          ...(splits && {
            splits: {
              deleteMany: {},
              create: splits.map((split) => ({
                userId: split.userId,
                amount: split.amount,
                currency: split.currency,
              })),
            },
          }),
        },
        include: {
          paidByUser: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          splits: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  image: true,
                },
              },
            },
          },
        },
      });

      return updated;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id!;
      const expense = await prisma.expense.findFirst({
        where: {
          id: input.id,
          paidBy: userId,
        },
      });

      if (!expense) {
        throw new Error("Expense not found or not authorized to delete");
      }

      await prisma.expense.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

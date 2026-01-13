import { z } from "zod";
import { protectedProcedure, createTRPCRouter } from "../trpc";
import { prisma } from "../../lib/prisma";

export const groupRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(100),
        description: z.string().optional(),
        currency: z.string().default("USD"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id!;
      const group = await prisma.group.create({
        data: {
          name: input.name,
          description: input.description,
          currency: input.currency,
          createdById: userId,
          members: {
            create: {
              userId,
              role: "ADMIN",
            },
          },
        },
        include: {
          members: {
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

      return group;
    }),

  list: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.user.id!;
    const groups = await prisma.group.findMany({
      where: {
        members: {
          some: {
            userId,
          },
        },
      },
      include: {
        members: {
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
        _count: {
          select: {
            members: true,
            expenses: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return groups;
  }),

  byId: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const userId = ctx.user.id!;
      const group = await prisma.group.findFirst({
        where: {
          id: input.id,
          members: {
            some: {
              userId,
            },
          },
        },
        include: {
          members: {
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
          expenses: {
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
          },
        },
      });

      if (!group) {
        throw new Error("Group not found");
      }

      return group;
    }),

  join: protectedProcedure
    .input(
      z.object({
        groupId: z.string(),
        role: z.enum(["ADMIN", "MEMBER"]).default("MEMBER"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id!;
      const existing = await prisma.groupMember.findUnique({
        where: {
          groupId_userId: {
            groupId: input.groupId,
            userId,
          },
        },
      });

      if (existing) {
        throw new Error("Already a member of this group");
      }

      const member = await prisma.groupMember.create({
        data: {
          groupId: input.groupId,
          userId,
          role: input.role,
        },
        include: {
          group: {
            include: {
              members: {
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
          },
        },
      });

      return member.group;
    }),

  leave: protectedProcedure
    .input(z.object({ groupId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id!;
      const member = await prisma.groupMember.findUnique({
        where: {
          groupId_userId: {
            groupId: input.groupId,
            userId,
          },
        },
      });

      if (!member) {
        throw new Error("Not a member of this group");
      }

      await prisma.groupMember.delete({
        where: {
          id: member.id,
        },
      });

      return { success: true };
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(1).max(100).optional(),
        description: z.string().optional(),
        currency: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id!;
      const member = await prisma.groupMember.findFirst({
        where: {
          groupId: input.id,
          userId,
          role: "ADMIN",
        },
      });

      if (!member) {
        throw new Error("Not authorized to update this group");
      }

      const group = await prisma.group.update({
        where: { id: input.id },
        data: {
          ...(input.name && { name: input.name }),
          ...(input.description !== undefined && { description: input.description }),
          ...(input.currency && { currency: input.currency }),
        },
      });

      return group;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.user.id!;
      const member = await prisma.groupMember.findFirst({
        where: {
          groupId: input.id,
          userId,
          role: "ADMIN",
        },
      });

      if (!member) {
        throw new Error("Not authorized to delete this group");
      }

      await prisma.group.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});

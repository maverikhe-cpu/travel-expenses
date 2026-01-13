import { createTRPCRouter } from "./trpc";
import { groupRouter } from "./routers/group";
import { expenseRouter } from "./routers/expense";
import { settlementRouter } from "./routers/settlement";

export const appRouter = createTRPCRouter({
  groups: groupRouter,
  expenses: expenseRouter,
  settlements: settlementRouter,
});

export type AppRouter = typeof appRouter;

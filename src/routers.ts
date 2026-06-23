import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { createIssue, getIssues, updateIssueStatus, getIssueStats, filterIssues, deleteIssue } from "./db";
import { z } from "zod";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  issues: router({
    list: publicProcedure.query(async () => {
      return await getIssues();
    }),
    create: publicProcedure
      .input(z.object({
        description: z.string().min(1),
        severity: z.enum(["Low", "Medium", "High"]),
      }))
      .mutation(async ({ input }) => {
        return await createIssue(input.description, input.severity);
      }),
    updateStatus: publicProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["Open", "Resolved", "Closed"]),
      }))
      .mutation(async ({ input }) => {
        return await updateIssueStatus(input.id, input.status);
      }),
    delete: publicProcedure
      .input(z.object({
        id: z.number(),
      }))
      .mutation(async ({ input }) => {
        return await deleteIssue(input.id);
      }),
    stats: publicProcedure.query(async () => {
      return await getIssueStats();
    }),
    filter: publicProcedure
      .input(z.object({
        severity: z.enum(["Low", "Medium", "High"]).optional(),
        status: z.enum(["Open", "Resolved", "Closed"]).optional(),
      }))
      .query(async ({ input }) => {
        return await filterIssues(input.severity, input.status);
      }),
  }),
});

export type AppRouter = typeof appRouter;
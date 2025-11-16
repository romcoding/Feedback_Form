import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { invokeLLM } from "./_core/llm";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { getAllQuestions, insertQuestion, updateQuestionAnswer } from "./db";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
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

  questions: router({
    /**
     * Submit a new question and generate an LLM answer
     */
    submit: publicProcedure
      .input(
        z.object({
          question: z.string().min(1, "Question cannot be empty"),
          industry: z.enum(["FSI", "Healthcare", "Manufacturing", "Others"]),
        })
      )
      .mutation(async ({ input }) => {
        // Insert the question first
        const result = await insertQuestion({
          question: input.question,
          industry: input.industry,
          answer: null,
        });

        const questionId = Number((result as any).insertId);

        // Generate answer using LLM in the background
        // We don't await this to return quickly to the user
        (async () => {
          try {
            const llmResponse = await invokeLLM({
              messages: [
                {
                  role: "system",
                  content: `You are an AI assistant at the SwissAI Summit. Answer questions from participants in the ${input.industry} industry. Provide concise, informative, and professional answers.`,
                },
                {
                  role: "user",
                  content: input.question,
                },
              ],
            });

            const answerContent = llmResponse.choices[0]?.message?.content;
            const answer = typeof answerContent === 'string' ? answerContent : "Unable to generate answer.";
            await updateQuestionAnswer(questionId, answer);
          } catch (error) {
            console.error("Error generating LLM answer:", error);
            await updateQuestionAnswer(questionId, "Error generating answer. Please try again.");
          }
        })();

        return { success: true, questionId };
      }),

    /**
     * Get all questions with their answers, grouped by industry
     */
    list: publicProcedure.query(async () => {
      const allQuestions = await getAllQuestions();
      return allQuestions;
    }),
  }),
});

export type AppRouter = typeof appRouter;

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Store transcript with analysis
export const create = mutation({
    args: {
        callId: v.optional(v.id("calls")),
        leadId: v.id("leads"),
        content: v.string(),
        summary: v.optional(v.string()),
        sentiment: v.optional(v.string()),
        interestLevel: v.optional(v.string()),
        insights: v.optional(v.array(v.string())),
        requirements: v.optional(v.array(v.string())),
    },
    handler: async (ctx, args) => {
        const transcriptId = await ctx.db.insert("transcripts", {
            ...args,
            analyzedAt: args.summary ? Date.now() : undefined,
        });
        return transcriptId;
    },
});

// Update transcript with AI analysis
export const updateAnalysis = mutation({
    args: {
        transcriptId: v.id("transcripts"),
        summary: v.string(),
        sentiment: v.string(),
        interestLevel: v.string(),
        insights: v.array(v.string()),
        requirements: v.array(v.string()),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.transcriptId, {
            summary: args.summary,
            sentiment: args.sentiment,
            interestLevel: args.interestLevel,
            insights: args.insights,
            requirements: args.requirements,
            analyzedAt: Date.now(),
        });
    },
});

// Get transcript by call ID
export const getByCall = query({
    args: { callId: v.id("calls") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("transcripts")
            .withIndex("by_call", (q) => q.eq("callId", args.callId))
            .first();
    },
});

// Get transcript by lead ID
export const getByLead = query({
    args: { leadId: v.id("leads") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("transcripts")
            .withIndex("by_lead", (q) => q.eq("leadId", args.leadId))
            .order("desc")
            .collect();
    },
});

// Get all transcripts with call and lead info
export const listWithDetails = query({
    args: {},
    handler: async (ctx) => {
        const transcripts = await ctx.db.query("transcripts").order("desc").collect();

        const enriched = await Promise.all(
            transcripts.map(async (transcript) => {
                const call = transcript.callId ? await ctx.db.get(transcript.callId) : null;
                const lead = await ctx.db.get(transcript.leadId);
                return { ...transcript, call, lead };
            })
        );

        return enriched;
    },
});

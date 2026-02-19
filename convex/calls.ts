import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create a new call record
export const create = mutation({
    args: {
        leadId: v.id("leads"),
        vapiCallId: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const callId = await ctx.db.insert("calls", {
            leadId: args.leadId,
            vapiCallId: args.vapiCallId,
            status: "initiated",
            startedAt: Date.now(),
        });

        // Update lead status
        await ctx.db.patch(args.leadId, { status: "calling" });

        return callId;
    },
});

// Update call status
export const updateStatus = mutation({
    args: {
        callId: v.id("calls"),
        status: v.string(),
        duration: v.optional(v.number()),
        recordingUrl: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const updates: Record<string, unknown> = { status: args.status };

        if (args.status === "completed" || args.status === "failed") {
            updates.endedAt = Date.now();
        }
        if (args.duration !== undefined) {
            updates.duration = args.duration;
        }
        if (args.recordingUrl !== undefined) {
            updates.recordingUrl = args.recordingUrl;
        }

        await ctx.db.patch(args.callId, updates);

        // Update lead status based on call outcome
        const call = await ctx.db.get(args.callId);
        if (call) {
            await ctx.db.patch(call.leadId, {
                status: args.status === "completed" ? "completed" : args.status === "failed" ? "failed" : "calling",
            });
        }
    },
});

// Get call by Vapi call ID
export const getByVapiId = query({
    args: { vapiCallId: v.string() },
    handler: async (ctx, args) => {
        const calls = await ctx.db.query("calls").collect();
        return calls.find((c) => c.vapiCallId === args.vapiCallId) || null;
    },
});

// Get calls for a lead
export const getByLead = query({
    args: { leadId: v.id("leads") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("calls")
            .withIndex("by_lead", (q) => q.eq("leadId", args.leadId))
            .order("desc")
            .collect();
    },
});

// Get all calls with lead info
export const listWithLeads = query({
    args: {},
    handler: async (ctx) => {
        const calls = await ctx.db.query("calls").order("desc").collect();

        const callsWithLeads = await Promise.all(
            calls.map(async (call) => {
                const lead = await ctx.db.get(call.leadId);
                return { ...call, lead };
            })
        );

        return callsWithLeads;
    },
});

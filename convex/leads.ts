import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create a new lead
export const create = mutation({
    args: {
        name: v.string(),
        email: v.string(),
        phone: v.string(),
        company: v.optional(v.string()),
        projectType: v.optional(v.string()),
        budget: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const leadId = await ctx.db.insert("leads", {
            ...args,
            status: "new",
            createdAt: Date.now(),
        });
        return leadId;
    },
});

// Update lead status
export const updateStatus = mutation({
    args: {
        leadId: v.id("leads"),
        status: v.string(),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.leadId, { status: args.status });
    },
});

// Get all leads (real-time)
export const list = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db
            .query("leads")
            .withIndex("by_created")
            .order("desc")
            .collect();
    },
});

// Get lead by ID
export const getById = query({
    args: { leadId: v.id("leads") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.leadId);
    },
});

// Get leads by status
export const getByStatus = query({
    args: { status: v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("leads")
            .withIndex("by_status", (q) => q.eq("status", args.status))
            .collect();
    },
});

// Get lead with call and transcript data
export const getWithDetails = query({
    args: { leadId: v.id("leads") },
    handler: async (ctx, args) => {
        const lead = await ctx.db.get(args.leadId);
        if (!lead) return null;

        const calls = await ctx.db
            .query("calls")
            .withIndex("by_lead", (q) => q.eq("leadId", args.leadId))
            .collect();

        const transcripts = await ctx.db
            .query("transcripts")
            .withIndex("by_lead", (q) => q.eq("leadId", args.leadId))
            .collect();

        return { lead, calls, transcripts };
    },
});

// Dashboard summary query
export const getDashboardStats = query({
    args: {},
    handler: async (ctx) => {
        const allLeads = await ctx.db.query("leads").collect();

        const stats = {
            total: allLeads.length,
            new: allLeads.filter((l) => l.status === "new").length,
            calling: allLeads.filter((l) => l.status === "calling").length,
            completed: allLeads.filter((l) => l.status === "completed").length,
            failed: allLeads.filter((l) => l.status === "failed").length,
        };

        return stats;
    },
});

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  leads: defineTable({
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    company: v.optional(v.string()),
    projectType: v.optional(v.string()),
    budget: v.optional(v.string()),
    status: v.string(), // "new", "calling", "completed", "failed"
    createdAt: v.number(),
  }).index("by_status", ["status"])
    .index("by_created", ["createdAt"]),

  calls: defineTable({
    leadId: v.id("leads"),
    vapiCallId: v.optional(v.string()),
    status: v.string(), // "initiated", "in-progress", "completed", "failed"
    duration: v.optional(v.number()),
    recordingUrl: v.optional(v.string()),
    startedAt: v.optional(v.number()),
    endedAt: v.optional(v.number()),
  }).index("by_lead", ["leadId"])
    .index("by_status", ["status"]),

  transcripts: defineTable({
    callId: v.optional(v.id("calls")),
    leadId: v.id("leads"),
    content: v.string(),
    summary: v.optional(v.string()),
    sentiment: v.optional(v.string()), // "positive", "neutral", "negative"
    interestLevel: v.optional(v.string()), // "high", "medium", "low"
    insights: v.optional(v.array(v.string())),
    requirements: v.optional(v.array(v.string())),
    analyzedAt: v.optional(v.number()),
  }).index("by_call", ["callId"])
    .index("by_lead", ["leadId"]),
});

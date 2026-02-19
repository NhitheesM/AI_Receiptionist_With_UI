import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

const http = httpRouter();

// Webhook endpoint for n8n to trigger calls
http.route({
    path: "/webhook/new-lead",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        const body = await request.json();

        const leadId = await ctx.runMutation(api.leads.create, {
            name: body.name,
            email: body.email,
            phone: body.phone,
            company: body.company,
            projectType: body.projectType,
            budget: body.budget,
        });

        return new Response(JSON.stringify({ success: true, leadId }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    }),
});

// Webhook for Vapi call events
http.route({
    path: "/webhook/vapi",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        const body = await request.json();
        const { type, call } = body;

        console.log("Vapi webhook received:", type, call?.id);

        if (type === "call.started" && call?.id) {
            // Find the call by Vapi ID and update status
            const existingCall = await ctx.runQuery(api.calls.getByVapiId, {
                vapiCallId: call.id,
            });

            if (existingCall) {
                await ctx.runMutation(api.calls.updateStatus, {
                    callId: existingCall._id,
                    status: "in-progress",
                });
            }
        }

        if (type === "call.ended" && call?.id) {
            const existingCall = await ctx.runQuery(api.calls.getByVapiId, {
                vapiCallId: call.id,
            });

            if (existingCall) {
                await ctx.runMutation(api.calls.updateStatus, {
                    callId: existingCall._id,
                    status: "completed",
                    duration: call.duration,
                    recordingUrl: call.recordingUrl,
                });
            }
        }

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    }),
});

// Webhook for transcript and analysis from n8n
http.route({
    path: "/webhook/transcript",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        const body = await request.json();

        await ctx.runMutation(api.transcripts.create, {
            callId: body.callId || undefined,
            leadId: body.leadId,
            content: body.content || "",
            summary: body.summary,
            sentiment: body.sentiment,
            interestLevel: body.interestLevel,
            insights: body.insights,
            requirements: body.requirements,
        });

        // Also update lead status to completed
        if (body.leadId) {
            try {
                await ctx.runMutation(api.leads.updateStatus, {
                    leadId: body.leadId,
                    status: "completed",
                });
            } catch (e) {
                console.error("Failed to update lead status:", e);
            }
        }

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    }),
});

// Create or update call status endpoint (for n8n)
http.route({
    path: "/webhook/call-status",
    method: "POST",
    handler: httpAction(async (ctx, request) => {
        const body = await request.json();

        // If status is "initiated" and we have a leadId, create a new call record
        if (body.status === "initiated" && body.leadId) {
            const callId = await ctx.runMutation(api.calls.create, {
                leadId: body.leadId,
                vapiCallId: body.vapiCallId,
            });

            return new Response(JSON.stringify({ success: true, callId }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            });
        }

        // Otherwise, update an existing call record
        if (body.callId) {
            await ctx.runMutation(api.calls.updateStatus, {
                callId: body.callId,
                status: body.status,
                duration: body.duration,
                recordingUrl: body.recordingUrl,
            });
        }

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    }),
});

export default http;

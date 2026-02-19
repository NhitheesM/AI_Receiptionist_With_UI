"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight, Phone, CheckCircle2, Loader2, Sparkles, User, Mail } from "lucide-react";

// Flow Steps
type Step = "form" | "submitted" | "calling" | "analyzing" | "summary";

export default function SinglePageFlow() {
    const [step, setStep] = useState<Step>("form");
    const [leadId, setLeadId] = useState<string | null>(null);

    // Custom Hook to manage lead status
    const lead = useQuery(api.leads.getById, leadId ? { leadId: leadId as any } : "skip");
    const transcript = useQuery(api.transcripts.getByLead, leadId ? { leadId: leadId as any } : "skip");

    // Effect to advance steps based on lead status
    useEffect(() => {
        if (!lead) return;

        if (step === "submitted" && lead.status === "calling") {
            setStep("calling");
        } else if (step === "calling" && lead.status === "completed") {
            setStep("analyzing");
            // Simulate analysis time if transcript isn't ready
            setTimeout(() => {
                // If we have a transcript, move to summary
                if (transcript && transcript.length > 0) {
                    setStep("summary");
                }
            }, 3000);
        } else if (step === "analyzing" && transcript && transcript.length > 0) {
            setStep("summary");
        }
    }, [lead, transcript, step]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 transition-colors duration-500">

            {/* Header / Logo Area */}
            <div className="mb-12 text-center">
                <h1 className="text-2xl font-semibold tracking-tight text-primary">Lumina Interiors</h1>
                <p className="text-muted-foreground text-sm mt-1">AI Receptionist Test Interface</p>
            </div>

            <div className="w-full max-w-2xl">
                <AnimatePresence mode="wait">

                    {/* STEP 1: FORM */}
                    {step === "form" && (
                        <LeadForm onSubmitted={(id) => {
                            setLeadId(id);
                            setStep("submitted");
                        }} />
                    )}

                    {/* FLOW VISUALIZATION & STATES */}
                    {step !== "form" && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="w-full"
                        >
                            {/* Progress Flow Arrows */}
                            <div className="flex items-center justify-center mb-16 overflow-x-auto">
                                <FlowStep
                                    label="Form Submitted"
                                    active={step === "submitted"}
                                    completed={["calling", "analyzing", "summary"].includes(step)}
                                />
                                <FlowArrow />
                                <FlowStep
                                    label="Call Triggered"
                                    active={step === "calling"}
                                    completed={["analyzing", "summary"].includes(step)}
                                />
                                <FlowArrow />
                                <FlowStep
                                    label="AI Analyzing"
                                    active={step === "analyzing"}
                                    completed={step === "summary"}
                                />
                                <FlowArrow />
                                <FlowStep
                                    label="Final Summary"
                                    active={step === "summary"}
                                    completed={false}
                                />
                            </div>

                            {/* State Content Cards */}
                            <div className="flex justify-center">

                                {step === "submitted" && (
                                    <StatusCard
                                        icon={<CheckCircle2 className="w-8 h-8 text-secondary-foreground" />}
                                        title="Request Received"
                                        description="Your info has been sent to our system."
                                    />
                                )}

                                {step === "calling" && (
                                    <StatusCard
                                        icon={<Phone className="w-8 h-8 text-blue-500 animate-pulse" />}
                                        title="Calling You Now..."
                                        description="Our AI receptionist is dialing your number."
                                        subtext="Please answer the call to proceed."
                                    />
                                )}

                                {step === "analyzing" && (
                                    <StatusCard
                                        icon={<Sparkles className="w-8 h-8 text-purple-500" />}
                                        title="Analyzing Conversation"
                                        description="The AI is processing the transcript and extracting insights."
                                        loading
                                    />
                                )}

                                {step === "summary" && transcript && transcript[0] && (
                                    <SummaryCard data={transcript[0]} />
                                )}

                            </div>
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>
        </div>
    );
}

// ------------------------------------------------------------------
// Sub-Components
// ------------------------------------------------------------------

function LeadForm({ onSubmitted }: { onSubmitted: (id: string) => void }) {
    const [formData, setFormData] = useState({ name: "", email: "", phone: "" });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const createLead = useMutation(api.leads.create);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const leadId = await createLead(formData);

            // Trigger n8n webhook
            const webhookUrl = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;
            if (webhookUrl) {
                await fetch(webhookUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ leadId, ...formData }),
                });
            }

            onSubmitted(leadId);
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
        >
            <Card className="border shadow-lg bg-card/50 backdrop-blur-sm">
                <CardContent className="pt-6 px-8 pb-8">
                    <div className="mb-6">
                        <h2 className="text-xl font-medium mb-1">Start Your Consultation</h2>
                        <p className="text-sm text-muted-foreground">Enter your details to receive an instant call.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    required
                                    placeholder="Jane Doe"
                                    className="pl-9 bg-background/50"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    required
                                    type="email"
                                    placeholder="jane@example.com"
                                    className="pl-9 bg-background/50"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Phone Number</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    required
                                    type="tel"
                                    placeholder="+1 (555) 000-0000"
                                    className="pl-9 bg-background/50"
                                    value={formData.phone}
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>

                        <Button type="submit" className="w-full mt-4" disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Initiate Call"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </motion.div>
    );
}

function FlowStep({ label, active, completed }: { label: string, active: boolean, completed: boolean }) {
    return (
        <div className={`flex flex-col items-center gap-2 px-2 transition-colors duration-300 transform ${active && 'scale-105'}`}>
            <div className={`
        w-8 h-8 rounded-full flex items-center justify-center border-2 text-xs font-bold transition-all
        ${active ? "border-primary bg-primary text-primary-foreground scale-110 shadow-lg" :
                    completed ? "border-primary/50 bg-primary/20 text-primary" :
                        "border-muted-foreground/30 text-muted-foreground/50"}
      `}>
                {completed ? <CheckCircle2 className="w-4 h-4" /> : active ? <div className="w-2 h-2 bg-current rounded-full animate-pulse" /> : <div className="w-2 h-2 bg-current rounded-full" />}
            </div>
            <span className={`text-[10px] uppercase font-bold tracking-wider ${active ? "text-primary" : "text-muted-foreground/50"}`}>
                {label}
            </span>
        </div>
    );
}

function FlowArrow() {
    return (
        <div className="mx-2 text-muted-foreground/30">
            <ChevronRight className="w-4 h-4" />
        </div>
    );
}

function StatusCard({ icon, title, description, subtext, loading }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center p-8 max-w-sm"
        >
            <div className="flex justify-center mb-4">
                <div className="p-4 rounded-full bg-secondary/50">
                    {icon}
                </div>
            </div>
            <h3 className="text-xl font-medium mb-2 text-primary">{title}</h3>
            <p className="text-muted-foreground mb-4">{description}</p>
            {subtext && <p className="text-sm font-medium text-primary/80">{subtext}</p>}
            {loading && (
                <div className="flex justify-center mt-4">
                    <div className="flex gap-1">
                        <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                        <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                        <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                </div>
            )}
        </motion.div>
    );
}

function SummaryCard({ data }: { data: any }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md"
        >
            <Card className="border-2 border-primary/10 shadow-xl overflow-hidden">
                <div className="bg-primary/5 p-1 h-2 w-full" />
                <CardContent className="pt-6 px-6 pb-6">
                    <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="w-5 h-5 text-yellow-600" />
                        <h3 className="text-lg font-semibold text-primary">Call Analysis Report</h3>
                    </div>

                    <div className="p-4 bg-secondary/30 rounded-lg mb-6 text-sm leading-relaxed text-foreground/90">
                        {data.summary || "No summary available."}
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="text-muted-foreground text-xs uppercase font-bold tracking-wider block mb-1">Sentiment</span>
                            <span className="font-medium bg-secondary px-2 py-1 rounded inline-block">{data.sentiment || "N/A"}</span>
                        </div>
                        <div>
                            <span className="text-muted-foreground text-xs uppercase font-bold tracking-wider block mb-1">Interest</span>
                            <span className="font-medium bg-secondary px-2 py-1 rounded inline-block">{data.interestLevel || "N/A"}</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}

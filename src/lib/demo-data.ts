import type { Role } from "./rbac";

export const demoWorkspace = {
  name: "Acme Support",
  user: "Jordan Lee",
  email: "jordan@acme.example",
  role: "OWNER" as Role,
};

export const demoMembers = [
  { name: "Jordan Lee", email: "jordan@acme.example", role: "OWNER" as Role, joined: "Jan 12, 2026", initials: "JL" },
  { name: "Priya Shah", email: "priya@acme.example", role: "ADMIN" as Role, joined: "Jan 18, 2026", initials: "PS" },
  { name: "Marcus Green", email: "marcus@acme.example", role: "MEMBER" as Role, joined: "Feb 04, 2026", initials: "MG" },
  { name: "Elena Rossi", email: "elena@acme.example", role: "MEMBER" as Role, joined: "Feb 16, 2026", initials: "ER" },
];

export const demoMetrics = [
  { label: "Calls today", value: "24", change: "+18%", detail: "vs. yesterday" },
  { label: "Minutes used", value: "186", change: "62%", detail: "of monthly plan" },
  { label: "Active agents", value: "3", change: "2 live", detail: "1 draft" },
  { label: "Contacts", value: "1,248", change: "+42", detail: "this month" },
];

export const demoAgents = [
  { name: "Maya · Customer Care", purpose: "Answers support questions and routes urgent issues", status: "active" as const, calls: "412", voice: "Sage" },
  { name: "Alex · Appointment Desk", purpose: "Books, changes, and confirms appointments", status: "active" as const, calls: "287", voice: "Ember" },
  { name: "Nora · Lead Qualifier", purpose: "Qualifies new inbound leads after hours", status: "draft" as const, calls: "0", voice: "Luna" },
];

export const demoCalls = [
  { caller: "Olivia Martin", number: "+1 (415) 555-0138", agent: "Maya", outcome: "Resolved", duration: "04:32", time: "2 min ago" },
  { caller: "Ethan Wilson", number: "+1 (212) 555-0192", agent: "Alex", outcome: "Appointment booked", duration: "07:14", time: "18 min ago" },
  { caller: "Sophia Chen", number: "+1 (646) 555-0117", agent: "Maya", outcome: "Follow-up needed", duration: "02:48", time: "41 min ago" },
  { caller: "Liam Johnson", number: "+1 (310) 555-0165", agent: "Alex", outcome: "Resolved", duration: "05:09", time: "1 hr ago" },
];

export const demoContacts = [
  { name: "Olivia Martin", company: "Northstar Studio", phone: "+1 (415) 555-0138", status: "Consent given" },
  { name: "Ethan Wilson", company: "Wilson & Co.", phone: "+1 (212) 555-0192", status: "Consent given" },
  { name: "Sophia Chen", company: "Brightside Labs", phone: "+1 (646) 555-0117", status: "Follow-up" },
  { name: "Liam Johnson", company: "Fieldwork Co.", phone: "+1 (310) 555-0165", status: "Consent given" },
];

export const demoKnowledge = [
  { question: "What are your support hours?", answer: "Our team is available Monday through Friday, 9 AM to 6 PM Pacific." },
  { question: "What is your cancellation policy?", answer: "Appointments can be changed or cancelled up to 24 hours before the scheduled time." },
  { question: "How can I reach a person?", answer: "The agent can transfer urgent requests to the on-call support team." },
];

export const demoPhoneNumber = { number: "+1 (415) 555-0100", label: "Main support line", agent: "Maya · Customer Care", status: "Connected" };

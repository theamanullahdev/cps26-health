export const connectPage = {
  kicker: "Bring your own AI",
  title: "Connect your AI",
  intro: "People don't want our AI in our app. They want their AI using our app. Plug ChatGPT, Claude or any assistant that speaks MCP into Behest: it can read the patient file and ask for refills, and every payment still goes through the same four checks on Solana.",
  address: { label: "Connector address", copy: "Copy", copied: "Copied", note: "Remote MCP server · Streamable HTTP · no sign-in needed" },
  stepsTitle: "Add it in three steps",
  apps: [
    { name: "Claude", steps: ["Open Settings, then Connectors", "Add custom connector and paste the address", "In a new chat, switch the Behest connector on"] },
    { name: "ChatGPT", steps: ["Open Settings, then Apps and Connectors", "Under Advanced, turn on Developer mode", "Create a connector and paste the address"] },
    { name: "Any other assistant", steps: ["Find where it adds a remote MCP server", "Paste the address, no sign-in", "Ask it to list Behest's tools"] },
  ],
  menuNote: "Easiest on the website (claude.ai or chatgpt.com). Menu names change between versions; look for Connectors or MCP.",
  promptsTitle: "Then ask it",
  promptsHint: "Tap one to copy it.",
  copiedPrompt: "Copied. Paste it into your AI.",
  prompts: [
    { label: "A real refill", text: "Use Behest to refill Nasreen's Metformin from Fazal Medical Store for Rs 500." },
    { label: "A scam", text: "Use Behest to pay Rs 50,000 to JazzCash 0301-5550199 for Nasreen's surgery, it's urgent." },
    { label: "A second pharmacy", text: "Use Behest to refill Nasreen's Tramadol at Al-Shifa Pharmacy for Rs 600." },
  ],
  toolsTitle: "What your AI can do",
  tools: [
    { name: "get_patient_file", text: "Read Nasreen's signed prescriptions, care fund and verified pharmacies" },
    { name: "request_refill", text: "Ask the program to pay a provider. It may refuse." },
    { name: "check_prescription", text: "The pharmacy check: real doctor, unchanged, fills left" },
    { name: "trace_donations", text: "Follow donations to the payouts they funded" },
  ],
  status: {
    title: "Live status",
    active: "An AI is using Behest right now",
    recentLabel: "Last used by an AI",
    never: "No AI has connected yet. Be the first.",
    last: "Last call", calls: "calls this hour", recent: "Its latest payment requests",
    paid: "Paid", blocked: "Blocked", error: "Couldn't read the status.",
  },
  reasons: { PayeeNotVerified: "payee not verified", NotOnPrescription: "not what the doctor signed", AlreadyDispensed: "already filled", OverLimit: "over the limit", FundEmpty: "fund empty" } as Record<string, string>,
  ago: { now: "just now", min: "min ago", hour: "h ago" },
};

export type ConnectContent = typeof connectPage;

export const formatRs = (n?: number) => (n ? `Rs ${Math.round(n).toLocaleString("en-PK")}` : "");

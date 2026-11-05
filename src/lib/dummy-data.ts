// src/lib/dummy-data.ts

export const placeholderData = [
  // Swapped Elena for a guaranteed permanent Unsplash portrait
  { id: "p1", name: "Elena Rostova", category: "Singers", score: 9850, rating: 5.0, rate: "₱3,000", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80", initials: "ER", color: "from-slate-200/20 via-surface to-slate-100/30", text: "text-brand", border: "border-brand-border" },
  
  // Swapped Marcus for a guaranteed permanent Unsplash portrait
  { id: "p2", name: "Marcus Thorne", category: "Hosts", score: 9240, rating: 4.9, rate: "₱5,000", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80", initials: "MT", color: "from-slate-200/20 via-surface to-slate-100/30", text: "text-brand", border: "border-brand-border" },
  
  { id: "p3", name: "Sophia Lin", category: "Models", score: 8750, rating: 4.9, rate: "₱4,500", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80", initials: "SL", color: "from-slate-200/20 via-surface to-slate-100/30", text: "text-brand", border: "border-brand-border" },
  { id: "p4", name: "David Chen", category: "Event Coordination", score: 8100, rating: 4.8, rate: "₱6,000", image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80", initials: "DC", color: "from-slate-200/20 via-surface to-slate-100/30", text: "text-brand", border: "border-brand-border" },
  { id: "p5", name: "Aria Winters", category: "Influencers", score: 7950, rating: 4.8, rate: "₱3,500", image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=800&q=80", initials: "AW", color: "from-slate-200/20 via-surface to-slate-100/30", text: "text-brand", border: "border-brand-border" },
  { id: "p6", name: "Jaxson Cruz", category: "Dancers", score: 7200, rating: 4.7, rate: "₱4,000", image: "https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=800&q=80", initials: "JC", color: "from-slate-200/20 via-surface to-slate-100/30", text: "text-brand", border: "border-brand-border" },
  { id: "p7", name: "Chloe Vance", category: "Glam Team", score: 6800, rating: 4.9, rate: "₱2,500", image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=800&q=80", initials: "CV", color: "from-slate-200/20 via-surface to-slate-100/30", text: "text-brand", border: "border-brand-border" },
];

export const parallaxTalents = [
  ...placeholderData,
  ...placeholderData
].slice(0, 10);
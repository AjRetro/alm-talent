// src/lib/dummy-data.ts

export const placeholderData = [
  // Swapped Elena for a guaranteed permanent Unsplash portrait
  { id: "p1", name: "Elena Rostova", category: "Singers", score: 9850, rating: 5.0, rate: "₱3,000", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80", initials: "ER", color: "from-rose-100 via-pink-50 to-teal-100", text: "text-rose-400", border: "border-rose-400" },
  
  // Swapped Marcus for a guaranteed permanent Unsplash portrait
  { id: "p2", name: "Marcus Thorne", category: "Hosts", score: 9240, rating: 4.9, rate: "₱5,000", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80", initials: "MT", color: "from-amber-100 via-yellow-50 to-orange-100", text: "text-amber-500", border: "border-amber-500" },
  
  { id: "p3", name: "Sophia Lin", category: "Models", score: 8750, rating: 4.9, rate: "₱4,500", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80", initials: "SL", color: "from-indigo-100 via-blue-50 to-purple-100", text: "text-indigo-500", border: "border-indigo-500" },
  { id: "p4", name: "David Chen", category: "Event Coordination", score: 8100, rating: 4.8, rate: "₱6,000", image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80", initials: "DC", color: "from-emerald-100 via-green-50 to-cyan-100", text: "text-emerald-600", border: "border-emerald-600" },
  { id: "p5", name: "Aria Winters", category: "Influencers", score: 7950, rating: 4.8, rate: "₱3,500", image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=800&q=80", initials: "AW", color: "from-purple-100 via-fuchsia-50 to-pink-100", text: "text-purple-500", border: "border-purple-500" },
  { id: "p6", name: "Jaxson Cruz", category: "Dancers", score: 7200, rating: 4.7, rate: "₱4,000", image: "https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=800&q=80", initials: "JC", color: "from-orange-100 via-red-50 to-rose-100", text: "text-orange-500", border: "border-orange-500" },
  { id: "p7", name: "Chloe Vance", category: "Glam Team", score: 6800, rating: 4.9, rate: "₱2,500", image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=800&q=80", initials: "CV", color: "from-cyan-100 via-blue-50 to-indigo-100", text: "text-cyan-600", border: "border-cyan-600" },
];

export const parallaxTalents = [
  ...placeholderData,
  ...placeholderData
].slice(0, 10);
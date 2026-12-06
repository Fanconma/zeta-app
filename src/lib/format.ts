export function formatCompactNumber(num: number): string {
  if (num < 1000) return String(num);
  if (num < 10_000) {
    const val = (num / 1000).toFixed(1);
    return val.endsWith(".0") ? `${Math.floor(num / 1000)}K` : `${val}K`;
  }
  if (num < 1_000_000) {
    return `${Math.round(num / 1000)}K`;
  }
  const m = (num / 1_000_000).toFixed(1);
  return m.endsWith(".0") ? `${Math.floor(num / 1_000_000)}M` : `${m}M`;
}

export function formatRelativeTime(isoString: string): string {
  const now = Date.now();
  const date = new Date(isoString).getTime();
  const diffSec = Math.max(0, Math.floor((now - date) / 1000));

  if (diffSec < 10) return "now";
  if (diffSec < 60) return `${diffSec}s`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d`;

  const d = new Date(isoString);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function formatFullTimestamp(isoString: string): string {
  const d = new Date(isoString);
  const time = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const date = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `${time} · ${date}`;
}

export function formatJoinedDate(isoString: string): string {
  const d = new Date(isoString);
  return `Joined ${d.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "Z";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const CURATED_IN_GAME_MEDIA = [
  {
    url: "/images/post-skyline.png",
    label: "Harbor Skyline at Dusk",
    alt: "Rainy dusk over the Galrton harbor skyline and elevated G-Line rail",
  },
  {
    url: "/images/post-cyberdeck.png",
    label: "Novus Deck",
    alt: "Custom brushed aluminum mechanical portable computer with glowing teal display",
  },
  {
    url: "/images/post-cafe.png",
    label: "Copper Kettle Café",
    alt: "Matcha brioche pastry and steaming latte on a dark slate counter in a rainy cafe",
  },
  {
    url: "/images/post-voidcola.png",
    label: "VoidCola Midnight Berry",
    alt: "Cold matte obsidian soda can with glowing teal and violet wave stripes",
  },
  {
    url: "/images/post-antenna.png",
    label: "Rooftop Relay",
    alt: "Rooftop satellite dish array and radio tower beacon in twilight fog",
  },
  {
    url: "/images/banner-city.png",
    label: "Monorail Overpass",
    alt: "Panoramic twilight view of elevated transit bridges over misty bay",
  },
];


"use client";

import React, { useState } from "react";
import { Calendar, MapPin, Users, Clock, Ticket, Check } from "lucide-react";

interface CityEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  host: string;
  attendees: number;
  category: string;
  featured?: boolean;
}

const EVENTS: CityEvent[] = [
  {
    id: "raccoon-trial",
    title: "Gerald The Raccoon: Trial of the Century",
    date: "Thursday",
    time: "9:00 AM",
    location: "Galrton Courthouse, Room 404",
    description: "Gerald the raccoon stands trial for causing the #HarborBlackout by chewing through a 1962 copper relay at Dock 14. The raccoon has been assigned a public defender. Trinity Chapel is holding a bake sale to cover legal fees. Nina's cardamom knots will be there. All are welcome, including raccoons.",
    host: "Galrton Courthouse",
    attendees: 2847,
    category: "Legal",
    featured: true,
  },
  {
    id: "submarine-tour",
    title: "Dock 14 Fog Tour: A Submarine Experience",
    date: "Friday",
    time: "6:00 PM",
    location: "Dock 14, Harbor District",
    description: "The Harbor Authority invites you to experience the natural fog at Dock 14. Visibility is 50 feet. If you see a submarine-shaped object in the fog, you did not. The fog is natural. The submarine is strategic. Please enjoy the fog.",
    host: "Galrton Harbor Authority",
    attendees: 1934,
    category: "Tourism",
    featured: true,
  },
  {
    id: "bell-bridge-ribbon",
    title: "Bell Bridge Ribbon Cutting Ceremony",
    date: "Saturday",
    time: "10:00 AM",
    location: "The River (Location TBD)",
    description: "Mayor Bell cuts the ribbon on the Bell Bridge, a $2.4M vision of infrastructure. The bridge does not exist, but the ceremony does. Souvenir T-shirts are $45. The Mayor's nephew will be there. He is the treasurer. He is also real.",
    host: "Mayor Douglas Bell",
    attendees: 3421,
    category: "Politics",
    featured: true,
  },
  {
    id: "food-bank",
    title: "Trinity Chapel Food Bank Volunteer Day",
    date: "Saturday",
    time: "8:00 AM",
    location: "Trinity Chapel, Eastside",
    description: "Trinity Chapel's food bank serves 400 families a week. Volunteers needed. We have soup, bread, and Nina's leftover cardamom knots. The soup is not from Cluck & Go. It is actual soup. God bless, and please tip your bakers.",
    host: "Sister Mary",
    attendees: 156,
    category: "Community",
  },
  {
    id: "meatball-festival",
    title: "Marco's Midnight Meatballs: Gerald Appreciation Day",
    date: "Sunday",
    time: "12:00 PM",
    location: "Harbor District Food Truck Row",
    description: "Marco's Midnight Meatballs celebrates Gerald the raccoon with the 'Gerald Special' — a meatball sub for $10. Gerald gets a free one every Friday. He pays in stolen fries. We accept. The raccoon is a mascot. The meatballs are legendary.",
    host: "Marco Rossi",
    attendees: 892,
    category: "Food",
  },
  {
    id: "fire-safety",
    title: "Station 7 Fire Safety Workshop",
    date: "Monday",
    time: "7:00 PM",
    location: "Station 7, Midtown",
    description: "Galrton Fire Dept. teaches you how not to microwave food on the G-Line third rail, how not to store gasoline in your apartment, and how not to let your raccoon near Dock 14. Gerald the raccoon will be there. He has a tiny helmet.",
    host: "Galrton Fire Dept.",
    attendees: 423,
    category: "Safety",
  },
  {
    id: "econ-lecture",
    title: "Prof. Kim's Final Lecture: Galrton's Economy",
    date: "Tuesday",
    time: "2:00 PM",
    location: "Galrton University, Hall B",
    description: "Prof. Grace Kim explains how a city with a $2.4M imaginary bridge, an $18M submarine, and a $12M grocery study still cannot fix a pothole. Attendance is mandatory. Bring snacks. The bridge is a vision. The lecture is real.",
    host: "Prof. Grace Kim",
    attendees: 1204,
    category: "Education",
  },
  {
    id: "taxi-union",
    title: "Galrton Taxi Drivers Union Meeting",
    date: "Wednesday",
    time: "8:00 PM",
    location: "Central Plaza, Cab #417",
    description: "Tony Marino hosts the Galrton Taxi Drivers Union meeting. Topics include GalrtonGo's $3.50 fares, the $18 cab fare (includes a cousin story), and why the submarine is not a taxi. Cash only. No $GALR accepted.",
    host: "Tony Marino",
    attendees: 67,
    category: "Transit",
  },
  {
    id: "er-open-house",
    title: "St. Jude's ER Open House: Midnight Berry Wing",
    date: "Thursday",
    time: "11:00 AM",
    location: "St. Jude's Hospital, Eastside",
    description: "St. Jude's Hospital opens its new 'Midnight Berry Wing' — a regular wing with a sign. The sign cost $400. The Mayor approved the budget. Dr. Rosa Melendez will be there. She has seen things. Bring the can. We want to know what is in it too.",
    host: "Dr. Rosa Melendez",
    attendees: 534,
    category: "Health",
  },
  {
    id: "repo-auction",
    title: "Ron Delaney's Repo Auction: Brad's Kayak & More",
    date: "Friday",
    time: "3:00 PM",
    location: "Eastside Repo Lot",
    description: "Ron Delaney auctions repossessed items including Brad's inflatable kayak (he tried to pay in $GALR), Larry's couch (he tried to pay in $GALR), and one (1) submarine (he cannot repo it, but he will try). I always knock first. Legally required.",
    host: "Ron Delaney",
    attendees: 289,
    category: "Auction",
  },
  {
    id: "harbor-fog",
    title: "Harbor Fog Appreciation Society Meeting",
    date: "Saturday",
    time: "5:00 PM",
    location: "Dock 15 (Also Closed)",
    description: "The Harbor Fog Appreciation Society meets to appreciate the natural fog. The fog is natural. The society is also natural. Dock 15 is closed for different natural reasons. Please use Dock 14, which is also closed. The fog is natural.",
    host: "Galrton Harbor Authority",
    attendees: 178,
    category: "Community",
  },
  {
    id: "pothole-vigil",
    title: "Candlelight Vigil for Dunmore Ave Crater Victims",
    date: "Sunday",
    time: "7:00 PM",
    location: "Dunmore Ave, Eastside",
    description: "Trinity Chapel holds a candlelight vigil for the Dunmore Ave crater's victims (the cars). Mayor Bell has been invited. He sent a $45 T-shirt instead. The crater has swallowed 5 sedans and 1 FedEx truck. The ladder is also gone.",
    host: "Sister Mary",
    attendees: 456,
    category: "Community",
  },
];

export function EventsView() {
  const [rsvped, setRsvped] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<string>("All");

  const categories = ["All", ...Array.from(new Set(EVENTS.map((e) => e.category)))];
  const filtered = filter === "All" ? EVENTS : EVENTS.filter((e) => e.category === filter);
  const featured = EVENTS.filter((e) => e.featured);

  const toggleRsvp = (id: string) => {
    setRsvped((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="pb-16">
      {/* Header */}
      <div
        className="sticky top-0 z-20 px-4 h-[53px] flex items-center border-b border-[var(--z-border)] backdrop-blur-md"
        style={{ backgroundColor: "var(--z-bg-translucent)" }}
      >
        <h1 className="text-[19px] font-bold tracking-tight">Galrton Events</h1>
        <span className="ml-2 px-2 py-0.5 rounded-full bg-[var(--z-accent-soft)] text-[var(--z-accent)] text-[11px] font-bold">
          {EVENTS.length} upcoming
        </span>
      </div>

      {/* Featured Events */}
      <div className="px-4 pt-4">
        <h2 className="text-[17px] font-extrabold tracking-tight mb-3">Featured This Week</h2>
        <div className="space-y-3">
          {featured.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              rsvped={rsvped.has(event.id)}
              onToggleRsvp={() => toggleRsvp(event.id)}
              featured
            />
          ))}
        </div>
      </div>

      {/* Category Filter */}
      <div className="px-4 pt-6 pb-3 flex gap-2 overflow-x-auto">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-3.5 py-1.5 rounded-full text-[13px] font-bold whitespace-nowrap cursor-pointer transition ${
              filter === cat
                ? "bg-[var(--z-accent)] text-[var(--z-accent-text)]"
                : "bg-[var(--z-surface)] text-[var(--z-text-muted)] hover:bg-[var(--z-hover-strong)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* All Events */}
      <div className="px-4">
        <h2 className="text-[17px] font-extrabold tracking-tight mb-3">
          {filter === "All" ? "All Events" : `${filter} Events`}
        </h2>
        <div className="space-y-3">
          {filtered.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              rsvped={rsvped.has(event.id)}
              onToggleRsvp={() => toggleRsvp(event.id)}
            />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 pt-8 text-center text-[12px] text-[var(--z-text-muted)]">
        <p>All events are subject to change, cancellation, or submarine interference.</p>
        <p className="mt-1">The fog is natural. The events are also natural.</p>
      </div>
    </div>
  );
}

function EventCard({
  event,
  rsvped,
  onToggleRsvp,
  featured = false,
}: {
  event: CityEvent;
  rsvped: boolean;
  onToggleRsvp: () => void;
  featured?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border overflow-hidden transition ${
        featured
          ? "border-[var(--z-accent)]/30 bg-gradient-to-br from-[var(--z-accent-soft)]/50 to-transparent"
          : "border-[var(--z-border)] bg-[var(--z-surface)]"
      }`}
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-full bg-[var(--z-accent-soft)] text-[var(--z-accent)] text-[11px] font-bold">
                {event.category}
              </span>
              {featured && (
                <span className="px-2 py-0.5 rounded-full bg-[var(--z-like)]/15 text-[var(--z-like)] text-[11px] font-bold">
                  Featured
                </span>
              )}
            </div>
            <h3 className="mt-2 text-[16px] font-bold leading-tight">{event.title}</h3>
          </div>
          <button
            type="button"
            onClick={onToggleRsvp}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-[13px] font-bold transition cursor-pointer flex items-center gap-1.5 ${
              rsvped
                ? "bg-[var(--z-accent)] text-[var(--z-accent-text)]"
                : "border border-[var(--z-border)] text-[var(--z-text)] hover:border-[var(--z-accent)] hover:text-[var(--z-accent)]"
            }`}
          >
            {rsvped ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                Going
              </>
            ) : (
              <>
                <Ticket className="w-3.5 h-3.5" />
                RSVP
              </>
            )}
          </button>
        </div>

        {/* Meta */}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-[var(--z-text-muted)]">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {event.date}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {event.time}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {event.location}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            {event.attendees.toLocaleString()} attending
          </span>
        </div>

        {/* Description */}
        <p className="mt-3 text-[14px] leading-relaxed text-[var(--z-text)]">
          {event.description}
        </p>

        {/* Host */}
        <div className="mt-3 pt-3 border-t border-[var(--z-border)] flex items-center justify-between">
          <span className="text-[12px] text-[var(--z-text-muted)]">
            Hosted by <span className="font-semibold text-[var(--z-text)]">{event.host}</span>
          </span>
          {rsvped && (
            <span className="text-[12px] font-bold text-[var(--z-accent)]">
              You&apos;re on the list!
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

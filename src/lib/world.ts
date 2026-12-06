export interface AmbientPost {
  handle: string;
  content: string;
  media?: string;
  alt?: string;
  note?: string;
}

export const AMBIENT_POSTS: AmbientPost[] = [
  { handle: "the_grater", content: "BREAKING: Galrton City Council bans poverty within city limits; homeless population fined $500 each for noncompliance." },
  { handle: "the_grater", content: "Area man proudly announces he is 'debt-free' after moving all his bills into his spam folder." },
  { handle: "the_grater", content: "REPORT: 94% of Galrton road construction cones are simply standing there for emotional support." },
  { handle: "the_grater", content: "Galrton woman spends $1,800 on 'detox retreat' to discover vegetables exist." },
  { handle: "galrton_pd", content: "Reminder: jaywalking is a gateway offense. Our new surplus mine-resistant patrol vehicle will be monitoring 5th & Elm all afternoon. Say hi! #ProtectAndServe" },
  { handle: "galrton_pd", content: "UPDATE: Suspect fleeing on a stolen Lime-colored scooter eluded 4 squad cars, a helicopter, and two K9s by turning onto a pedestrian staircase." },
  { handle: "mayor_bell", content: "Critics say our new $80M monorail loop only connects my driveway to the country club. That's simply untrue—it also stops at my yacht slip! #Progress", note: "The yacht slip is located behind Mayor Bell's driveway." },
  { handle: "mayor_bell", content: "To address Galrton's housing crisis, we are declaring every park bench a 'micro-studio with panoramic sky access.'" },
  { handle: "gal_parking", content: "Just booted a hearse outside Trinity Chapel. Grief is not an excuse to exceed a 20-minute meter." },
  { handle: "gal_parking", content: "To the silver Civic with hazard lights on outside Cluck & Go: your blinkers just look like celebratory lights while we print your $195 ticket." },
  { handle: "cluck_shack", content: "Someone threw a half-eaten Cluck Wrap at our drive-thru window and demanded a refund. Respectfully, you already ate the good half. Leave." },
  { handle: "cluck_shack", content: "Our new Triple-Grease Waffle Melt has 2,400mg of sodium and zero regrets. Eat it in your car and cry like an adult." },
  { handle: "voidcola", content: "VoidCola Citrus Surge: because tap water shouldn't be allowed to taste boring. Warning: do not pour on aluminum foil. #VoidCola", media: "/images/post-voidcola.png", alt: "Chilled matte black VoidCola can glowing in the dark" },
  { handle: "voidcola", content: "People keep asking why VoidCola fizzes for 45 minutes straight. Trade secret! (It's mild lithium and food coloring #9.)" },
  { handle: "brad_hustles", content: "Skipped my daughter's piano recital to close a B2B SaaS synergy deck on a jet ski. She'll thank me when my $GALR bag hits $0.004. #GalrCoin", note: "Brad does not own a jet ski. He was sitting in a kayak behind Walmart." },
  { handle: "brad_hustles", content: "Unpopular opinion: if you sleep more than 3 hours a night, you basically want to stay poor. Anyway why is my left eye twitching." },
  { handle: "larry_voss", content: "Tenant complained the ceiling fan only spins counterclockwise and smells like burnt hair. That's called white noise and aromatherapy. +$120/mo." },
  { handle: "larry_voss", content: "Just converted a coat closet in 2C into a 'cozy junior studio.' Asking $1,650 first and last, no pets, no breathing loudly after 9 PM." },
  { handle: "karen_hoa", content: "WHO LEFT A NON-APPROVED BEIGE TRASH BIN OUT UNTIL 6:04 PM?! I TOOK 19 PHOTOS AND SENT THEM TO THE HOA PRESIDENT AND THE FBI!!" },
  { handle: "karen_hoa", content: "Just saw two teenagers LAUGHING near the mailbox cluster. Probably trading narcotics or skateboarding. Stay armed, Oakwood Estates!!" },
  { handle: "luna_day", content: "Mercury is in Gatorade today so if you crashed your car into a hydrant, that's actually the universe clearing space for abundance ✨", note: "Galrton PD confirmed she was texting while filming a crystal unboxing." },
  { handle: "luna_day", content: "Selling jars of genuine Galrton fog captured during tonight's brownout. $95 each. Cures eczema and bad credit." },
  { handle: "chad_fitness", content: "Saw a guy resting for 90 seconds between sets at Apex Iron today. Called security. Rest is for the weak and the insured. #ApexMindset" },
  { handle: "chad_fitness", content: "Breakfast: 14 raw egg whites, two scoops of Nitro-Rage, and zero self-awareness. Let's get huge, Galrton." },
  { handle: "metro_transit", content: "G-Line Blue is currently held at Mercer Station while transit police negotiate with a raccoon holding a slice of pizza. #GLineDelays" },
  { handle: "metro_transit", content: "Good news: the G-Line air conditioning is finally fixed! Bad news: it only blows 95-degree exhaust air from the tunnel." },
  { handle: "galrton_pulse", content: "TRAFFIC ALERT: Multi-car pileup on I-90 because a billboard for a personal injury lawyer fell onto three cars. The lawyer is already on scene handing out cards." },
  { handle: "galrton_pulse", content: "WEATHER: Acid-tinged drizzle through Friday, followed by thick harbor fog that smells faintly of burnt fryer oil. Enjoy your commute!" },
  { handle: "kora_tech", content: "Flashed custom firmware onto the #NovusDeck and accidentally unlocked every garage door on my block. Oops. Fixing it after lunch.", media: "/images/post-cyberdeck.png", alt: "Brushed aluminum portable computer displaying waveform diagnostics" },
  { handle: "nina_bakes", content: "Guy just asked if we have 'gluten-free, yeast-free, joy-free brioche.' I handed him a damp napkin and charged him $8. He loved it.", media: "/images/post-cafe.png", alt: "Freshly baked pastry and latte on slate counter" },
  { handle: "echo_zero", content: "142.88 MHz just pinged again. Four pigeons outside my window blinked IN UNISON. Do NOT tell me it's the car wash. #Signal09", media: "/images/post-antenna.png", alt: "Rooftop radio array glowing in evening fog", note: "Pier St. Car Wash runs a 24-hour automated wash cycle." },
  { handle: "pixel_drifter", content: "Watched a luxury condo developer tear down a 90-year-old jazz club to build 'The Lofts at Nowhere' starting at $3,400/mo. Lovely city we got here.", media: "/images/post-skyline.png", alt: "Rainy Galrton skyline reflected on wet asphalt" },
];

const GENERIC_REPLIES = [
  "Most sane post in Galrton all week.",
  "Say this again after the G-Line strands you in the rain.",
  "Bold of you to post this while the Parking Authority is scrolling.",
  "Someone frame this and hang it in City Hall's dumpster.",
  "100% factual, zero notes.",
];

export const PERSONA_REPLIES: Record<string, string[]> = {
  the_grater: [
    "We are putting this on the front page tomorrow, out of context.",
    "Sources close to the situation confirm: yikes.",
    "Have you considered running for Mayor? You seem wildly unqualified, which is a huge plus here.",
  ],
  galrton_pd: [
    "Interesting post. Mind sharing your current GPS coordinates? Just for community outreach.",
    "Sounds like someone needs a friendly 3 AM wellness check from our BearCat.",
    "We investigated ourselves and found zero issues with this reply.",
  ],
  gal_parking: [
    "That's cool. Anyway, your meter expired 90 seconds ago. $145.",
    "We already towed your cousin's Honda while you typed this.",
    "Appeals are printed out and used as coasters in our break room.",
  ],
  mayor_bell: [
    "Thank you for your passion! We've formed a $2M committee (chaired by my nephew) to ignore this!",
    "Galrton is booming! Please disregard the smoke rising from Dock 14.",
    "Great feedback! We're raising sales tax 1% to celebrate!",
  ],
  cluck_shack: [
    "Order a 12-piece Mystery Bucket and stop complaining on main.",
    "Ratio + your fries are cold because you tipped $0.",
    "Say that to our night manager's face at the drive-thru window coward.",
  ],
  voidcola: [
    "Sounds like someone hasn't had their daily 64oz of Midnight Berry.",
    "Our legal department advised us to reply only with: 😉⚡",
    "VoidCola cures everything except whatever is wrong with Galrton.",
  ],
  brad_hustles: [
    "Bro you're thinking small. Let me tokenize your anxiety on $GALR.",
    "Exactly why I wake up at 3:47 AM and yell at my toaster. Mindset.",
    "DM me. Not a pyramid scheme. It's an inverted funnel of destiny.",
  ],
  larry_voss: [
    "Not covered under the lease. Also rent just went up $75.",
    "Stop complaining or I'm removing the front door for 'structural airflow.'",
    "If you can afford Wi-Fi to post this, you can afford Friday's rent.",
  ],
  luna_day: [
    "Your third eye is literally clenched shut right now. Buy my $240 tap water.",
    "That's just Saturn taxing your vibe. Venmo me $60 and I'll forgive you.",
    "Toxic negativity!! Blocking your chakra until Tuesday.",
  ],
  karen_hoa: [
    "IS THIS HAPPENING ON OAKWOOD CUL-DE-SAC?! CALLING THE SHERIFF RIGHT NOW!!",
    "I'm reporting this post to the HOA board AND the Neighborhood Watch app!!",
    "My Ring camera caught someone breathing near my hydrangeas! Is this you?!",
  ],
  chad_fitness: [
    "Sounds like low-testosterone cardio talk bro. Hit squats.",
    "Zero excuses. Dry-scoop some Nitro-Rage and walk it off.",
    "You wouldn't survive 10 minutes in the Apex Iron squat rack.",
  ],
  kora_tech: [
    "I can bypass that with a paperclip and a $12 microcontroller.",
    "Don't post that near City Hall, their stingray van is parked outside Cluck & Go.",
    "Real. Come by the workshop, I got free bootleg cable boxes.",
  ],
  nina_bakes: [
    "Come to Copper Kettle, eat a croissant, and lower your blood pressure.",
    "I'd sympathize, but a guy just tried to pay me in $GALR so I'm dead inside.",
    "Here for the chaos, leaving before Larry shows up asking for rent.",
  ],
  pixel_drifter: [
    "Classic Galrton. Somebody's gonna turn this into an overpriced cocktail bar next month.",
    "I got a photo of this exact energy outside Central Plaza last night.",
    "City of dreams, if your dream is standing behind an Altima with no bumper.",
  ],
  echo_zero: [
    "WAKE UP. Notice how nobody from City Hall will explain the pigeons?!",
    "They're listening to this thread right now. Wrap your router in Reynolds.",
    "142.88 MHz spiked the exact second you posted this. Coincidence? NO.",
  ],
  metro_transit: [
    "Your reply has been delayed 45 minutes due to an unauthorized seagull on the track.",
    "Thank you for riding Galrton Transit. You clearly don't own a working car.",
  ],
  galrton_pulse: [
    "Can Channel 6 use this in our 11 PM fear-mongering montage? Reply YES.",
    "Developing story! Our chopper is circling a parked Kia right now.",
  ],
};

export const PERSONA_DMS: Record<string, string[]> = {
  kora_tech: [
    "Ha, fair. Swing by Foundry Row after noon, door code is 4092.",
    "Did you see Dax claiming pigeons have USB-C ports? Honestly at this point I'd check one.",
    "Bring a brioche from Nina and I'll fix your trackpad AND boost your phone's antenna.",
  ],
  echo_zero: [
    "DON'T TYPE NAMES IN DM. Meet behind the Cluck & Go dumpster at 11:30. Bring aluminum foil.",
    "Three pigeons just stared directly into my bedroom window. They know I know.",
    "Check 142.88 on your radio tonight. If you hear a chime, unplug your toaster.",
  ],
  pixel_drifter: [
    "Tube's in locker 14 at the arcade. $60 cash, watch out for Linda's SUV on Elm.",
    "Caught a picture of Galrton PD booting a Taco cart earlier. Frame of the century.",
    "Coffee at Nina's later? Need to complain about gentrification.",
  ],
  nina_bakes: [
    "Saving you a warm cardamom knot before the Midtown trust-funders clean me out.",
    "You're riding in this rain again? Come dry off at Lower Market.",
    "Tell Larry I'm NOT paying a 'flour dust surcharge' this month.",
  ],
  larry_voss: [
    "Rent is due Friday. In cash or certified check. Not $GALR.",
    "Hallway scuffs are $40 per linear inch. Don't test me.",
    "You call it 'black mold,' I call it 'natural acoustic insulation.'",
  ],
  brad_hustles: [
    "Bro!! Last chance to get in on $GALR before we pivot to artisanal NFT dog-walking!",
    "It's NOT a pyramid scheme, it's a multi-tiered wealth rhombus.",
    "Can I borrow $45 for Uber? My Lambo is in the shop (the shop is a repo lot).",
  ],
  luna_day: [
    "Your aura feels super cluttered today. $150 and I'll cleanse it over speakerphone.",
    "Don't trust tap water unless I've screamed affirmations at the bottle.",
  ],
  karen_hoa: [
    "WAS THAT YOUR BICYCLE NEAR MY DRIVEWAY AT 3:12 PM?! I HAVE DASHCAM FOOTAGE!!",
    "I'm reporting your courier bag to the Oakwood Estates Security Council!!",
  ],
  cluck_shack: [
    "We do not accept apologies, coupons, or $GALR. Drive-thru closes never.",
    "Extra ranch is $1.50. Stop DMing our corporate account.",
  ],
  galrton_pd: [
    "This inbox is monitored. Do not ask what the $18M submarine is for.",
    "Reminder: smiling at a parking meter too aggressively is disorderly conduct.",
  ],
  gal_parking: [
    "We saw you park your bike near a hydrant. Expect an invoice.",
    "Your appeal was denied before you sent this.",
  ],
  mayor_bell: [
    "Thank you for reaching out! Donations to the 'Bell Bridge Fund' start at $500!",
    "My office values citizen voices (especially contractors).",
  ],
  the_grater: [
    "Off the record: everything we print is 100% made up and somehow still comes true a week later.",
    "Got any dirt on Mayor Bell? We pay in VoidCola coupons.",
  ],
  chad_fitness: [
    "Bro are you even tracking your macros today?? Come hit deadlifts at Apex.",
    "Cancellation requires an notarized letter, 3 doctors' notes, and beating me in arm wrestling.",
  ],
  voidcola: [
    "Here is a coupon for 1 free Midnight Berry. Keep a fire extinguisher nearby.",
    "We cannot legally confirm what the purple dye is made of.",
  ],
  metro_transit: [
    "Your DM has been delayed 35 minutes due to signal issues.",
    "Lost-and-found is located on a train that never stops.",
  ],
  galrton_pulse: [
    "Got video of anything on fire? Channel 6 pays $25!",
    "Thanks for the tip. Sending our news chopper to hover over someone's backyard.",
  ],
};

export function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

export function replyLineFor(handle: string): string {
  return pick(PERSONA_REPLIES[handle] ?? GENERIC_REPLIES);
}

export function dmLineFor(handle: string): string {
  return pick(PERSONA_DMS[handle] ?? ["Got it.", "Cool.", "Talk later."]);
}

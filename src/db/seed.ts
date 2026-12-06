import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "./index";
import {
  users,
  posts,
  likes,
  reposts,
  bookmarks,
  follows,
  notifications,
  messages,
  trends,
  pollVotes,
} from "./schema";
import { count, eq } from "drizzle-orm";

let seedPromise: Promise<void> | null = null;

const ago = (mins: number) => new Date(Date.now() - mins * 60 * 1000);
const DAY = 60 * 24;

type U = [
  handle: string,
  name: string,
  bio: string,
  location: string,
  website: string,
  avatar: string | null,
  accent: string,
  banner: string | null,
  verified: "none" | "teal" | "gold",
  joinedDaysAgo: number,
];

const USERS: U[] = [
  ["player_one", "Sam Rivera", "Bike courier & reluctant night-shift coder. Eastside, Galrton. Dodging taxis for $9/hr so Brad can get cold brew in 11 minutes.", "Eastside, Galrton", "samrivera.net", "/images/avatar-player.png", "#00D1B2", "/images/banner-city.png", "none", 420],
  ["the_grater", "The Galrton Grater", "America's Finest Tabloid. Shredding dignity since 1998. If it sounds fake, city hall probably already approved the budget for it.", "Galrton, United States", "thegrater.news", null, "#E11D48", null, "gold", 860],
  ["galrton_pulse", "Galrton Pulse", "Channel 6 News. Fear, traffic, weather, and a live helicopter following a guy on a stolen lawnmower. Tips open.", "Galrton, United States", "galrtonpulse.com", null, "#F59E0B", "/images/post-skyline.png", "gold", 1240],
  ["mayor_bell", "Mayor Douglas Bell", "Mayor of Galrton. Tough on potholes (by giving them landmark status), tough on critics, generous to contractors named Bell.", "City Hall, Galrton", "galrton.gov", null, "#2563EB", "/images/banner-city.png", "gold", 1100],
  ["galrton_pd", "Galrton PD", "Protecting & Serving Galrton with $18M in surplus armored hardware. Please do not look directly at the patrol helicopters.", "Precinct 1, Galrton", "galrtonpd.gov", null, "#1D4ED8", null, "gold", 1320],
  ["gal_parking", "Galrton Parking Authority", "We do not sleep. We do not negotiate. If your hazard lights are on, that just helps us spot you faster.", "Galrton, United States", "galrton.gov/payup", null, "#475569", null, "gold", 930],
  ["metro_transit", "Galrton Transit", "Official G-Line updates. Why buy a car when you can stand in fluorescent soup next to a guy eating hot clams out of a Ziploc?", "Galrton, United States", "ridegalrton.gov", null, "#10B981", "/images/banner-city.png", "gold", 1500],
  ["voidcola", "VoidCola", "48 grams of mystery syrup and trace electrolytes. Now legal in all 50 states except two counties in Oregon. #VoidCola", "Galrton, United States", "voidcola.com", null, "#8B5CF6", "/images/post-voidcola.png", "gold", 980],
  ["cluck_shack", "Cluck & Go", "Galrton's #1 24-hour fried chicken drive-thru. Yes, the ice cream machine is broken. No, we are not sorry. Pull up.", "Every Strip Mall, Galrton", "cluckandgo.com", null, "#EA580C", null, "gold", 1040],
  ["brad_hustles", "Brad Kessler", "Serial founder. 6x bankrupt, 0x defeated. Up at 3:47 AM screaming at spreadsheets. Ask me about $GALR before the SEC does.", "Midtown, Galrton", "bradkessler.biz", null, "#EAB308", null, "teal", 150],
  ["larry_voss", "Larry Voss", "Real estate mogul (14 damp studio apartments). Painted over a dead cockroach AND a wall socket—that is a luxury renovation. Rent is due Friday.", "Eastside, Galrton", "", null, "#78716C", null, "none", 365],
  ["luna_day", "Luna Day", "Holistic vibration coach & raw-water influencer. Big Pharma hates me because I charge $240 for tap water I whispered nice things to.", "Riverbend, Galrton", "lunaday.life", null, "#A855F7", null, "teal", 200],
  ["karen_hoa", "Linda Mercer", "Eastside Neighborhood Watch Captain & HOA Treasurer. I have 14 Ring cameras pointed at the sidewalk. Put your trash cans away at 6:01 PM or else.", "Oakwood Estates, Galrton", "", null, "#DB2777", null, "none", 490],
  ["chad_fitness", "Apex Iron Gym", "No days off. No excuses. No wiping down the bench. If your pre-workout doesn't make your scalp itch, you're basically a civilian.", "Midtown, Galrton", "apexirongalrton.com", null, "#DC2626", null, "teal", 310],
  ["kora_tech", "Kora Chen", "Hardware tinkerer in Foundry Row. Flashing illegal radio firmware and building #NovusDeck rigs so the city can't track my microwave.", "Foundry Row, Galrton", "koracircuits.net", "/images/avatar-kora.png", "#0EA5E9", "/images/post-cyberdeck.png", "teal", 690],
  ["pixel_drifter", "Milo Takahashi", "Street photographer. Watching Galrton turn every beloved dive bar into a $22 artisanal toast boutique.", "Harbor District, Galrton", "miloshots.net", "/images/avatar-milo.png", "#EC4899", "/images/post-skyline.png", "teal", 540],
  ["nina_bakes", "Nina Okafor", "Night baker at Copper Kettle Café. Surviving Eastside trust-fund hipsters one cardamom knot at a time. Tip your bakers.", "Lower Market, Galrton", "copperkettle.cafe", "/images/avatar-nina.png", "#F97316", "/images/post-cafe.png", "none", 310],
  ["echo_zero", "Dax Halvorsen", "Independent frequency investigator. Half the pigeons in Northgate have charging ports under their left wings. Wake up, Galrton.", "Northgate, Galrton", "relay09.net", null, "#EF4444", "/images/post-antenna.png", "none", 275],
];

export async function seedDatabase(forceReset = false): Promise<void> {
  if (forceReset) {
    await db.delete(pollVotes);
    await db.delete(notifications);
    await db.delete(messages);
    await db.delete(bookmarks);
    await db.delete(reposts);
    await db.delete(likes);
    await db.delete(follows);
    await db.delete(posts);
    await db.delete(trends);
    await db.delete(users);
  }

  const [{ value: existing }] = await db.select({ value: count() }).from(users);
  if (existing > 0 && !forceReset) return;

  const passwordHash = await bcrypt.hash("galrton2026", 10);

  const inserted = await db
    .insert(users)
    .values(
      USERS.map((u) => ({
        handle: u[0],
        displayName: u[1],
        email: `${u[0]}@zmail.net`,
        passwordHash,
        bio: u[2],
        location: u[3],
        website: u[4],
        avatarUrl: u[5],
        avatarAccent: u[6],
        bannerUrl: u[7],
        verifiedType: u[8],
        isDemoNpc: u[0] !== "player_one",
        createdAt: ago(DAY * u[9]),
      }))
    )
    .returning();

  const id = (h: string) => inserted.find((u) => u.handle === h)!.id;

  type Extra = {
    media?: string;
    alt?: string;
    parent?: number;
    quote?: number;
    note?: string;
    poll?: string[];
    promoted?: boolean;
  };

  const P = async (
    handle: string,
    content: string,
    mins: number,
    views: number,
    x: Extra = {}
  ): Promise<number> => {
    const [row] = await db
      .insert(posts)
      .values({
        authorId: id(handle),
        content,
        mediaUrl: x.media ?? null,
        mediaAlt: x.alt ?? null,
        parentPostId: x.parent ?? null,
        quotePostId: x.quote ?? null,
        contextNote: x.note ?? null,
        pollOptions: x.poll
          ? JSON.stringify(x.poll.map((label, i) => ({ id: `opt${i + 1}`, label })))
          : null,
        pollEndsAt: x.poll ? new Date(Date.now() + 20 * 3600 * 1000) : null,
        isPromoted: x.promoted ?? false,
        baseViews: views,
        createdAt: ago(mins),
      })
      .returning({ id: posts.id });
    return row.id;
  };

  // ---- Top-level Timeline (GTA-style satirical Galrton chaos) ----
  const blackout = await P(
    "galrton_pulse",
    "BREAKING: Half of Eastside & Harbor District just lost power because a raccoon chewed through a 1962 copper relay at Dock 14. Galrton Power says repairs will cost $9M and somehow raise your water bill. #HarborBlackout",
    14, 68400,
    { media: "/images/post-skyline.png", alt: "Galrton harbor skyline flickering under storm clouds" }
  );

  const miloQuote = await P(
    "pixel_drifter",
    "Half the city goes pitch black and somehow a $14 artisanal toast sign on Mercer St. is still running on a diesel generator. Galrton priorities are undefeated.",
    10, 14200,
    { quote: blackout }
  );

  const pdFlashbang = await P(
    "galrton_pd",
    "COMMUNITY OUTREACH SUCCESS! Galrton PD's Tactical Response Unit bravely shut down an unlicensed 8-year-old's lemonade stand on 4th Ave using only two armored BearCats and one concussion grenade. Zero lemons escaped. #ProtectAndServe",
    22, 119500,
    { note: "Galrton PD spent $42,000 in overtime and fuel to seize $6.50 in quarters and a plastic pitcher." }
  );

  const graterCouncil = await P(
    "the_grater",
    "BREAKING: Galrton City Council unanimously passes $12M emergency bill to study why nobody can afford groceries while raising parking fines to $400.",
    29, 83400
  );

  const pothole = await P(
    "mayor_bell",
    "Excited to cut the ribbon on the Dunmore Ave Historic Pothole Landmark today! This 6-foot-deep crater has swallowed four sedans and a FedEx truck, proving Galrton's infrastructure has deep roots. Souvenir T-shirts are $45! #PotholeGate",
    38, 54100,
    { note: "Mayor Bell's brother-in-law owns the print shop making the $45 pothole T-shirts, as well as the towing company stationed 50 feet behind the crater." }
  );

  const karenPost = await P(
    "karen_hoa",
    "ALERT TO OAKWOOD ESTATES!! A suspicious male in a dark hoodie just WALKED DOWN THE PUBLIC SIDEWALK looking at his phone at 2:14 PM!! I called 911 twice and followed him in my SUV until he got on a bus. Stay safe out there!! #NeighborhoodWatch",
    45, 41200,
    { note: "That was @player_one delivering an iced coffee to house #412." }
  );

  const bradGrind = await P(
    "brad_hustles",
    "3:47 AM. Ice bath. Screamed at my reflection for 20 minutes. Sold my grandmother's mobility scooter for $GALR. She's furious, which just proves she has a poverty mindset. Stay hungry, kings. #GalrCoin",
    56, 74300,
    { note: "The scooter was sold for $190 of $GALR, which is currently worth $1.14 and cannot be swapped due to zero liquidity." }
  );

  const deck = await P(
    "kora_tech",
    "Built the #NovusDeck Mk.III out of scrap aircraft aluminum so I can monitor city radio traffic and pirate cable at the same time. Only caught fire once during bootup. Better QC than Galrton Transit.",
    68, 28900,
    { media: "/images/post-cyberdeck.png", alt: "Custom brushed aluminum cyberdeck with glowing waveform readout" }
  );

  const cluckBeef = await P(
    "cluck_shack",
    "To the guy in the Nissan Altima screaming at our drive-thru speaker at 1 AM because we forgot your ranch: you bought 14 deep-fried Mystery Strips for $3.99. Relax, Gordon Ramsay.",
    79, 96200
  );

  const larryHeat = await P(
    "larry_voss",
    "Unit 3A keeps texting me about 'black mold' and 'no hot water since October.' Look at the bright side: cold showers boost testosterone and the mold gives the bathroom an earthy accent wall. Rent goes up $300 next month for the upgrades.",
    92, 63800
  );

  const signal = await P(
    "echo_zero",
    "Caught a repeating 3-tone pulse on 142.88 MHz right before the #HarborBlackout. Looked through binoculars at the Northgate radio tower and TWO pigeons landed on it in synchronized formation. This goes straight to City Hall. #Signal09",
    115, 29400,
    { media: "/images/post-antenna.png", alt: "Rooftop radio dishes and red beacon glowing in fog", note: "142.88 MHz is the wireless chime for Pier St. Car Wash's vacuum bay." }
  );

  const transit = await P(
    "metro_transit",
    "[SERVICE ALERT] G-Line Red is stalled at Central Plaza because someone tried to microwave a whole rotisserie chicken on the third rail. Expect 55-minute delays. Have you considered walking 9 miles in the rain? #GLineDelays",
    128, 49100
  );

  const intro = await P(
    "player_one",
    "Finally got the apartment router duct-taped back together after the storm. Taking Eastside courier gigs all night—just please don't order soup from Cluck & Go across four potholes again.",
    155, 620
  );

  const lunaPost = await P(
    "luna_day",
    "PSA: You don't need therapy or antibiotics, you just have toxic aura debt. My $240 Quartz-Infused Tap Water cleanses your chakras AND aligns your credit score. DM 'BLESSED' to avoid Mercury's wrath. #Wellness",
    182, 34900,
    { note: "Lab testing confirmed the bottle contains unfiltered Galrton municipal tap water and one marble." }
  );

  const ninaPost = await P(
    "nina_bakes",
    "Just watched a Midtown tech bro in a $900 vest ask if our sourdough is 'Keto-adjacent and locally emotional.' Sir, it's flour and yeast, please just pay the $6 and get out of my café.",
    205, 42100,
    { media: "/images/post-cafe.png", alt: "Golden matcha pastry and latte on a dark slate counter" }
  );

  const parking = await P(
    "gal_parking",
    "Just slapped a $285 citation on an ambulance that was 'double parked' outside St. Jude's with its sirens on. The law doesn't take sick days, Chad.",
    235, 88400
  );

  const chadPost = await P(
    "chad_fitness",
    "If you aren't dry-scooping 600mg of caffeine in the courthouse parking lot before jury duty, you don't care about the justice system. PRs over verdicts, bro. #ApexMindset",
    260, 27600
  );

  const poll = await P(
    "the_grater",
    "GALRTON CIVIC POLL: Where should our $12M infrastructure grant go?",
    285, 71500,
    { poll: ["Fix Dunmore Ave potholes", "Buy Galrton PD a submarine", "Give it straight to Mayor Bell's cousin", "Build another $90 candle store"] }
  );

  const colaPromo = await P(
    "voidcola",
    "Our lawyers told us to stop calling VoidCola Midnight Berry 'legally distinct from battery acid.' So now we call it 'Bold Midnight Mystery.' Still strips rust off chrome bumpers! Drink up, Galrton. #VoidCola",
    340, 128000,
    { media: "/images/post-voidcola.png", alt: "Cold matte obsidian soda can with neon wave lines", promoted: true }
  );

  const graterMan = await P(
    "the_grater",
    "Local landlord Larry Voss wins 'Most Resilient Entrepreneur' award after bravely surviving three tenants asking for working smoke detectors.",
    410, 61900
  );

  const miloTip = await P(
    "pixel_drifter",
    "Nearly slid off a fire escape by Old Pier shooting storm clouds tonight. @player_one caught my camera strap before my lens became fish food. Best courier in Galrton, hands down.",
    520, 7400
  );

  await db.update(users).set({ pinnedPostId: intro }).where(eq(users.id, id("player_one")));

  // ---- Dense, Chaotic Multi-Person Comment Sections! ----
  // Thread 1: Galrton PD Lemonade Stand
  const pdR1 = await P("the_grater", "Heroic. Did you guys give the 8-year-old a felony or just confiscate her Barbie Jeep?", 20, 14200, { parent: pdFlashbang });
  await P("galrton_pd", "Both. The Barbie Jeep is now in our civil asset forfeiture auction.", 18, 9800, { parent: pdR1 });
  await P("karen_hoa", "THANK YOU FOR YOUR SERVICE!! Unregulated sugar water is a gateway to skateboarding on driveways!!", 17, 4100, { parent: pdFlashbang });
  await P("cluck_shack", "Hey if she wants a job, we pay $8.25/hr and provide a free apron.", 15, 22400, { parent: pdFlashbang });
  await P("echo_zero", "Notice how they didn't deny the helicopters have thermal cameras aimed at our fridges.", 13, 3200, { parent: pdFlashbang });

  // Thread 2: Mayor Bell's Pothole Landmark
  await P("galrton_pulse", "Update: a city bus just lost its front axle in the landmark during the Mayor's speech.", 34, 19800, { parent: pothole });
  await P("gal_parking", "We already ticketed the bus for obstructing a historic landmark.", 31, 24100, { parent: pothole });
  await P("brad_hustles", "Just minted 10,000 Pothole NFTs. Floor price already 0.04 $GALR. DM for whitelist.", 28, 6300, { parent: pothole });
  await P("larry_voss", "The view of that pothole raises property values on Dunmore by 15%. Good job Mayor.", 25, 8100, { parent: pothole });

  // Thread 3: Karen HOA calling cops on @player_one
  await P("player_one", "Linda, I was literally holding two iced lattes and a paper bag that said 'COFFEE' on it.", 42, 4800, { parent: karenPost });
  await P("karen_hoa", "THAT'S EXACTLY WHAT A BURGLAR WOULD HOLD TO BLEND IN!! Stay off my cul-de-sac!!", 40, 5200, { parent: karenPost });
  await P("nina_bakes", "Wait @player_one did she actually chase you in a white crossover? She came into my café yelling about 'hooded baristas' yesterday.", 37, 3900, { parent: karenPost });
  await P("galrton_pd", "We dispatched 3 squad cars and a K9 unit. Better safe than sorry, Linda!", 35, 11400, { parent: karenPost });

  // Thread 4: Brad's 3:47 AM hustle
  await P("cluck_shack", "Brad you're banned from our Midtown drive-thru for trying to pay for a 6-piece nugget box in $GALR.", 50, 31400, { parent: bradGrind });
  await P("larry_voss", "Pay your actual rent in USD by Friday or I'm changing the locks during your next ice bath.", 48, 19200, { parent: bradGrind });
  await P("luna_day", "Your grandmother's scooter had stagnant energy anyway. You liberated her.", 46, 5100, { parent: bradGrind });
  await P("kora_tech", "Brad the SEC is literally in your replies wait no that's just a bot.", 43, 8700, { parent: bradGrind });

  // Thread 5: Cluck & Go Altima Beef
  await P("chad_fitness", "14 strips is decent post-leg-day macros honestly. Drop the ranch recipe cowards.", 74, 9200, { parent: cluckBeef });
  await P("voidcola", "Pair those 14 Mystery Strips with a Midnight Berry for the ultimate Galrton speedrun.", 70, 18400, { parent: cluckBeef });
  await P("pixel_drifter", "That was me in the Altima and I stand by it. Give me my damn ranch.", 67, 14100, { parent: cluckBeef });

  // Thread 6: Larry Voss Slumlord Mold
  await P("nina_bakes", "I live in 3B and I can literally hear the mold breathing through the drywall, Larry.", 88, 12900, { parent: larryHeat });
  await P("mayor_bell", "Love seeing small business owners innovate in the housing sector! Keep up the great work Larry!", 84, 15100, { parent: larryHeat });
  await P("the_grater", "BREAKING: Galrton landlord lists black mold as 'pet-friendly roommate'.", 81, 27400, { parent: larryHeat });

  // Thread 7: Harbor Blackout
  await P("nina_bakes", "Backup generator kicked on so Copper Kettle still has hot espresso. Only $7 if you don't ask me about 'vibes'.", 12, 6400, { parent: blackout });
  await P("voidcola", "Who needs streetlights when Midnight Berry glows faintly in the dark?", 11, 14900, { parent: blackout });
  await P("larry_voss", "Electricity is a luxury add-on under Paragraph 19 of your lease. Nobody complain to me.", 9, 8900, { parent: blackout });
  await P("echo_zero", "IT WAS NOT A RACCOON. Raccoons don't wear tiny reflective vests.", 7, 5200, { parent: blackout });

  // Thread 8: Dax Signal09 & Kora
  const r1 = await P("kora_tech", "Dax, 142.88 MHz is literally the car wash. I stood outside Pier St. with an oscilloscope and watched the vacuum chime match your 'alien signal'.", 104, 4900, { parent: signal });
  await P("echo_zero", "The car wash is a FRONT, Kora!! Why else would they offer 'Triple Foam Wax' at 3 AM?!", 95, 3200, { parent: r1 });
  await P("the_grater", "Sources confirm the pigeons work for @gal_parking.", 89, 11800, { parent: signal });

  // Thread 9: Transit rotisserie chicken
  await P("pixel_drifter", "I am sitting next to the guy with the chicken. He brought a spare chicken.", 122, 16700, { parent: transit });
  await P("gal_parking", "Do NOT get off the train and try to move your car, your meter expired 4 minutes ago.", 119, 13400, { parent: transit });
  await P("cluck_shack", "Should've got the 14-strip bucket, zero third-rail incidents.", 116, 21200, { parent: transit });

  // Thread 10: Kora Cyberdeck & @player_one
  await P("player_one", "Wait can that thing actually pick up Galrton PD dispatch? My trackpad ribbon is dead anyway, let me stop by tomorrow.", 62, 610, { parent: deck });
  await P("kora_tech", "@player_one Bring two cardamom knots from @nina_bakes and I'll solder a new ribbon AND unlock the secret G-Line map.", 58, 890, { parent: deck });

  // Thread 11: @player_one intro
  await P("pixel_drifter", "Got a print tube going to Midtown tomorrow morning. Pays $60 cash, zero soup involved.", 142, 340, { parent: intro });
  await P("nina_bakes", "Drop by Lower Market after your run, saving you the crispy end piece from the brioche tray.", 136, 290, { parent: intro });
  await P("larry_voss", "Good, don't forget rent is Friday @player_one. Also your bike tires scuffed my hallway baseboards. $40 fee.", 130, 510, { parent: intro });

  // Thread 12: Luna Tap Water
  await P("voidcola", "Girl that's just tap water. At least we add artificial purple.", 175, 29800, { parent: lunaPost });
  await P("brad_hustles", "Can we tokenize the tap water? Call it $AQUA. 50/50 split.", 170, 8400, { parent: lunaPost });

  // Thread 13: Poll banter
  await P("galrton_pd", "We promise to use the submarine responsibly (mostly for lakefront noise complaints).", 278, 33200, { parent: poll });
  await P("mayor_bell", "Option 3 supports hard-working local families (mine).", 270, 26100, { parent: poll });

  // Thread 14: Parking Ambulance
  await P("galrton_pd", "Respect. One time we pitted an ice cream truck for going 28 in a 25.", 228, 39100, { parent: parking });
  await P("mayor_bell", "Great revenue numbers this quarter team!! Keeping Galrton solvent!!", 220, 18400, { parent: parking });

  // ---- Social Graph (player follows 6 accounts so 11 accounts stay discoverable with Follow buttons!) ----
  const F = (a: string, b: string) => ({ followerId: id(a), followingId: id(b) });
  await db.insert(follows).values([
    F("player_one", "kora_tech"),
    F("player_one", "galrton_pulse"),
    F("player_one", "pixel_drifter"),
    F("player_one", "nina_bakes"),
    F("player_one", "the_grater"),
    F("player_one", "metro_transit"),
    // NPCs following player
    F("kora_tech", "player_one"),
    F("pixel_drifter", "player_one"),
    F("nina_bakes", "player_one"),
    F("echo_zero", "player_one"),
    F("larry_voss", "player_one"),
    F("brad_hustles", "player_one"),
    F("karen_hoa", "player_one"),
    // NPC web
    F("kora_tech", "echo_zero"), F("kora_tech", "pixel_drifter"), F("kora_tech", "the_grater"),
    F("pixel_drifter", "kora_tech"), F("pixel_drifter", "nina_bakes"), F("pixel_drifter", "the_grater"),
    F("nina_bakes", "kora_tech"), F("nina_bakes", "pixel_drifter"), F("nina_bakes", "galrton_pulse"),
    F("echo_zero", "kora_tech"), F("echo_zero", "galrton_pulse"), F("luna_day", "brad_hustles"),
    F("brad_hustles", "mayor_bell"), F("mayor_bell", "galrton_pulse"), F("gal_parking", "mayor_bell"),
    F("galrton_pd", "mayor_bell"), F("galrton_pd", "gal_parking"), F("karen_hoa", "galrton_pd"),
    F("the_grater", "mayor_bell"), F("the_grater", "galrton_pd"), F("voidcola", "cluck_shack"),
    F("cluck_shack", "voidcola"), F("chad_fitness", "brad_hustles"), F("larry_voss", "mayor_bell"),
  ]);

  const V = (h: string, optionId: string) => ({ userId: id(h), postId: poll, optionId });
  await db.insert(pollVotes).values([
    V("kora_tech", "opt1"), V("nina_bakes", "opt1"), V("pixel_drifter", "opt4"),
    V("echo_zero", "opt2"), V("galrton_pd", "opt2"), V("karen_hoa", "opt2"),
    V("mayor_bell", "opt3"), V("larry_voss", "opt3"), V("brad_hustles", "opt3"),
    V("cluck_shack", "opt4"), V("voidcola", "opt4"), V("luna_day", "opt4"),
    V("gal_parking", "opt2"), V("chad_fitness", "opt2"),
  ]);

  const L = (h: string, postId: number) => ({ userId: id(h), postId });
  const allNpcs = USERS.map((u) => u[0]).filter((h) => h !== "player_one");
  await db.insert(likes).values([
    ...allNpcs.slice(0, 12).map((h) => L(h, pdFlashbang)),
    ...allNpcs.slice(0, 10).map((h) => L(h, graterCouncil)),
    ...allNpcs.slice(0, 11).map((h) => L(h, cluckBeef)),
    ...allNpcs.slice(2, 11).map((h) => L(h, pothole)),
    ...allNpcs.slice(1, 9).map((h) => L(h, parking)),
    ...allNpcs.slice(0, 8).map((h) => L(h, bradGrind)),
    ...allNpcs.slice(4, 12).map((h) => L(h, larryHeat)),
    ...allNpcs.slice(0, 7).map((h) => L(h, blackout)),
    ...["kora_tech", "pixel_drifter", "nina_bakes", "echo_zero"].map((h) => L(h, intro)),
    ...["player_one", "pixel_drifter", "nina_bakes", "echo_zero", "voidcola", "the_grater"].map((h) => L(h, deck)),
    ...["player_one", "kora_tech", "pixel_drifter", "the_grater", "cluck_shack"].map((h) => L(h, ninaPost)),
    ...["kora_tech", "pixel_drifter", "nina_bakes", "the_grater", "cluck_shack"].map((h) => L(h, karenPost)),
    ...["kora_tech", "pixel_drifter", "the_grater"].map((h) => L(h, signal)),
    ...["pixel_drifter", "nina_bakes", "the_grater", "cluck_shack", "brad_hustles"].map((h) => L(h, transit)),
    ...["brad_hustles", "chad_fitness", "karen_hoa"].map((h) => L(h, lunaPost)),
    ...["brad_hustles", "galrton_pd", "voidcola"].map((h) => L(h, chadPost)),
    L("player_one", miloTip), L("player_one", miloQuote), L("kora_tech", graterMan),
  ]);

  await db.insert(reposts).values([
    L("kora_tech", signal), L("pixel_drifter", ninaPost), L("nina_bakes", transit),
    L("echo_zero", blackout), L("pixel_drifter", deck), L("kora_tech", intro),
    L("the_grater", pothole), L("the_grater", pdFlashbang), L("cluck_shack", bradGrind),
    L("kora_tech", graterCouncil), L("nina_bakes", karenPost), L("galrton_pd", parking),
    L("mayor_bell", larryHeat), L("brad_hustles", chadPost),
  ]);

  await db.insert(bookmarks).values([L("player_one", signal), L("player_one", deck)]);

  const N = (actor: string, type: string, mins: number, postId: number | null, isRead: boolean) => ({
    recipientId: id("player_one"), actorId: id(actor), type, postId, isRead, createdAt: ago(mins),
  });
  await db.insert(notifications).values([
    N("karen_hoa", "follow", 5, null, false),
    N("brad_hustles", "follow", 14, null, false),
    N("larry_voss", "reply", 28, intro, false),
    N("kora_tech", "mention", 58, deck, false),
    N("kora_tech", "repost", 88, intro, false),
    N("pixel_drifter", "reply", 142, intro, true),
    N("nina_bakes", "like", 155, intro, true),
    N("pixel_drifter", "mention", 520, miloTip, true),
  ]);

  const M = (from: string, to: string, content: string, mins: number, isRead: boolean) => ({
    senderId: id(from), recipientId: id(to), content, isRead, createdAt: ago(mins),
  });
  await db.insert(messages).values([
    M("kora_tech", "player_one", "Yo Sam. The storm almost cooked my soldering station.", 110, true),
    M("player_one", "kora_tech", "Eastside lights blinked twice before my power strip died. Your Mk.III looks insane.", 98, true),
    M("kora_tech", "player_one", "Also did you see Linda from Oakwood HOA tweet about you?? She thinks your iced coffee bag was 'tactical burglary gear.' Workshop code is 4092 if you swing by tomorrow.", 20, false),
    M("echo_zero", "player_one", "Sam. If you deliver near Old Pier tonight, count the pigeons on the lamppost. If there are MORE than four, turn around and pedal fast.", 9, false),
    M("pixel_drifter", "player_one", "Got a sealed print tube going to Midtown before 11 tomorrow. $60 cash, zero Cluck & Go soup. Interested?", 135, true),
    M("player_one", "pixel_drifter", "Lock it in. I'll swing by the arcade at 9:30.", 124, true),
    M("larry_voss", "player_one", "Rent is Friday. Also I smelled cinnamon from the hallway—if you're running an unlicensed bakery in 4A that's a $150 spice surcharge.", 48, false),
    M("brad_hustles", "player_one", "Bro!! Quick question: do you hate having money? Because I have a GROUND FLOOR chance to own fractionalized shares of a hot dog cart.", 15, false),
  ]);

  await db.insert(trends).values([
    { tag: "#ProtectAndServe", category: "Galrton · Trending", baseVolume: 28400, description: "Galrton PD deploys two BearCats on an unlicensed 8-year-old's lemonade stand.", sortOrder: 1 },
    { tag: "#HarborBlackout", category: "Galrton · Trending", baseVolume: 19200, description: "Raccoon vs. 1962 copper relay leaves Eastside in the dark.", sortOrder: 2 },
    { tag: "#PotholeGate", category: "Politics · Trending", baseVolume: 16100, description: "Mayor Bell sells $45 T-shirts celebrating the Dunmore Ave crater.", sortOrder: 3 },
    { tag: "#GalrCoin", category: "Business · Trending", baseVolume: 12900, description: "$GALR plunges 94% after Brad sells grandma's mobility scooter.", sortOrder: 4 },
    { tag: "#GLineDelays", category: "Transit · Live", baseVolume: 11400, description: "Rotisserie chicken incident stalls G-Line Red at Central Plaza.", sortOrder: 5 },
    { tag: "#Signal09", category: "Mystery · Trending", baseVolume: 8700, description: "Car wash chime or pigeon surveillance network? Northgate debates.", sortOrder: 6 },
    { tag: "#VoidCola", category: "Food & Drink · Promoted", baseVolume: 7900, description: "Now legally called 'Bold Midnight Mystery' across Galrton.", sortOrder: 7 },
  ]);

  void colaPromo;
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = seedDatabase(false).catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}

export function resetSeedGuard(): void {
  seedPromise = null;
}

const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] &&
  (process.argv[1].endsWith("seed.ts") || process.argv[1].endsWith("seed.js"));

if (isDirectRun) {
  seedDatabase(process.argv.includes("--reset"))
    .then(() => {
      console.log("Zeta database ready.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Failed to seed Zeta database:", err);
      process.exit(1);
    });
}

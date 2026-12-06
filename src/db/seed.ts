import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "./index";
import { ensureSchema } from "./bootstrap";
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
  ["dr_melendez", "Dr. Rosa Melendez", "ER attending at St. Jude's. I have seen things no human should see, mostly involving Cluck & Go and the G-Line. Coffee IV, please.", "St. Jude's Hospital, Galrton", "stjudesgalrton.org", null, "#14B8A6", null, "teal", 640],
  ["galrton_fire", "Galrton Fire Dept.", "Official account. We respond to fires, floods, and one (1) raccoon-related incident per week. Please stop microwaving food on the third rail.", "Station 7, Galrton", "galrtonfire.gov", null, "#DC2626", null, "gold", 1450],
  ["taxi_tony", "Tony Marino", "Yellow cab #417. 22 years driving Galrton. I know every shortcut, every pothole, and exactly which alley the PD hides in. Cash only, no $GALR.", "Central Plaza, Galrton", "", null, "#FACC15", null, "none", 880],
  ["chef_marco", "Marco Rossi", "Marco's Midnight Meatballs food truck. Serving the Harbor District since 2011. My meatballs have never been recalled. Unlike SOME sodas.", "Harbor District, Galrton", "marcosmeatballs.com", null, "#B45309", null, "teal", 520],
  ["prof_kim", "Prof. Grace Kim", "Economics professor, Galrton University. I study why this city spends $18M on submarines and $0 on crosswalks. My students are tired of me too.", "Galrton University", "galrton.edu/kim", null, "#6366F1", null, "teal", 760],
  ["sister_mary", "Sister Mary", "Trinity Chapel. I pray for Galrton daily. Mostly about the parking tickets, the potholes, and Linda's Ring cameras. God is patient. I am not.", "Trinity Chapel, Galrton", "", null, "#F8FAFC", null, "none", 980],
  ["repo_ron", "Ron Delaney", "Licensed repo man & bail bondsman. I will find your car, your couch, and your cousin. Discreet, fast, and I always knock first (legally required).", "Eastside, Galrton", "", null, "#57534E", null, "none", 430],
  ["harbor_watch", "Galrton Harbor Authority", "Official harbor operations. The docks are safe, the fog is natural, and the $18M submarine was never here. Please stop asking about the submarine.", "Dock 14, Galrton", "galrtonharbor.gov", null, "#0284C7", "/images/post-skyline.png", "gold", 1180],
  ["dana_nurse", "Dana Whitfield", "Night-shift nurse at St. Jude's, mother of three, running on cold brew and spite. If you say 'at least you get to sit down' I will find you.", "Eastside, Galrton", "", null, "#22D3EE", null, "none", 720],
  ["maya_grad", "Maya Chen", "Comparative literature PhD student. Barista at Copper Kettle. My thesis is 'Galrton: A City That Argues With Itself.' Chapter 4 is just the comment section.", "Lower Market, Galrton", "maya-writes.net", null, "#C084FC", null, "none", 430],
  ["theo_bike", "Theo Alvarez", "Bike mechanic on 4th. Also a courier, so yes, I am your competition, Sam. My chain has never snapped in a pothole because I fix my own bike. Imagine that.", "Eastside, Galrton", "", null, "#34D399", null, "none", 380],
  ["nan_cats", "Nan Prescott", "Retired 4th-grade teacher, 71 years old. I feed fourteen cats and one raccoon who thinks he's a cat. Linda from the HOA has opinions. Linda can call the sheriff.", "Oakwood Estates, Galrton", "", null, "#FBBF24", null, "none", 560],
  ["gabe_cuts", "Gabe Russo", "Barber on Mercer St. for 31 years. I cut the Mayor's hair, the cops' hair, and Gerald's lawyer's hair. I hear everything and repeat most of it.", "Midtown, Galrton", "", null, "#FB7185", null, "none", 640],
  ["bea_books", "Bea Osei", "Librarian. I drive the bookmobile because the Eastside branch got turned into a parking garage. Twelve kids came to story hour today. Twelve is a crowd, apparently.", "Eastside, Galrton", "", null, "#A3E635", null, "none", 470],
  ["wes_wrench", "Wes Tucker", "Auto mechanic. Ninety percent of my business is Dunmore Ave suspension damage. The other ten percent is Brad's Lambo, which is a 2006 Corolla.", "Dunmore Ave, Galrton", "tuckersgarage.biz", null, "#F97316", null, "none", 390],
  ["kira_organizer", "Kira Nwosu", "Community organizer. #SaveOldPier. I own four clipboards and a megaphone. We meet Thursdays at the pier. Bring a chair and a grievance.", "Harbor District, Galrton", "saveoldpier.org", null, "#2DD4BF", null, "none", 300],
  ["ben_stayhome", "Ben Ortiz", "Stay-at-home dad of three. I know every school pickup line, every coupon in Galrton, and exactly which Cluck & Go has a working ice cream machine (none).", "Riverbend, Galrton", "", null, "#60A5FA", null, "none", 520],
  ["zoe_high", "Zoe Park", "16. Junior at Galrton Prep. I post memes about the G-Line because the G-Line is a meme. My mom thinks Zeta is the school portal.", "Riverbend, Galrton", "", null, "#E879F9", null, "none", 210],
  ["dev_nights", "Devon Pike", "Night stocker at the Harbor warehouse. Poet by daylight, which is technically when I sleep. My first chapbook is called 'Fog, Unpaid.'", "Harbor District, Galrton", "", null, "#818CF8", null, "none", 340],
  ["june_yoga", "June Haddad", "Yoga teacher, $12 classes at the community center. No apps, no subscriptions, no whispering to tap water. Just mats and a fan that only works on high.", "Riverbend, Galrton", "", null, "#F472B6", null, "none", 280],
  ["tasha_braids", "Tasha Brooks", "I braid hair in my kitchen. Six-week waitlist. Cash, card, or two dozen of Nina's cardamom knots. Do not bring Brad. Brad knows what he did.", "Eastside, Galrton", "", null, "#F59E0B", null, "none", 450],
  ["ollie_paws", "Ollie Grant", "Dog walker. Eleven dogs, four neighborhoods, one incredibly suspicious raccoon. I know every dog's name and exactly none of the owners'.", "Lower Market, Galrton", "", null, "#4ADE80", null, "none", 260],
  ["sal_bodega", "Sal Habib", "Bodega on 9th & Mercer. Open 6am to 2am. I sell everything, including advice, but the advice costs extra. The cat is not for sale. The cat is the manager.", "Midtown, Galrton", "", null, "#FCA5A5", null, "none", 610],
];

export async function seedDatabase(forceReset = false): Promise<void> {
  await ensureSchema();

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

  // ---- NEW STORYLINE 1: #SubGate — The Missing Submarine ----
  const subGate = await P(
    "the_grater",
    "EXCLUSIVE: Galrton PD's $18M surplus submarine has been missing for 6 days. PD says it is 'on a training exercise.' Sources say it is parked under Dock 14 with the engine running and a 'DO NOT TOW' sign on it. #SubGate",
    16, 142800,
    { note: "The submarine was purchased with surplus military funds. Its official purpose is 'lakefront noise complaint response.' It has never been used for anything else." }
  );

  const harborDeny = await P(
    "harbor_watch",
    "The Harbor Authority categorically denies any knowledge of a submarine, a second submarine, or the submarine-shaped object visible from the Old Pier ferry. The fog is natural. Please enjoy the fog. #SubGate",
    12, 46800
  );

  const daxSub = await P(
    "echo_zero",
    "I pointed my directional antenna at Dock 14 and picked up a low-frequency hum at 38 Hz. Submarines hum at 38 Hz. Pigeons do NOT hum at 38 Hz. I have checked. #SubGate",
    9, 31200
  );

  const pdSub = await P(
    "galrton_pd",
    "Galrton PD confirms our submarine is NOT missing. It is 'strategically submerged.' The BearCat is also strategically submerged. Everything is fine. Do not approach Dock 14. #SubGate",
    7, 89500
  );

  // ---- NEW STORYLINE 2: #RaccoonTrial — The Blackout Raccoon Goes on Trial ----
  const raccoonTrial = await P(
    "galrton_pulse",
    "BREAKING: The raccoon accused of causing the #HarborBlackout by chewing through a 1962 copper relay at Dock 14 will stand trial Thursday. The raccoon has been assigned a public defender. The raccoon declined to comment. #RaccoonTrial",
    18, 76400
  );

  const larryTestify = await P(
    "larry_voss",
    "I have been subpoenaed to testify at the raccoon trial because I once 'saw the raccoon near the relay.' I will be telling the court exactly what I saw, which is a raccoon. I expect to be paid $500 for my time. #RaccoonTrial",
    15, 22300
  );

  const sisterRaccoon = await P(
    "sister_mary",
    "I have prayed for the raccoon, the judge, and the public defender. Trinity Chapel will be holding a bake sale Thursday to cover the raccoon's legal fees. Nina's cardamom knots will be there. All are welcome, including raccoons. #RaccoonTrial",
    13, 18900
  );

  // ---- NEW STORYLINE 3: #MidnightBerry — VoidCola Recall ----
  const colaRecall = await P(
    "galrton_pulse",
    "HEALTH ALERT: Galrton Health Dept. issues voluntary recall of VoidCola Midnight Berry after 340 residents report 'tasting colors' and one man claims his teeth now hum. VoidCola calls the reports 'enthusiastic.' #MidnightBerry",
    20, 118600,
    { note: "The Health Dept. inspector who filed the recall was later seen drinking a Midnight Berry at Cluck & Go. He said it was 'for research.'" }
  );

  const colaDeny = await P(
    "voidcola",
    "We are aware of the 'tasting colors' reports. Midnight Berry is not recalled, it is 'rebranded as a sensory experience.' Your teeth are not humming, they are 'vibrating in harmony.' #MidnightBerry",
    17, 67200
  );

  const lunaDetox = await P(
    "luna_day",
    "The Midnight Berry recall proves my point: Big Soda is poisoning your aura. My $240 Quartz-Infused Tap Water is the only certified non-humming beverage in Galrton. DM 'DETOX' before Mercury ruins your teeth. #MidnightBerry",
    14, 28400
  );

  const marcoRecall = await P(
    "chef_marco",
    "My meatballs have never been recalled. Not once. Not even when that health inspector tried to shut me down for 'suspiciously good flavor.' Marco's Midnight Meatballs: still safe, still delicious, still humming-free. #MidnightBerry",
    11, 19800
  );

  // ---- NEW STORYLINE 4: #BellBridge — Mayor's Bridge Fund Scandal ----
  const bellBridge = await P(
    "the_grater",
    "INVESTIGATION: Mayor Bell's 'Bell Bridge Fund' has raised $2.4M for a bridge that does not exist, over a river that does not exist, to a neighborhood that does not exist. The fund's treasurer is the Mayor's nephew. Again. #BellBridge",
    24, 98700
  );

  const mayorDeny = await P(
    "mayor_bell",
    "The Bell Bridge is a vision, not a bridge. Galrton is a city of visionaries! My nephew is a visionary treasurer! I will not be taking questions about the river because the river is also a vision! #BellBridge",
    21, 54300
  );

  const profBridge = await P(
    "prof_kim",
    "I ran the numbers on the Bell Bridge Fund for my Econ 201 class. The bridge has a 0% completion rate, a 100% fundraising rate, and a 400% nephew employment rate. This is the most efficient project in Galrton history. #BellBridge",
    19, 38700
  );

  // ---- NEW STORYLINE 5: Fire vs PD Rivalry ----
  const fireBeef = await P(
    "galrton_fire",
    "For the record: Station 7 responded to the lemonade stand incident in 4 minutes. Galrton PD arrived 22 minutes later with two BearCats. We would like to thank the 8-year-old for her service. She makes a great lemonade. #ProtectAndServe",
    26, 81200
  );

  const pdFire = await P(
    "galrton_pd",
    "The Fire Department's response time is irrelevant when the threat is unlicensed sugar water. Our BearCats were 'strategically deployed.' We also note the Fire Dept. has never once seized a Barbie Jeep. #ProtectAndServe",
    23, 68900
  );

  // ---- NEW STORYLINE 6: Taxi Wars ----
  const tonyRant = await P(
    "taxi_tony",
    "GalrtonGo app drivers are stealing my fares by charging $2 for a ride across town. TWO DOLLARS. I charge $18 for the same ride and I throw in a story about my cousin. The story is worth at least $5. #TaxiWars",
    30, 45600
  );

  const drER = await P(
    "dr_melendez",
    "ER update: 14 patients this week from 'tasting colors' after Midnight Berry, 3 from the Dunmore Ave crater, and 1 from a rotisserie chicken incident on the G-Line. St. Jude's is now charging a 'Galrton Surcharge.' Please stop. #MidnightBerry",
    33, 52300
  );

  const harborDev = await P(
    "pixel_drifter",
    "A developer just bought the Old Pier warehouse to build 'Harbor Luxe Lofts' starting at $3,800/mo. The warehouse has been a jazz club, a fish market, and a home for 40 years. Now it will be a place where nobody can afford to live. #SaveOldPier",
    36, 33400
  );

  const profHarbor = await P(
    "prof_kim",
    "The Harbor Luxe Lofts will raise nearby rents 22% and displace 300 residents. The developer's 'affordable housing' plan is a single unit priced at $2,900/mo. I have graded more honest math homework. #SaveOldPier",
    39, 24100
  );

  const repoPost = await P(
    "repo_ron",
    "Reminder: I repo cars, couches, and one (1) inflatable kayak behind Walmart. If you owe $GALR to Brad, I am coming for your kayak. I always knock first. Legally required. #GalrCoin",
    42, 15800
  );

  const sisterPost = await P(
    "sister_mary",
    "Trinity Chapel's food bank needs volunteers Saturday. We have soup, bread, and Nina's leftover cardamom knots. The soup is not from Cluck & Go. It is actual soup. God bless, and please tip your bakers. #GalrtonCares",
    48, 12700
  );

  const firePost = await P(
    "galrton_fire",
    "SAFETY REMINDER: Do not microwave food on the G-Line third rail. Do not store gasoline in your apartment. Do not let your raccoon near Dock 14. We are tired. #SafetyFirst",
    52, 28900
  );

  const tonyPost = await P(
    "taxi_tony",
    "Picked up a guy at Central Plaza who asked me to drive him to 'where the submarine is.' I drove him to Dock 14. He got out, looked at the water, and said 'yep, that's a submarine.' Then he paid cash. Best fare all week. #SubGate",
    55, 31200
  );

  const drPost = await P(
    "dr_melendez",
    "To the man who tried to pay his ER bill in $GALR: sir, this is a hospital, not a casino. Also your $GALR is worth $0.004. The bill is $4,200. I will accept cash, card, or a really good story. #GalrCoin",
    58, 27400
  );

  const marcoPost = await P(
    "chef_marco",
    "New menu item: the 'Submarine Special' — a meatball sub so big it needs its own dock permit. $12. No $GALR accepted. No, Brad, not even for you. #SubGate",
    62, 14300
  );

  const harborPost = await P(
    "harbor_watch",
    "Harbor fog advisory: thick fog through Friday. Visibility is 50 feet. If you see a submarine-shaped object in the fog, you did not. The fog is natural. #HarborFog",
    65, 22100
  );

  const profPost = await P(
    "prof_kim",
    "My students asked me to explain Galrton's economy. I showed them the $12M grocery study, the $18M submarine, and the $2.4M imaginary bridge. They all dropped the class. I cannot blame them. #BellBridge",
    70, 19800
  );

  const drPost2 = await P(
    "dr_melendez",
    "Night shift update: the ER is full, the coffee machine is broken, and someone just brought in a man who tried to fight the Dunmore Ave crater. The crater won. The crater always wins. #PotholeGate",
    75, 24600
  );

  const firePost2 = await P(
    "galrton_fire",
    "Station 7 responded to a 'suspicious hum' at Dock 14 last night. It was a submarine. We are not allowed to discuss the submarine. We are discussing the hum. The hum was loud. #SubGate",
    80, 35600
  );

  const sisterPost2 = await P(
    "sister_mary",
    "I have added the submarine to my prayer list. I do not know what it is for, but I pray it is not for 'lakefront noise complaints.' Trinity Chapel, Sundays at 10. All sinners welcome. Submarines must park in the back. #SubGate",
    85, 17400
  );

  const tonyPost2 = await P(
    "taxi_tony",
    "A raccoon got in my cab at 2 AM and refused to pay. I drove it to the courthouse. It got out and walked in like it owned the place. Honestly, most respectful passenger all week. #RaccoonTrial",
    90, 26800
  );

  const marcoPost2 = await P(
    "chef_marco",
    "The raccoon from Dock 14 tried to steal a meatball from my truck. I respect the hustle. I gave it a meatball. It is now my unofficial mascot. His name is Gerald. #RaccoonTrial",
    95, 21300
  );

  const repoPost2 = await P(
    "repo_ron",
    "I repo'd a man's couch today because he tried to pay his rent in $GALR. The couch was worth more than the $GALR. Larry Voss has been notified. Larry is thrilled. #GalrCoin",
    100, 18200
  );

  const harborPost2 = await P(
    "harbor_watch",
    "Dock 14 is closed for 'fog maintenance.' The fog is natural. The maintenance is also natural. Please use Dock 15, which is also closed, but for different natural reasons. #SubGate",
    105, 19800
  );

  const drPost3 = await P(
    "dr_melendez",
    "PSA: If you are 'tasting colors' after drinking Midnight Berry, come to St. Jude's. We will check your teeth for humming. Bring the can. We want to know what is in it too. #MidnightBerry",
    110, 22900
  );

  const firePost3 = await P(
    "galrton_fire",
    "We have received 40 calls about the submarine. We cannot help. We are the Fire Department. We put out fires. The submarine is not on fire. Yet. #SubGate",
    115, 28400
  );

  const profPost2 = await P(
    "prof_kim",
    "The raccoon trial is a perfect case study in externalities. The raccoon caused $9M in damage. The raccoon's legal fees are being paid by a bake sale. Galrton's economy is a beautiful, terrible machine. #RaccoonTrial",
    120, 16700
  );

  const sisterPost3 = await P(
    "sister_mary",
    "The bake sale raised $3,200 for the raccoon's defense. Nina's cardamom knots sold out in 20 minutes. The raccoon attended via a cardboard cutout. Justice is served. #RaccoonTrial",
    125, 14900
  );

  const tonyPost3 = await P(
    "taxi_tony",
    "GalrtonGo just raised their fares to $3.50. Still cheaper than my $18, but I throw in the cousin story for free now. Market forces are beautiful. #TaxiWars",
    130, 12300
  );

  const marcoPost3 = await P(
    "chef_marco",
    "Gerald the raccoon has been acquitted. He celebrated by stealing a meatball. I have decided to name a menu item after him: the 'Gerald Special.' $10. He gets a free one every Friday. #RaccoonTrial",
    135, 19800
  );

  const repoPost3 = await P(
    "repo_ron",
    "Bail bonds update: I bonded out a guy who tried to pay his bail in $GALR. The judge laughed for 10 minutes. I charged him extra for the comedy. #GalrCoin",
    140, 13600
  );

  const harborPost3 = await P(
    "harbor_watch",
    "The submarine has returned to 'strategic submersion.' The Harbor Authority thanks everyone for their cooperation and reminds you that the fog is natural. #SubGate",
    145, 24100
  );

  const drPost4 = await P(
    "dr_melendez",
    "ER discharge summary: the man who fought the crater has been discharged. The crater remains at large. If you see the crater, do not engage. Call the Fire Department. They have ladders. #PotholeGate",
    150, 21200
  );

  const firePost4 = await P(
    "galrton_fire",
    "The Dunmore Ave crater has swallowed another car. That is 5 sedans and 1 FedEx truck. We have placed a ladder in it. The ladder is also gone. #PotholeGate",
    155, 26700
  );

  const profPost3 = await P(
    "prof_kim",
    "Final lecture of the semester: I will be explaining how a city with a $2.4M imaginary bridge, an $18M submarine, and a $12M grocery study still cannot fix a pothole. Attendance is mandatory. Bring snacks. #BellBridge",
    160, 18400
  );

  const sisterPost4 = await P(
    "sister_mary",
    "Trinity Chapel will be holding a candlelight vigil for the Dunmore Ave crater's victims (the cars). Mayor Bell has been invited. He sent a $45 T-shirt instead. #PotholeGate",
    165, 15800
  );

  const tonyPost4 = await P(
    "taxi_tony",
    "Last fare of the night: a woman who asked me to drive her to 'the bridge that doesn't exist.' I drove her to the river. She got out and said 'this is perfect.' I think she was the Mayor's nephew. #BellBridge",
    170, 19600
  );

  const marcoPost4 = await P(
    "chef_marco",
    "Midnight Meatballs is now open until 4 AM. The Harbor District needs us. Also, Gerald the raccoon is now a regular. He pays in stolen fries. We accept. #RaccoonTrial",
    175, 17200
  );

  const repoPost4 = await P(
    "repo_ron",
    "I have been asked to repo the submarine. I cannot. It is a submarine. I repo cars and couches. The submarine is above my pay grade. Also, it is underwater. #SubGate",
    180, 22400
  );

  const harborPost4 = await P(
    "harbor_watch",
    "Harbor Authority reminder: the submarine is not a tourist attraction. The fog is not a tourist attraction. The raccoon is not a tourist attraction. Gerald, however, is welcome at the docks. #RaccoonTrial",
    185, 18900
  );

  const drPost5 = await P(
    "dr_melendez",
    "St. Jude's now has a 'Midnight Berry Wing.' It is just a regular wing, but we have a sign. The sign cost $400. The Mayor approved the budget. #MidnightBerry",
    190, 20300
  );

  const firePost5 = await P(
    "galrton_fire",
    "Station 7 has officially adopted Gerald the raccoon as our mascot. He has a tiny helmet. He has not been issued a badge. He does not need one. #RaccoonTrial",
    195, 23100
  );

  const profPost4 = await P(
    "prof_kim",
    "A student asked if the Bell Bridge Fund is a pyramid scheme. I said no. It is a bridge scheme. There is a difference. I am not legally allowed to explain the difference. #BellBridge",
    200, 17600
  );

  const sisterPost5 = await P(
    "sister_mary",
    "Trinity Chapel's food bank now serves 400 families a week. The city spent $12M studying hunger and $0 feeding people. We are doing our best. Donations welcome. God bless. #GalrtonCares",
    205, 16400
  );

  const tonyPost5 = await P(
    "taxi_tony",
    "I have been driving Galrton for 22 years. I have seen everything. I have never seen a submarine. I have seen the fog. The fog is natural. #SubGate",
    210, 18700
  );

  const marcoPost5 = await P(
    "chef_marco",
    "New special: the 'Bell Bridge' — a meatball sub that goes nowhere and costs $2.4M. Just kidding. It's $12. The bridge is free. #BellBridge",
    215, 15900
  );

  const repoPost5 = await P(
    "repo_ron",
    "Final repo update: Brad's kayak has been repossessed. He tried to pay me in $GALR. I took the kayak. It was worth more. He is now walking. #GalrCoin",
    220, 20800
  );

  const harborPost5 = await P(
    "harbor_watch",
    "The Harbor Authority wishes everyone a safe weekend. The fog will be natural. The submarine will be strategic. Gerald will be at Dock 14. #SubGate",
    225, 17200
  );

  const subPoll = await P(
    "the_grater",
    "GALRTON POLL: What is the $18M submarine actually for?",
    26, 88400,
    { poll: ["Lakefront noise complaints", "It is a boat", "Mayor Bell's personal yacht", "Nobody knows, not even PD"] }
  );

  const raccoonPoll = await P(
    "galrton_pulse",
    "GALRTON POLL: Should Gerald the raccoon be acquitted?",
    58, 67200,
    { poll: ["Guilty, he chewed the relay", "Not guilty, he was framed", "He should be Mayor", "I am the raccoon"] }
  );

  const colaPoll = await P(
    "voidcola",
    "OFFICIAL POLL: Does Midnight Berry taste like colors?",
    74, 54800,
    { poll: ["Yes, purple", "Yes, but legally distinct", "No, it tastes like battery acid", "I cannot taste anymore"] }
  );

  const bridgePoll = await P(
    "prof_kim",
    "CLASS POLL: Is the Bell Bridge Fund a pyramid scheme?",
    92, 43100,
    { poll: ["Yes", "No, it is a bridge scheme", "I am the Mayor's nephew", "This is a trick question"] }
  );

  const tonyPoll = await P(
    "taxi_tony",
    "DRIVER POLL: Best way to get across Galrton?",
    118, 38900,
    { poll: ["Tony's cab ($18 + cousin story)", "GalrtonGo ($3.50 + silence)", "Walking (free + potholes)", "Submarine (strategic)"] }
  );

  const marcoPoll = await P(
    "chef_marco",
    "FOOD TRUCK POLL: Best late-night food in Galrton?",
    134, 31200,
    { poll: ["Marco's meatballs", "Cluck & Go Mystery Strips", "Nina's cardamom knots", "Gerald's stolen fries"] }
  );

  const drPoll = await P(
    "dr_melendez",
    "ER POLL: What brings the most patients to St. Jude's?",
    152, 27600,
    { poll: ["Midnight Berry", "The Dunmore crater", "The G-Line chicken", "All of the above, daily"] }
  );

  const firePoll = await P(
    "galrton_fire",
    "SAFETY POLL: What should Galrton do about the submarine?",
    168, 24300,
    { poll: ["Nothing, it is strategic", "Return it to the military", "Let Gerald drive it", "Ask PD, they bought it"] }
  );

  const sisterPoll = await P(
    "sister_mary",
    "CHAPEL POLL: What should Trinity Chapel pray for next?",
    186, 19800,
    { poll: ["The potholes", "The submarine", "Linda's Ring cameras", "All of Galrton"] }
  );

  const repoPoll = await P(
    "repo_ron",
    "REPO POLL: What should I repo next?",
    202, 16500,
    { poll: ["Brad's kayak (again)", "The submarine (I cannot)", "Larry's couch", "The Bell Bridge (it is imaginary)"] }
  );

  const harborPoll = await P(
    "harbor_watch",
    "HARBOR POLL: Is the fog natural?",
    218, 14200,
    { poll: ["Yes, completely natural", "No, it is submarine exhaust", "I am the fog", "Please stop asking"] }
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

  // Thread 15: #SubGate — The Missing Submarine
  await P("echo_zero", "38 Hz. I measured it myself. The pigeons were silent. THE PIGEONS WERE SILENT.", 11, 12400, { parent: subGate });
  await P("galrton_fire", "We responded to the hum at Dock 14. It was a submarine. We are not allowed to discuss the submarine.", 10, 19800, { parent: subGate });
  await P("taxi_tony", "I drove a guy to Dock 14 who said 'yep, that's a submarine.' Paid cash. Best fare all week.", 8, 8600, { parent: subGate });
  await P("prof_kim", "The submarine cost $18M. The pothole repair budget is $200K. I rest my case.", 6, 14200, { parent: subGate });
  await P("harbor_watch", "The fog is natural. The submarine is strategic. Please enjoy the fog.", 5, 9800, { parent: subGate });
  await P("sister_mary", "I have added the submarine to my prayer list. Trinity Chapel, Sundays at 10.", 4, 7600, { parent: subGate });

  // Thread 16: #RaccoonTrial — Gerald Goes on Trial
  await P("larry_voss", "I will testify that I saw the raccoon near the relay. I expect to be paid $500 for my time.", 14, 8900, { parent: raccoonTrial });
  await P("chef_marco", "Gerald is a good raccoon. He pays in stolen fries. I have testified on his behalf.", 12, 12400, { parent: raccoonTrial });
  await P("sister_mary", "The bake sale raised $3,200 for Gerald's defense. Nina's cardamom knots sold out in 20 minutes.", 11, 9800, { parent: raccoonTrial });
  await P("galrton_fire", "Station 7 has adopted Gerald as our mascot. He has a tiny helmet.", 9, 15600, { parent: raccoonTrial });
  await P("taxi_tony", "A raccoon got in my cab at 2 AM and refused to pay. Most respectful passenger all week.", 7, 11200, { parent: raccoonTrial });
  await P("prof_kim", "The raccoon caused $9M in damage. His legal fees are being paid by a bake sale. Perfect externalities case study.", 5, 8400, { parent: raccoonTrial });

  // Thread 17: #MidnightBerry — VoidCola Recall
  await P("dr_melendez", "14 patients this week from 'tasting colors.' Bring the can. We want to know what is in it too.", 16, 18900, { parent: colaRecall });
  await P("luna_day", "Big Soda is poisoning your aura. My $240 Quartz-Infused Tap Water is the only certified non-humming beverage.", 15, 9200, { parent: colaRecall });
  await P("chef_marco", "My meatballs have never been recalled. Not once. Marco's: still safe, still delicious.", 13, 7800, { parent: colaRecall });
  await P("galrton_pd", "We have seized 40 cans of Midnight Berry. They are now in our evidence locker. We will be drinking them for research.", 12, 23400, { parent: colaRecall });
  await P("cluck_shack", "We are now serving Midnight Berry with the 14-strip bucket. No refunds. No apologies.", 10, 16700, { parent: colaRecall });

  // Thread 18: #BellBridge — Mayor's Imaginary Bridge
  await P("prof_kim", "The bridge has a 0% completion rate, a 100% fundraising rate, and a 400% nephew employment rate.", 18, 15600, { parent: bellBridge });
  await P("mayor_bell", "The Bell Bridge is a vision, not a bridge. Galrton is a city of visionaries!", 17, 11200, { parent: bellBridge });
  await P("taxi_tony", "A woman asked me to drive her to 'the bridge that doesn't exist.' I drove her to the river. She said 'this is perfect.'", 15, 9800, { parent: bellBridge });
  await P("chef_marco", "New special: the 'Bell Bridge' — a meatball sub that goes nowhere and costs $2.4M. Just kidding. It's $12.", 13, 8600, { parent: bellBridge });
  await P("sister_mary", "I pray for the bridge, the river, and the neighborhood. All three are visions.", 11, 7200, { parent: bellBridge });

  // Thread 19: Fire vs PD Rivalry
  await P("galrton_pd", "The Fire Department's response time is irrelevant when the threat is unlicensed sugar water.", 22, 18900, { parent: fireBeef });
  await P("karen_hoa", "THANK YOU FIRE DEPARTMENT!! At least you don't bring BearCats to lemonade stands!!", 20, 12400, { parent: fireBeef });
  await P("cluck_shack", "We hire 8-year-olds. They make great lemonade. And great Mystery Strips.", 18, 14200, { parent: fireBeef });
  await P("galrton_fire", "We would like to thank the 8-year-old for her service. She makes a great lemonade.", 16, 16800, { parent: fireBeef });

  // Thread 20: Taxi Wars
  await P("prof_kim", "Tony's $18 fare includes a cousin story worth $5. GalrtonGo's $3.50 includes silence. Market forces are beautiful.", 28, 9800, { parent: tonyRant });
  await P("brad_hustles", "I have tokenized taxi rides. $TAXI is up 400%. DM for whitelist.", 26, 7200, { parent: tonyRant });
  await P("metro_transit", "Have you considered the G-Line? It is $2.75 and the chicken guy is free entertainment.", 24, 8600, { parent: tonyRant });
  await P("taxi_tony", "The G-Line is $2.75 and you might die. My cab is $18 and you might hear about my cousin. Choose wisely.", 22, 11400, { parent: tonyRant });

  // Thread 21: Harbor Development Fight
  await P("prof_kim", "The Harbor Luxe Lofts will raise nearby rents 22% and displace 300 residents. The 'affordable' unit is $2,900/mo.", 37, 12400, { parent: harborDev });
  await P("larry_voss", "I support the development. More luxury condos means more tenants who can pay $3,800/mo. I will be their landlord.", 35, 9800, { parent: harborDev });
  await P("sister_mary", "Trinity Chapel will be holding a prayer vigil for the Old Pier. All are welcome.", 33, 7600, { parent: harborDev });
  await P("harbor_watch", "The Harbor Authority supports development that respects the fog. The fog is natural.", 31, 6800, { parent: harborDev });

  // Thread 22: Repo Ron & Brad's Kayak
  await P("brad_hustles", "Ron, that kayak was my Lambo. It was in the shop. The shop was a repo lot. I need it back.", 38, 9200, { parent: repoPost });
  await P("repo_ron", "Brad, you tried to pay me in $GALR. I took the kayak. It was worth more. You are now walking.", 36, 11800, { parent: repoPost });
  await P("larry_voss", "Good work Ron. Brad owes me $1,200 in rent. I will take the kayak as collateral.", 34, 8400, { parent: repoPost });
  await P("dr_melendez", "Brad tried to pay his ER bill in $GALR. The bill is $4,200. I will accept cash, card, or a really good story.", 32, 10200, { parent: repoPost });

  // Thread 23: Dr. Melendez ER Updates
  await P("galrton_fire", "We brought in the man who fought the crater. The crater won. We have placed a ladder in it. The ladder is also gone.", 72, 14800, { parent: drER });
  await P("taxi_tony", "I drove the crater guy to St. Jude's. He said the crater 'started it.' I believed him.", 70, 9200, { parent: drER });
  await P("sister_mary", "I will pray for the crater's victims (the cars). Mayor Bell sent a $45 T-shirt instead.", 68, 8600, { parent: drER });

  // Thread 24: Sister Mary Food Bank
  await P("nina_bakes", "I will donate 50 cardamom knots to the food bank. The soup is not from Cluck & Go. It is actual soup.", 46, 11200, { parent: sisterPost });
  await P("chef_marco", "Marco's will donate 100 meatballs. Gerald the raccoon has also donated 3 stolen fries.", 44, 9800, { parent: sisterPost });
  await P("prof_kim", "The city spent $12M studying hunger and $0 feeding people. Trinity Chapel is doing more with bake sales.", 42, 13400, { parent: sisterPost });

  // Thread 25: Marco & Gerald
  await P("galrton_fire", "Gerald has a tiny helmet. He has not been issued a badge. He does not need one.", 92, 12400, { parent: marcoPost2 });
  await P("harbor_watch", "Gerald is welcome at the docks. The submarine is not. The fog is natural.", 90, 8600, { parent: marcoPost2 });
  await P("sister_mary", "I have blessed Gerald. He is now a sanctified raccoon. The meatball is also blessed.", 88, 7800, { parent: marcoPost2 });

  // Thread 26: Harbor Fog & Submarine
  await P("echo_zero", "The fog is not natural. I measured the humidity. It is submarine exhaust.", 62, 9800, { parent: harborPost });
  await P("galrton_pd", "The submarine is strategically submerged. The fog is strategically natural.", 60, 12400, { parent: harborPost });
  await P("taxi_tony", "I have driven in fog for 22 years. I have never seen a submarine. I have seen the fog. The fog is natural.", 58, 8600, { parent: harborPost });

  // Thread 27: Prof Kim Economics
  await P("mayor_bell", "Professor Kim, the Bell Bridge is a vision! Galrton is a city of visionaries!", 68, 9200, { parent: profPost });
  await P("the_grater", "Sources confirm Prof. Kim's students all dropped the class. She is now teaching the submarine.", 66, 11200, { parent: profPost });
  await P("brad_hustles", "Prof Kim, have you considered tokenizing the bridge? $BRIDGE is up 400%.", 64, 6800, { parent: profPost });

  // Thread 28: Fire Department Safety
  await P("galrton_pd", "We have received 40 calls about the submarine. We cannot help. We are the Fire Department.", 112, 14800, { parent: firePost3 });
  await P("harbor_watch", "The submarine has returned to strategic submersion. The fog is natural.", 110, 9200, { parent: firePost3 });
  await P("echo_zero", "38 Hz. I measured it. The pigeons were silent. THE PIGEONS WERE SILENT.", 108, 8600, { parent: firePost3 });

  // Thread 29: Tony's Raccoon Passenger
  await P("chef_marco", "Gerald ate a meatball off the counter and left a $2 bill. He is the only customer who tips.", 88, 9800, { parent: tonyPost2 });
  await P("sister_mary", "I have prayed for Gerald, the judge, and the public defender. Trinity Chapel bake sale Thursday.", 86, 8400, { parent: tonyPost2 });
  await P("galrton_fire", "Gerald has a tiny helmet. He is now our mascot.", 84, 11200, { parent: tonyPost2 });

  // Thread 30: Repo Ron Bail Bonds
  await P("brad_hustles", "Ron, I can pay you in $GALR. It is up 400%. DM for whitelist.", 138, 6800, { parent: repoPost3 });
  await P("repo_ron", "Brad, the judge laughed for 10 minutes. I charged him extra for the comedy.", 136, 9200, { parent: repoPost3 });
  await P("larry_voss", "Good work Ron. Brad owes me $1,200. I will take the kayak as collateral.", 134, 7600, { parent: repoPost3 });

  // Thread 31: Harbor Authority Submarine Return
  await P("echo_zero", "The hum stopped. The pigeons started blinking again. It is over. For now.", 142, 8600, { parent: harborPost3 });
  await P("galrton_fire", "We responded to the hum. It was a submarine. We are not allowed to discuss the submarine.", 140, 11200, { parent: harborPost3 });
  await P("taxi_tony", "Drove a harbor guy to Dock 14. He was carrying a periscope. Said it was for 'the fog.' Cash only, no $GALR.", 138, 9800, { parent: harborPost3 });

  // Thread 32: Dr. Melendez Crater Victim
  await P("galrton_fire", "The crater has swallowed 5 sedans and 1 FedEx truck. We placed a ladder. The ladder is gone.", 152, 12400, { parent: drPost4 });
  await P("sister_mary", "I will hold a candlelight vigil for the crater's victims (the cars).", 150, 9200, { parent: drPost4 });
  await P("prof_kim", "The crater is a perfect case study in infrastructure neglect. The ladder is a perfect case study in futility.", 148, 8600, { parent: drPost4 });

  // Thread 33: Fire Department Crater
  await P("dr_melendez", "The man who fought the crater has been discharged. The crater remains at large.", 152, 11200, { parent: firePost4 });
  await P("taxi_tony", "Took a guy to the crater so he could apologize to it. Waited 40 minutes. The crater did not accept. No tip.", 150, 8400, { parent: firePost4 });
  await P("mayor_bell", "The Dunmore Ave crater is a heritage depression, not a pothole. Souvenir T-shirts are $45!", 148, 9800, { parent: firePost4 });

  // Thread 34: Prof Kim Final Lecture
  await P("the_grater", "Sources confirm Prof. Kim's final lecture is mandatory. Bring snacks. The bridge is imaginary.", 158, 9200, { parent: profPost3 });
  await P("mayor_bell", "Professor Kim, the Bell Bridge is a vision! Attendance is mandatory for visionaries!", 156, 8400, { parent: profPost3 });
  await P("brad_hustles", "Prof Kim, have you considered tokenizing the lecture? $LECTURE is up 400%.", 154, 6800, { parent: profPost3 });

  // Thread 35: Sister Mary Candlelight Vigil
  await P("dr_melendez", "I will attend the vigil. The crater's victims (the cars) deserve justice.", 162, 8400, { parent: sisterPost4 });
  await P("galrton_fire", "We will bring ladders. And a tiny helmet for Gerald.", 160, 9800, { parent: sisterPost4 });
  await P("mayor_bell", "I sent a $45 T-shirt. It is a vision of a T-shirt.", 158, 7600, { parent: sisterPost4 });

  // Thread 36: Tony's Bridge Fare
  await P("prof_kim", "The Mayor's nephew has been seen at the river. The river is a vision. The nephew is real.", 168, 8400, { parent: tonyPost4 });
  await P("mayor_bell", "My nephew is a visionary treasurer! He is also real!", 166, 9200, { parent: tonyPost4 });
  await P("chef_marco", "New special: the 'Bell Bridge' — a meatball sub that goes nowhere. $12. The bridge is free.", 164, 7800, { parent: tonyPost4 });

  // Thread 37: Marco's Late Night
  await P("galrton_fire", "Gerald is a regular. He pays in stolen fries. We accept.", 172, 9200, { parent: marcoPost4 });
  await P("harbor_watch", "Gerald is welcome at the docks. The submarine is not.", 170, 7600, { parent: marcoPost4 });
  await P("taxi_tony", "I drive past Marco's at 4 AM. The meatballs are worth the $18 fare.", 168, 8400, { parent: marcoPost4 });

  // Thread 38: Repo Ron Submarine
  await P("galrton_pd", "The submarine is strategically submerged. It cannot be repo'd. It is underwater.", 178, 11200, { parent: repoPost4 });
  await P("harbor_watch", "The submarine is not a tourist attraction. The fog is natural.", 176, 8400, { parent: repoPost4 });
  await P("echo_zero", "38 Hz. I measured it. The pigeons were silent.", 174, 7600, { parent: repoPost4 });

  // Thread 39: Harbor Authority Gerald
  await P("chef_marco", "Gerald is my unofficial mascot. He gets a free meatball every Friday.", 182, 8400, { parent: harborPost4 });
  await P("galrton_fire", "Gerald has a tiny helmet. He is our mascot too.", 180, 9800, { parent: harborPost4 });
  await P("sister_mary", "I have blessed Gerald. He is a sanctified raccoon.", 178, 7600, { parent: harborPost4 });

  // Thread 40: Dr. Melendez Midnight Berry Wing
  await P("voidcola", "Midnight Berry is not recalled, it is 'rebranded as a sensory experience.'", 188, 12400, { parent: drPost5 });
  await P("luna_day", "Big Soda is poisoning your aura. My $240 water is the only certified non-humming beverage.", 186, 9200, { parent: drPost5 });
  await P("galrton_pd", "We have seized 40 cans. They are in our evidence locker. We will drink them for research.", 184, 14800, { parent: drPost5 });

  // Thread 41: Fire Department Gerald
  await P("chef_marco", "Gerald is a good raccoon. He pays in stolen fries.", 192, 8400, { parent: firePost5 });
  await P("harbor_watch", "Gerald is welcome at the docks.", 190, 7600, { parent: firePost5 });
  await P("sister_mary", "I have blessed Gerald. He is now a sanctified raccoon.", 188, 7200, { parent: firePost5 });

  // Thread 42: Prof Kim Pyramid Scheme
  await P("mayor_bell", "The Bell Bridge is a vision, not a pyramid scheme!", 198, 8400, { parent: profPost4 });
  await P("the_grater", "Sources confirm the bridge is imaginary. The fund is real. The nephew is real.", 196, 9800, { parent: profPost4 });
  await P("brad_hustles", "Prof Kim, the bridge needs a whitepaper. I have a whitepaper. It is 4 pages and 3 of them say VISION.", 194, 6800, { parent: profPost4 });

  // Thread 43: Sister Mary Food Bank
  await P("nina_bakes", "I will donate 50 cardamom knots. The soup is not from Cluck & Go.", 202, 9200, { parent: sisterPost5 });
  await P("chef_marco", "Marco's will donate 100 meatballs. Gerald has donated 3 stolen fries.", 200, 8400, { parent: sisterPost5 });
  await P("prof_kim", "The city spent $12M studying hunger and $0 feeding people.", 198, 11200, { parent: sisterPost5 });

  // Thread 44: Tony's Submarine
  await P("echo_zero", "The hum is back. 38 Hz, but faster. My microwave is now speaking in tongues.", 208, 7600, { parent: tonyPost5 });
  await P("galrton_fire", "We responded to the hum. It was a submarine.", 206, 9200, { parent: tonyPost5 });
  await P("harbor_watch", "The fog is natural. The submarine is strategic.", 204, 6800, { parent: tonyPost5 });

  // Thread 45: Marco's Bell Bridge
  await P("prof_kim", "The bridge has a 0% completion rate. The meatball has a 100% completion rate.", 212, 7600, { parent: marcoPost5 });
  await P("mayor_bell", "The Bell Bridge is a vision! The meatball is also a vision!", 210, 8400, { parent: marcoPost5 });
  await P("taxi_tony", "I drive past Marco's. The meatballs are worth the $18 fare.", 208, 7200, { parent: marcoPost5 });

  // Thread 46: Repo Ron Kayak
  await P("brad_hustles", "Ron, that kayak was my Lambo. It was in the shop. The shop was a repo lot.", 218, 8400, { parent: repoPost5 });
  await P("larry_voss", "Good work Ron. Brad owes me $1,200. I will take the kayak.", 216, 7600, { parent: repoPost5 });
  await P("dr_melendez", "Brad tried to pay his ER bill in $GALR. The bill is $4,200.", 214, 9200, { parent: repoPost5 });

  // Thread 47: Harbor Authority Weekend
  await P("echo_zero", "The fog is not natural. I measured the humidity.", 222, 6800, { parent: harborPost5 });
  await P("galrton_fire", "We responded to a report of 'a submarine in the fog.' It was a submarine in the fog. We cannot comment further.", 220, 8400, { parent: harborPost5 });
  await P("taxi_tony", "I have driven in fog for 22 years. The fog is natural.", 218, 7200, { parent: harborPost5 });

  // ---- Ordinary Galrton: the people who actually live here ----
  const danaShift = await P(
    "dana_nurse",
    "Twelve hours in the ER. Saw a man who Super Glued his hand to a meatball sub, a kid who ate a whole Midnight Berry, and Brad. Brad was there for a 'fundraising injury.'",
    6, 18400
  );
  const mayaThesis = await P(
    "maya_grad",
    "My advisor asked how the thesis was going. I said I'm doing fieldwork. I was on the G-Line platform. For 40 minutes. Because the G-Line was late. That's not fieldwork, that's a hostage situation.",
    12, 9600
  );
  const theoRepair = await P(
    "theo_bike",
    "Fixed six wheels this week. Five from the Dunmore crater, one from a guy who tried to ride through the crater on purpose to 'test the city.' City tested him back.",
    19, 7300
  );
  const nanFeed = await P(
    "nan_cats",
    "Fed the cats at 6. Gerald showed up at 6:10, ate a whole can of tuna, and left like he pays rent. He does not pay rent. Linda says I'm 'enabling.' Linda has fourteen Ring cameras, I have fourteen cats. We are not the same.",
    25, 26400
  );
  const gabeChair = await P(
    "gabe_cuts",
    "Barber shop rule: whatever you say in the chair stays in the chair. Except the mayor's haircut. The mayor brings his own scissors and clips coupons while I cut. He has never once paid full price. He tipped me in a $45 T-shirt.",
    33, 12800
  );
  const beaBooks = await P(
    "bea_books",
    "The bookmobile broke down on Mercer again. Council says libraries are 'not a core service.' Twelve kids waited in the rain for story hour anyway. Council says kids are 'not a core service' either. I'm starting to see a pattern.",
    41, 14200
  );
  const wesEstimate = await P(
    "wes_wrench",
    "Customer: 'How much to fix the suspension?' Me: 'Where do you drive?' Customer: 'Dunmore.' Me: 'I'll get the good parts and a priest.'",
    48, 8800
  );
  const kiraClipboard = await P(
    "kira_organizer",
    "Petition update: 4,100 signatures to save the Old Pier. The developer's lawyer called it 'a vision problem.' I called it a hearing. Thursday, 7 PM, pier gate. Bring a chair. Bring your neighbors. Leave the $3,800 loft brochure at home.",
    55, 11200
  );
  const benPickup = await P(
    "ben_stayhome",
    "School pickup math: three kids, one bike trailer, nine minutes, one crossing guard who knows my name, and zero working crosswalk signals. The city calls it 'a walkable neighborhood.' I call it a gladiator arena with backpacks.",
    63, 6900
  );
  const zoeMeme = await P(
    "zoe_high",
    "my mom said the G-Line delay is a 'character building exercise' so I asked her when the last time she took the G-Line was and she said 2009. 2009!!",
    70, 21800
  );
  const devPoem = await P(
    "dev_nights",
    "Wrote a poem on my break: 'the fog is not natural / the fog is a business expense / the fog is on the payroll.' Nine people liked it. Two of them were police accounts. I'm scared.",
    78, 7400
  );
  const juneClass = await P(
    "june_yoga",
    "Six people in my 7 PM class tonight, which is four more than usual. Apparently 'yoga with the windows open' is now competing with 'vibrational water.' $12, mats included, fan works on high. Come stretch, Galrton.",
    86, 6100
  );
  const tashaChair = await P(
    "tasha_braids",
    "Client just told me Brad tried to pay her in $GALR too. Listen. That man owes everyone in this city something. My waitlist is six weeks and Brad is not on it.",
    94, 13600
  );
  const olliePups = await P(
    "ollie_paws",
    "Walked eleven dogs today. Gerald followed us the entire route and now the dogs think he's a senior dog. He is not a senior dog. He is a raccoon with a criminal record.",
    102, 15400
  );
  const salCat = await P(
    "sal_bodega",
    "Closed at 2am. Caught a kid trying to steal a Gatorade. He said he was 'taking it for the community.' The cat stared at him until he put it back. The cat does not negotiate. The cat manages.",
    110, 18200
  );

  // Threads for the ordinary timeline
  await P("dana_nurse", "Update: the meatball man has been discharged. He is holding a coupon for Marco's. The Super Glue is white rum. Ok.", 4, 9200, { parent: danaShift });
  await P("chef_marco", "Dana, that was one of mine. I will not be taking questions about the Super Glue.", 3, 7400, { parent: danaShift });
  await P("dr_melendez", "Dana, you're on tonight too? I'll bring the cold brew. Do not tell administration.", 2, 6100, { parent: danaShift });

  await P("kora_tech", "Maya, the G-Line platform is where I get my best ideas and my worst smells.", 10, 4800, { parent: mayaThesis });
  await P("zoe_high", "my sister's thesis is on the G-Line too and she also calls it fieldwork. you are all the same person", 9, 8600, { parent: mayaThesis });
  await P("nina_bakes", "Maya, your shift starts in 20 minutes. I can see you typing through the window.", 8, 5200, { parent: mayaThesis });

  await P("wes_wrench", "Send them to me. I'll write the estimate in crayon so the city can understand it.", 17, 4300, { parent: theoRepair });
  await P("gal_parking", "Reminder: the crater is a heritage landmark. Riding through it is technically adversarial to heritage.", 16, 11200, { parent: theoRepair });
  await P("player_one", "Theo, I've lost three spokes to that crater and one entire lunch. You're right about the bikes.", 15, 3800, { parent: theoRepair });

  await P("karen_hoa", "Nan, feeding strays is a violation of Oakwood Estates bylaws section 4, subsection 'anything Linda does not like.'", 22, 8900, { parent: nanFeed });
  await P("sister_mary", "Nan, I'll bring bread for the cats on Sunday. Gerald has also been attending service. He sits in the back.", 21, 12400, { parent: nanFeed });
  await P("harbor_watch", "The raccoon is not affiliated with the Harbor Authority. We have fourteen cats and zero raccoons on payroll.", 20, 7600, { parent: nanFeed });

  await P("mayor_bell", "Gabe, I pay in exposure. Exposure is currency for a visionary.", 31, 9800, { parent: gabeChair });
  await P("the_grater", "Sources confirm the Mayor's scissors are from a city-funded 'grooming initiative.'", 30, 10400, { parent: gabeChair });
  await P("taxi_tony", "Gabe, I've been cutting my own hair since 2003. One bowl, one pair of scissors, one man at peace.", 29, 7200, { parent: gabeChair });

  await P("sister_mary", "Bea, Trinity Chapel has a spare room for story hour. Come Sunday. We have chairs and an actual roof.", 39, 9200, { parent: beaBooks });
  await P("prof_kim", "The library budget is down 40% while the fog art commission is up 1,200%. Someone should study this. Oh wait. I am.", 38, 8700, { parent: beaBooks });
  await P("zoe_high", "My friends and I read in the bookmobile parking lot last week. Twelve kids is a crowd. We are a movement.", 37, 6400, { parent: beaBooks });

  await P("brad_hustles", "Wes, my Lambo needs a full suspension. It's a 2006 Corolla but the receipt says Lambo, so.", 46, 7800, { parent: wesEstimate });
  await P("player_one", "Wes fixed my rear wheel in 20 minutes and charged me $14. I would die for this man.", 45, 5200, { parent: wesEstimate });

  await P("harbor_watch", "The Old Pier is not being sold. The Old Pier is being 'reimagined.' The fog agrees.", 53, 8800, { parent: kiraClipboard });
  await P("kira_organizer", "Four hundred people showed up Thursday. Four hundred chairs. Zero fog complaints. We are not going anywhere.", 52, 9600, { parent: kiraClipboard });
  await P("larry_voss", "I offered to buy the pier. They said no. I have never been so insulted, or so relieved.", 51, 7200, { parent: kiraClipboard });

  await P("tasha_braids", "Ben, I'll braid your daughter's hair for free if you bring me one of those coupons you keep talking about.", 61, 6800, { parent: benPickup });
  await P("gal_parking", "Mr. Ortiz, your bike trailer is not a registered vehicle. It is also not a violation. We are watching it though.", 60, 8900, { parent: benPickup });
  await P("nina_bakes", "Ben, three kids and a bike trailer is a full contact sport. Coffee's on me Saturday.", 59, 5400, { parent: benPickup });

  await P("metro_transit", "Zoe, the G-Line is not a meme. It is a service. A late service. A service with signals that are, in a poetic sense, thinking.", 68, 14200, { parent: zoeMeme });
  await P("echo_zero", "Zoe, the G-Line delay is 38 Hz. Everything is 38 Hz. Welcome to the frequency, kid.", 67, 9200, { parent: zoeMeme });
  await P("zoe_high", "ma'am this is a Wendy's", 66, 12400, { parent: zoeMeme });

  await P("echo_zero", "Devon. The police accounts liked your poem because they monitor poetry. Do not rhyme anything about the harbor.", 76, 7900, { parent: devPoem });
  await P("bea_books", "Devon, we have a poetry shelf. It is three books and a folding chair. You'd be a whole new section.", 75, 6100, { parent: devPoem });
  await P("the_grater", "Devon Pike, poet. That is going in the paper. Nobody reads the paper, but it is going in.", 74, 5800, { parent: devPoem });

  await P("luna_day", "June, your $12 class is cute. My $240 session aligns your chakras with the harbor. Different products, different markets, no competition. Namaste.", 84, 9800, { parent: juneClass });
  await P("june_yoga", "Luna, you told a woman her aura was 'on the wrong side of the river.' She cried.", 83, 7600, { parent: juneClass });
  await P("dana_nurse", "June, half my coworkers go to your class after shift. Do not tell them I told you. Do not tell them I go.", 82, 6200, { parent: juneClass });

  await P("brad_hustles", "Tasha, I can pay the waitlist fee in $GALR. It's up 400%.", 92, 6400, { parent: tashaChair });
  await P("tasha_braids", "Brad, the waitlist fee is $20 and it is not a token.", 91, 8800, { parent: tashaChair });
  await P("larry_voss", "Tasha, Brad owes me rent. If he sits in your chair, call me. I will bring the paperwork.", 90, 7100, { parent: tashaChair });

  await P("nan_cats", "Ollie, dear, Gerald follows you because you have eleven dogs and he has no shame. Bring him by at 6. I have tuna.", 100, 8200, { parent: olliePups });
  await P("nina_bakes", "Ollie, three of those dogs have been staring into my café for a week. I gave them a croissant. I have regrets.", 99, 6900, { parent: olliePups });
  await P("galrton_fire", "Ollie, if Gerald joins your pack, we cannot legally consider him a dog. We can consider him Gerald.", 98, 9100, { parent: olliePups });

  await P("brad_hustles", "Sal, is the cat single? Asking for a friend who is me and who needs a mascot for $CATCOIN.", 108, 7400, { parent: salCat });
  await P("sal_bodega", "The cat is married to the store. The store is married to me. Nobody is happy.", 107, 9600, { parent: salCat });
  await P("ben_stayhome", "Sal sold me a birthday cake at 1:50am and a lighter for the candles. A++++ neighborhood institution.", 106, 6100, { parent: salCat });

  // More everyday posts, mixed across the timeline
  await P("dana_nurse", "Hospital cafeteria raised coffee to $4.50. The city raised parking to $400. At this point I'm paying to be employed.", 130, 11400);
  await P("dana_nurse", "A man came in with a pothole injury and asked if we validate parking. Sir. This is an emergency room. Also no.", 260, 16800);
  await P("maya_grad", "Today a customer asked for 'a latte but with no coffee, no milk, and no cup.' I gave him a napkin and he tipped $2.", 155, 8700);
  await P("maya_grad", "Wrote 1,400 words on Galrton's civic imagery. Deleted it. Wrote 'the fog is a metaphor.' Kept it. Thesis is going great.", 320, 9300);
  await P("theo_bike", "PSA: the bike lane on 4th is now a parking lane with extra steps. The steps are a curb.", 175, 7600);
  await P("theo_bike", "Someone left a bike locked to a bike rack that was removed in 2019. It is floating. The lock is holding it to nothing. That is Galrton.", 355, 12800);
  await P("nan_cats", "Gerald brought me a soda can today. Midnight Berry. He is either apologizing or building a case.", 205, 19600);
  await P("nan_cats", "Linda sent me a letter about 'unauthorized feeding.' I sent her a letter about 'unauthorized surveillance.' We are pen pals now.", 400, 15200);
  await P("gabe_cuts", "A cop sat in my chair today and complained about the Fire Department for forty minutes. I charged him for a beard trim and a therapy session.", 225, 11800);
  await P("gabe_cuts", "New shop policy: anyone who says 'the fog is natural' while I am holding clippers pays double. I have made $180 this week.", 380, 13900);
  await P("bea_books", "Story hour had a raccoon today. Not Gerald. A different raccoon. We now have a raccoon section. It is one book, chosen by the raccoon.", 245, 16200);
  await P("bea_books", "Someone returned a library book 11 years late with a note that said 'sorry, I moved to Riverbend.' Riverbend is 2 miles away.", 420, 10400);
  await P("wes_wrench", "City put a 'POTHOLE REPAIR' sign next to the crater. The sign is the repair. Rate my commute.", 285, 21700);
  await P("kira_organizer", "Council meeting tonight: 90 minutes on the New Business agenda, and the Old Pier was item #14. We waited. We will keep waiting. We brought snacks.", 305, 9800);
  await P("kira_organizer", "Reminder: 'Harbor Luxe Lofts' starts at $3,800 for a studio with no windows and a 'fog view.' The fog is free. The view is the fog.", 460, 12600);
  await P("ben_stayhome", "Coupon haul: $12 off groceries, $4 off a haircut, 50% off a pothole alignment. The last one is not a coupon, that's just living here.", 335, 8200);
  await P("zoe_high", "school WiFi blocked my meme page but not the school portal. so I now distribute memes via the portal. this is a hostage situation and I am the negotiator", 275, 23100);
  await P("zoe_high", "update: got detention for 'misusing the portal.' the meme was about the portal. worth it", 430, 18700);
  await P("dev_nights", "Night shift thought: if the fog is natural, why does it have a budget line? Asking for a poet who can't sleep.", 315, 11200);
  await P("dev_nights", "The warehouse hired a 'vibe coordinator.' He walked around with a clipboard for four hours and left. I think he was the fog.", 465, 9400);
  await P("june_yoga", "Today's class theme: 'Letting go of the G-Line.' Six people cried. One of them was me.", 345, 7800);
  await P("tasha_braids", "Client brought her kid today. He asked why the city has a submarine and no pool. I have been thinking about it for six hours.", 360, 17300);
  await P("ollie_paws", "Dog report: seven good boys, three good girls, one raccoon impostor. All eleven got chicken. The impostor got a receipt.", 410, 14100);
  await P("sal_bodega", "A guy came in and asked if I sell 'authentic Galrton souvenirs.' I sold him a pothole pebble for $5. He framed it. I am not joking.", 445, 12900);

  // Cross-talk between civilians and officials
  await P("galrton_pd", "Dana, we responded to a 'meatball sub incident' on Mercer. The suspect said the sandwich 'attacked him first.'", 132, 14600, { parent: danaShift });
  await P("karen_hoa", "Nan Prescott, I saw your cats on my Ring camera. Fourteen is a number. Fourteen is not a hobby.", 150, 9500, { parent: nanFeed });
  await P("mayor_bell", "Gabe, I would like to formally commission a haircut. Payment in T-shirts. Two T-shirts.", 152, 8700, { parent: gabeChair });
  await P("prof_kim", "Kira, your petition has better participation than the last municipal budget hearing. I am citing you in a footnote and a lecture.", 180, 8200, { parent: kiraClipboard });
  await P("harbor_watch", "Kira, the fog is natural and the pier is 'under consideration.' Please direct further questions to the fog.", 190, 7900, { parent: kiraClipboard });
  await P("metro_transit", "Theo, the bike lane is a multimodal corridor. The curb is a feature. The pothole is a landmark. Please ride safely.", 200, 10400, { parent: theoRepair });
  await P("cluck_shack", "Ben, our ice cream machine is broken, but we can offer you a coupon for a coupon.", 210, 11200, { parent: benPickup });
  await P("voidcola", "Sal, is the cat interested in a brand partnership? We are pivoting to 'real ingredients' and would like a real cat.", 230, 9100, { parent: salCat });
  await P("sister_mary", "Tasha, if the boy needs a pool, Trinity Chapel has a baptismal font and a very generous interpretation of 'pool.'", 240, 12100, { parent: tashaChair });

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
    // New NPCs following player
    F("dr_melendez", "player_one"),
    F("galrton_fire", "player_one"),
    F("taxi_tony", "player_one"),
    F("chef_marco", "player_one"),
    F("prof_kim", "player_one"),
    F("sister_mary", "player_one"),
    F("repo_ron", "player_one"),
    F("harbor_watch", "player_one"),
    // NPC web
    F("kora_tech", "echo_zero"), F("kora_tech", "pixel_drifter"), F("kora_tech", "the_grater"),
    F("pixel_drifter", "kora_tech"), F("pixel_drifter", "nina_bakes"), F("pixel_drifter", "the_grater"),
    F("nina_bakes", "kora_tech"), F("nina_bakes", "pixel_drifter"), F("nina_bakes", "galrton_pulse"),
    F("echo_zero", "kora_tech"), F("echo_zero", "galrton_pulse"), F("luna_day", "brad_hustles"),
    F("brad_hustles", "mayor_bell"), F("mayor_bell", "galrton_pulse"), F("gal_parking", "mayor_bell"),
    F("galrton_pd", "mayor_bell"), F("galrton_pd", "gal_parking"), F("karen_hoa", "galrton_pd"),
    F("the_grater", "mayor_bell"), F("the_grater", "galrton_pd"), F("voidcola", "cluck_shack"),
    F("cluck_shack", "voidcola"), F("chad_fitness", "brad_hustles"), F("larry_voss", "mayor_bell"),
    // New NPC web
    F("dr_melendez", "galrton_fire"), F("dr_melendez", "galrton_pulse"), F("dr_melendez", "prof_kim"),
    F("galrton_fire", "galrton_pd"), F("galrton_fire", "dr_melendez"), F("galrton_fire", "harbor_watch"),
    F("taxi_tony", "chef_marco"), F("taxi_tony", "metro_transit"), F("taxi_tony", "prof_kim"),
    F("chef_marco", "taxi_tony"), F("chef_marco", "nina_bakes"), F("chef_marco", "harbor_watch"),
    F("prof_kim", "the_grater"), F("prof_kim", "mayor_bell"), F("prof_kim", "dr_melendez"),
    F("sister_mary", "nina_bakes"), F("sister_mary", "chef_marco"), F("sister_mary", "dr_melendez"),
    F("repo_ron", "larry_voss"), F("repo_ron", "brad_hustles"), F("repo_ron", "taxi_tony"),
    F("harbor_watch", "galrton_fire"), F("harbor_watch", "galrton_pd"), F("harbor_watch", "chef_marco"),
    F("the_grater", "prof_kim"), F("the_grater", "harbor_watch"), F("galrton_pulse", "dr_melendez"),
    F("galrton_pulse", "galrton_fire"), F("galrton_pulse", "harbor_watch"), F("echo_zero", "harbor_watch"),
    F("echo_zero", "galrton_fire"), F("kora_tech", "prof_kim"), F("pixel_drifter", "harbor_watch"),
    // Player follows a few neighbors, because the timeline is not just press releases
    F("player_one", "dana_nurse"), F("player_one", "theo_bike"), F("player_one", "nan_cats"),
    // Locals follow the player
    F("dana_nurse", "player_one"), F("maya_grad", "player_one"), F("tasha_braids", "player_one"),
    F("zoe_high", "player_one"), F("sal_bodega", "player_one"), F("ollie_paws", "player_one"),
    F("kira_organizer", "player_one"), F("gabe_cuts", "player_one"),
    // Neighborhood web
    F("nan_cats", "gabe_cuts"), F("gabe_cuts", "nan_cats"), F("nan_cats", "ollie_paws"),
    F("ollie_paws", "nan_cats"), F("ollie_paws", "sal_bodega"), F("sal_bodega", "ollie_paws"),
    F("dana_nurse", "sister_mary"), F("dana_nurse", "dr_melendez"), F("dana_nurse", "june_yoga"),
    F("june_yoga", "dana_nurse"), F("june_yoga", "luna_day"), F("tasha_braids", "nina_bakes"),
    F("tasha_braids", "ben_stayhome"), F("ben_stayhome", "tasha_braids"), F("ben_stayhome", "cluck_shack"),
    F("maya_grad", "nina_bakes"), F("maya_grad", "kora_tech"), F("maya_grad", "theo_bike"),
    F("theo_bike", "wes_wrench"), F("wes_wrench", "theo_bike"), F("wes_wrench", "gal_parking"),
    F("bea_books", "zoe_high"), F("zoe_high", "bea_books"), F("zoe_high", "metro_transit"),
    F("dev_nights", "echo_zero"), F("dev_nights", "kira_organizer"), F("kira_organizer", "dev_nights"),
    F("kira_organizer", "harbor_watch"), F("sal_bodega", "chef_marco"), F("gabe_cuts", "mayor_bell"),
  ]);

  const V = (h: string, optionId: string) => ({ userId: id(h), postId: poll, optionId });
  await db.insert(pollVotes).values([
    V("kora_tech", "opt1"), V("nina_bakes", "opt1"), V("pixel_drifter", "opt4"),
    V("echo_zero", "opt2"), V("galrton_pd", "opt2"), V("karen_hoa", "opt2"),
    V("mayor_bell", "opt3"), V("larry_voss", "opt3"), V("brad_hustles", "opt3"),
    V("cluck_shack", "opt4"), V("voidcola", "opt4"), V("luna_day", "opt4"),
    V("gal_parking", "opt2"), V("chad_fitness", "opt2"),
  ]);

  // New poll votes
  const V2 = (h: string, postId: number, optionId: string) => ({ userId: id(h), postId, optionId });
  await db.insert(pollVotes).values([
    // SubGate poll
    V2("echo_zero", subPoll, "opt1"), V2("kora_tech", subPoll, "opt1"), V2("prof_kim", subPoll, "opt1"),
    V2("galrton_pd", subPoll, "opt2"), V2("harbor_watch", subPoll, "opt2"), V2("galrton_fire", subPoll, "opt2"),
    V2("mayor_bell", subPoll, "opt3"), V2("larry_voss", subPoll, "opt3"),
    V2("taxi_tony", subPoll, "opt4"), V2("chef_marco", subPoll, "opt4"), V2("sister_mary", subPoll, "opt4"),
    V2("dr_melendez", subPoll, "opt1"), V2("repo_ron", subPoll, "opt4"), V2("pixel_drifter", subPoll, "opt1"),
    // RaccoonTrial poll
    V2("chef_marco", raccoonPoll, "opt2"), V2("sister_mary", raccoonPoll, "opt2"), V2("galrton_fire", raccoonPoll, "opt2"),
    V2("larry_voss", raccoonPoll, "opt1"), V2("galrton_pd", raccoonPoll, "opt1"),
    V2("prof_kim", raccoonPoll, "opt3"), V2("the_grater", raccoonPoll, "opt3"),
    V2("taxi_tony", raccoonPoll, "opt4"), V2("dr_melendez", raccoonPoll, "opt2"), V2("harbor_watch", raccoonPoll, "opt2"),
    // MidnightBerry poll
    V2("dr_melendez", colaPoll, "opt1"), V2("luna_day", colaPoll, "opt1"), V2("prof_kim", colaPoll, "opt1"),
    V2("voidcola", colaPoll, "opt2"), V2("cluck_shack", colaPoll, "opt2"),
    V2("galrton_pd", colaPoll, "opt3"), V2("galrton_fire", colaPoll, "opt3"),
    V2("taxi_tony", colaPoll, "opt4"), V2("chef_marco", colaPoll, "opt4"), V2("sister_mary", colaPoll, "opt4"),
    // BellBridge poll
    V2("prof_kim", bridgePoll, "opt1"), V2("the_grater", bridgePoll, "opt1"), V2("echo_zero", bridgePoll, "opt1"),
    V2("mayor_bell", bridgePoll, "opt2"), V2("larry_voss", bridgePoll, "opt2"),
    V2("brad_hustles", bridgePoll, "opt3"), V2("taxi_tony", bridgePoll, "opt3"),
    V2("kora_tech", bridgePoll, "opt4"), V2("pixel_drifter", bridgePoll, "opt4"), V2("nina_bakes", bridgePoll, "opt4"),
    // TaxiWars poll
    V2("taxi_tony", tonyPoll, "opt1"), V2("chef_marco", tonyPoll, "opt1"), V2("repo_ron", tonyPoll, "opt1"),
    V2("prof_kim", tonyPoll, "opt2"), V2("brad_hustles", tonyPoll, "opt2"),
    V2("metro_transit", tonyPoll, "opt3"), V2("sister_mary", tonyPoll, "opt3"), V2("dr_melendez", tonyPoll, "opt3"),
    V2("echo_zero", tonyPoll, "opt4"), V2("galrton_fire", tonyPoll, "opt4"), V2("harbor_watch", tonyPoll, "opt4"),
    // Marco poll
    V2("chef_marco", marcoPoll, "opt1"), V2("taxi_tony", marcoPoll, "opt1"), V2("harbor_watch", marcoPoll, "opt1"),
    V2("cluck_shack", marcoPoll, "opt2"), V2("voidcola", marcoPoll, "opt2"),
    V2("nina_bakes", marcoPoll, "opt3"), V2("sister_mary", marcoPoll, "opt3"),
    V2("galrton_fire", marcoPoll, "opt4"), V2("dr_melendez", marcoPoll, "opt4"), V2("repo_ron", marcoPoll, "opt4"),
    // Dr poll
    V2("dr_melendez", drPoll, "opt1"), V2("luna_day", drPoll, "opt1"), V2("voidcola", drPoll, "opt1"),
    V2("galrton_fire", drPoll, "opt2"), V2("taxi_tony", drPoll, "opt2"), V2("prof_kim", drPoll, "opt2"),
    V2("metro_transit", drPoll, "opt3"), V2("echo_zero", drPoll, "opt3"),
    V2("sister_mary", drPoll, "opt4"), V2("chef_marco", drPoll, "opt4"), V2("harbor_watch", drPoll, "opt4"),
    // Fire poll
    V2("galrton_fire", firePoll, "opt1"), V2("harbor_watch", firePoll, "opt1"), V2("taxi_tony", firePoll, "opt1"),
    V2("galrton_pd", firePoll, "opt2"), V2("mayor_bell", firePoll, "opt2"),
    V2("chef_marco", firePoll, "opt3"), V2("sister_mary", firePoll, "opt3"),
    V2("dr_melendez", firePoll, "opt4"), V2("prof_kim", firePoll, "opt4"), V2("echo_zero", firePoll, "opt4"),
    // Sister poll
    V2("sister_mary", sisterPoll, "opt1"), V2("galrton_fire", sisterPoll, "opt1"), V2("dr_melendez", sisterPoll, "opt1"),
    V2("echo_zero", sisterPoll, "opt2"), V2("harbor_watch", sisterPoll, "opt2"), V2("taxi_tony", sisterPoll, "opt2"),
    V2("karen_hoa", sisterPoll, "opt3"), V2("gal_parking", sisterPoll, "opt3"),
    V2("prof_kim", sisterPoll, "opt4"), V2("chef_marco", sisterPoll, "opt4"), V2("nina_bakes", sisterPoll, "opt4"),
    // Repo poll
    V2("repo_ron", repoPoll, "opt1"), V2("brad_hustles", repoPoll, "opt1"), V2("larry_voss", repoPoll, "opt1"),
    V2("galrton_pd", repoPoll, "opt2"), V2("harbor_watch", repoPoll, "opt2"),
    V2("taxi_tony", repoPoll, "opt3"), V2("chef_marco", repoPoll, "opt3"),
    V2("prof_kim", repoPoll, "opt4"), V2("mayor_bell", repoPoll, "opt4"), V2("the_grater", repoPoll, "opt4"),
    // Harbor poll
    V2("harbor_watch", harborPoll, "opt1"), V2("galrton_fire", harborPoll, "opt1"), V2("taxi_tony", harborPoll, "opt1"),
    V2("echo_zero", harborPoll, "opt2"), V2("kora_tech", harborPoll, "opt2"), V2("prof_kim", harborPoll, "opt2"),
    V2("chef_marco", harborPoll, "opt3"), V2("sister_mary", harborPoll, "opt3"),
    V2("galrton_pd", harborPoll, "opt4"), V2("mayor_bell", harborPoll, "opt4"), V2("dr_melendez", harborPoll, "opt4"),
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
    // New storyline likes
    ...allNpcs.slice(0, 14).map((h) => L(h, subGate)),
    ...allNpcs.slice(0, 12).map((h) => L(h, colaRecall)),
    ...allNpcs.slice(0, 11).map((h) => L(h, bellBridge)),
    ...allNpcs.slice(0, 10).map((h) => L(h, raccoonTrial)),
    ...allNpcs.slice(2, 12).map((h) => L(h, fireBeef)),
    ...["echo_zero", "kora_tech", "prof_kim", "galrton_fire", "taxi_tony", "sister_mary", "harbor_watch"].map((h) => L(h, daxSub)),
    ...["galrton_pd", "harbor_watch", "galrton_fire", "echo_zero"].map((h) => L(h, pdSub)),
    ...["chef_marco", "sister_mary", "galrton_fire", "taxi_tony", "prof_kim"].map((h) => L(h, larryTestify)),
    ...["nina_bakes", "chef_marco", "galrton_fire", "taxi_tony"].map((h) => L(h, sisterRaccoon)),
    ...["dr_melendez", "luna_day", "prof_kim", "galrton_pd"].map((h) => L(h, colaDeny)),
    ...["dr_melendez", "galrton_pd", "cluck_shack", "prof_kim"].map((h) => L(h, lunaDetox)),
    ...["taxi_tony", "harbor_watch", "sister_mary", "nina_bakes"].map((h) => L(h, marcoRecall)),
    ...["prof_kim", "the_grater", "echo_zero", "taxi_tony"].map((h) => L(h, mayorDeny)),
    ...["the_grater", "echo_zero", "kora_tech", "taxi_tony"].map((h) => L(h, profBridge)),
    ...["galrton_pd", "mayor_bell", "karen_hoa", "cluck_shack"].map((h) => L(h, pdFire)),
    ...["prof_kim", "brad_hustles", "metro_transit", "chef_marco"].map((h) => L(h, tonyRant)),
    ...["galrton_fire", "taxi_tony", "sister_mary", "prof_kim"].map((h) => L(h, drER)),
    ...["prof_kim", "larry_voss", "sister_mary", "harbor_watch"].map((h) => L(h, harborDev)),
    ...["brad_hustles", "larry_voss", "dr_melendez", "taxi_tony"].map((h) => L(h, profHarbor)),
    ...["brad_hustles", "larry_voss", "dr_melendez"].map((h) => L(h, repoPost)),
    ...["nina_bakes", "chef_marco", "prof_kim"].map((h) => L(h, sisterPost)),
    ...["galrton_pd", "harbor_watch", "echo_zero"].map((h) => L(h, firePost)),
    ...["echo_zero", "galrton_fire", "harbor_watch"].map((h) => L(h, tonyPost)),
    ...["brad_hustles", "larry_voss", "repo_ron"].map((h) => L(h, drPost)),
    ...["taxi_tony", "harbor_watch", "galrton_fire"].map((h) => L(h, marcoPost)),
    ...["echo_zero", "galrton_pd", "taxi_tony"].map((h) => L(h, harborPost)),
    ...["mayor_bell", "the_grater", "brad_hustles"].map((h) => L(h, profPost)),
    ...["galrton_fire", "taxi_tony", "sister_mary"].map((h) => L(h, drPost2)),
    ...["galrton_pd", "harbor_watch", "echo_zero"].map((h) => L(h, firePost2)),
    ...["dr_melendez", "galrton_fire", "chef_marco"].map((h) => L(h, sisterPost2)),
    ...["chef_marco", "sister_mary", "galrton_fire"].map((h) => L(h, tonyPost2)),
    ...["galrton_fire", "harbor_watch", "sister_mary"].map((h) => L(h, marcoPost2)),
    ...["brad_hustles", "larry_voss", "dr_melendez"].map((h) => L(h, repoPost2)),
    ...["echo_zero", "galrton_fire", "taxi_tony"].map((h) => L(h, harborPost2)),
    ...["voidcola", "luna_day", "galrton_pd"].map((h) => L(h, drPost3)),
    ...["galrton_pd", "harbor_watch", "echo_zero"].map((h) => L(h, firePost3)),
    ...["the_grater", "mayor_bell", "brad_hustles"].map((h) => L(h, profPost2)),
    ...["dr_melendez", "galrton_fire", "chef_marco"].map((h) => L(h, sisterPost3)),
    ...["prof_kim", "brad_hustles", "metro_transit"].map((h) => L(h, tonyPost3)),
    ...["galrton_fire", "harbor_watch", "sister_mary"].map((h) => L(h, marcoPost3)),
    ...["brad_hustles", "larry_voss", "dr_melendez"].map((h) => L(h, repoPost3)),
    ...["echo_zero", "galrton_fire", "taxi_tony"].map((h) => L(h, harborPost3)),
    ...["galrton_fire", "sister_mary", "prof_kim"].map((h) => L(h, drPost4)),
    ...["dr_melendez", "taxi_tony", "mayor_bell"].map((h) => L(h, firePost4)),
    ...["the_grater", "mayor_bell", "brad_hustles"].map((h) => L(h, profPost3)),
    ...["dr_melendez", "galrton_fire", "mayor_bell"].map((h) => L(h, sisterPost4)),
    ...["prof_kim", "mayor_bell", "chef_marco"].map((h) => L(h, tonyPost4)),
    ...["galrton_fire", "harbor_watch", "taxi_tony"].map((h) => L(h, marcoPost4)),
    ...["galrton_pd", "harbor_watch", "echo_zero"].map((h) => L(h, repoPost4)),
    ...["chef_marco", "galrton_fire", "sister_mary"].map((h) => L(h, harborPost4)),
    ...["voidcola", "luna_day", "galrton_pd"].map((h) => L(h, drPost5)),
    ...["chef_marco", "harbor_watch", "sister_mary"].map((h) => L(h, firePost5)),
    ...["mayor_bell", "the_grater", "brad_hustles"].map((h) => L(h, profPost4)),
    ...["nina_bakes", "chef_marco", "prof_kim"].map((h) => L(h, sisterPost5)),
    ...["echo_zero", "galrton_fire", "harbor_watch"].map((h) => L(h, tonyPost5)),
    ...["prof_kim", "mayor_bell", "taxi_tony"].map((h) => L(h, marcoPost5)),
    ...["brad_hustles", "larry_voss", "dr_melendez"].map((h) => L(h, repoPost5)),
    ...["echo_zero", "galrton_fire", "taxi_tony"].map((h) => L(h, harborPost5)),
    // Poll likes
    ...allNpcs.slice(0, 10).map((h) => L(h, subPoll)),
    ...allNpcs.slice(0, 9).map((h) => L(h, raccoonPoll)),
    ...allNpcs.slice(0, 8).map((h) => L(h, colaPoll)),
    ...allNpcs.slice(0, 8).map((h) => L(h, bridgePoll)),
    ...allNpcs.slice(0, 7).map((h) => L(h, tonyPoll)),
    ...allNpcs.slice(0, 7).map((h) => L(h, marcoPoll)),
    ...allNpcs.slice(0, 6).map((h) => L(h, drPoll)),
    ...allNpcs.slice(0, 6).map((h) => L(h, firePoll)),
    ...allNpcs.slice(0, 5).map((h) => L(h, sisterPoll)),
    ...allNpcs.slice(0, 5).map((h) => L(h, repoPoll)),
    ...allNpcs.slice(0, 5).map((h) => L(h, harborPoll)),
  ]);

  await db.insert(reposts).values([
    L("kora_tech", signal), L("pixel_drifter", ninaPost), L("nina_bakes", transit),
    L("echo_zero", blackout), L("pixel_drifter", deck), L("kora_tech", intro),
    L("the_grater", pothole), L("the_grater", pdFlashbang), L("cluck_shack", bradGrind),
    L("kora_tech", graterCouncil), L("nina_bakes", karenPost), L("galrton_pd", parking),
    L("mayor_bell", larryHeat), L("brad_hustles", chadPost),
    // New storyline reposts
    L("echo_zero", subGate), L("galrton_fire", subGate), L("prof_kim", subGate),
    L("dr_melendez", colaRecall), L("luna_day", colaRecall), L("chef_marco", colaRecall),
    L("prof_kim", bellBridge), L("the_grater", bellBridge), L("taxi_tony", bellBridge),
    L("chef_marco", raccoonTrial), L("sister_mary", raccoonTrial), L("galrton_fire", raccoonTrial),
    L("galrton_pd", fireBeef), L("karen_hoa", fireBeef), L("cluck_shack", fireBeef),
    L("prof_kim", tonyRant), L("metro_transit", tonyRant),
    L("galrton_fire", drER), L("prof_kim", drER),
    L("prof_kim", harborDev), L("sister_mary", harborDev),
    L("brad_hustles", repoPost), L("larry_voss", repoPost),
    L("nina_bakes", sisterPost), L("chef_marco", sisterPost),
    L("galrton_pd", firePost), L("harbor_watch", firePost),
    L("echo_zero", tonyPost), L("galrton_fire", tonyPost),
    L("brad_hustles", drPost), L("repo_ron", drPost),
    L("taxi_tony", marcoPost), L("harbor_watch", marcoPost),
    L("echo_zero", harborPost), L("galrton_pd", harborPost),
    L("mayor_bell", profPost), L("the_grater", profPost),
    L("galrton_fire", drPost2), L("sister_mary", drPost2),
    L("galrton_pd", firePost2), L("harbor_watch", firePost2),
    L("dr_melendez", sisterPost2), L("galrton_fire", sisterPost2),
    L("chef_marco", tonyPost2), L("sister_mary", tonyPost2),
    L("galrton_fire", marcoPost2), L("harbor_watch", marcoPost2),
    L("brad_hustles", repoPost2), L("larry_voss", repoPost2),
    L("echo_zero", harborPost2), L("galrton_fire", harborPost2),
    L("voidcola", drPost3), L("luna_day", drPost3),
    L("galrton_pd", firePost3), L("harbor_watch", firePost3),
    L("the_grater", profPost2), L("mayor_bell", profPost2),
    L("dr_melendez", sisterPost3), L("galrton_fire", sisterPost3),
    L("prof_kim", tonyPost3), L("metro_transit", tonyPost3),
    L("galrton_fire", marcoPost3), L("harbor_watch", marcoPost3),
    L("brad_hustles", repoPost3), L("larry_voss", repoPost3),
    L("echo_zero", harborPost3), L("galrton_fire", harborPost3),
    L("galrton_fire", drPost4), L("sister_mary", drPost4),
    L("dr_melendez", firePost4), L("taxi_tony", firePost4),
    L("the_grater", profPost3), L("mayor_bell", profPost3),
    L("dr_melendez", sisterPost4), L("galrton_fire", sisterPost4),
    L("prof_kim", tonyPost4), L("mayor_bell", tonyPost4),
    L("galrton_fire", marcoPost4), L("harbor_watch", marcoPost4),
    L("galrton_pd", repoPost4), L("harbor_watch", repoPost4),
    L("chef_marco", harborPost4), L("galrton_fire", harborPost4),
    L("voidcola", drPost5), L("luna_day", drPost5),
    L("chef_marco", firePost5), L("harbor_watch", firePost5),
    L("mayor_bell", profPost4), L("the_grater", profPost4),
    L("nina_bakes", sisterPost5), L("chef_marco", sisterPost5),
    L("echo_zero", tonyPost5), L("galrton_fire", tonyPost5),
    L("prof_kim", marcoPost5), L("mayor_bell", marcoPost5),
    L("brad_hustles", repoPost5), L("larry_voss", repoPost5),
    L("echo_zero", harborPost5), L("galrton_fire", harborPost5),
    // Poll reposts
    L("echo_zero", subPoll), L("galrton_fire", subPoll), L("prof_kim", subPoll),
    L("chef_marco", raccoonPoll), L("sister_mary", raccoonPoll),
    L("dr_melendez", colaPoll), L("luna_day", colaPoll),
    L("prof_kim", bridgePoll), L("the_grater", bridgePoll),
    L("prof_kim", tonyPoll), L("metro_transit", tonyPoll),
    L("taxi_tony", marcoPoll), L("harbor_watch", marcoPoll),
    L("galrton_fire", drPoll), L("prof_kim", drPoll),
    L("galrton_pd", firePoll), L("harbor_watch", firePoll),
    L("nina_bakes", sisterPoll), L("chef_marco", sisterPoll),
    L("brad_hustles", repoPoll), L("larry_voss", repoPoll),
    L("echo_zero", harborPoll), L("galrton_fire", harborPoll),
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
    // New character notifications
    N("dr_melendez", "follow", 3, null, false),
    N("galrton_fire", "follow", 7, null, false),
    N("taxi_tony", "follow", 11, null, false),
    N("chef_marco", "follow", 18, null, false),
    N("prof_kim", "follow", 22, null, false),
    N("sister_mary", "follow", 26, null, false),
    N("repo_ron", "follow", 30, null, false),
    N("harbor_watch", "follow", 34, null, false),
    N("the_grater", "mention", 16, subGate, false),
    N("echo_zero", "reply", 11, subGate, false),
    N("galrton_fire", "reply", 10, subGate, false),
    N("galrton_pulse", "mention", 18, raccoonTrial, false),
    N("chef_marco", "reply", 12, raccoonTrial, false),
    N("sister_mary", "reply", 11, raccoonTrial, false),
    N("galrton_pulse", "mention", 20, colaRecall, false),
    N("dr_melendez", "reply", 16, colaRecall, false),
    N("the_grater", "mention", 24, bellBridge, false),
    N("prof_kim", "reply", 18, bellBridge, false),
    N("galrton_fire", "mention", 26, fireBeef, false),
    N("galrton_pd", "reply", 22, fireBeef, false),
    N("taxi_tony", "mention", 30, tonyRant, false),
    N("prof_kim", "reply", 28, tonyRant, false),
    N("dr_melendez", "mention", 33, drER, false),
    N("galrton_fire", "reply", 72, drER, false),
    N("pixel_drifter", "mention", 36, harborDev, false),
    N("prof_kim", "reply", 37, harborDev, false),
    N("repo_ron", "mention", 42, repoPost, false),
    N("brad_hustles", "reply", 38, repoPost, false),
    N("sister_mary", "mention", 48, sisterPost, false),
    N("nina_bakes", "reply", 46, sisterPost, false),
    N("galrton_fire", "mention", 52, firePost, false),
    N("galrton_pd", "reply", 112, firePost3, false),
    N("taxi_tony", "mention", 55, tonyPost, false),
    N("echo_zero", "reply", 208, tonyPost5, false),
    N("dr_melendez", "mention", 58, drPost, false),
    N("brad_hustles", "reply", 218, repoPost5, false),
    N("chef_marco", "mention", 62, marcoPost, false),
    N("taxi_tony", "reply", 208, marcoPost5, false),
    N("harbor_watch", "mention", 65, harborPost, false),
    N("echo_zero", "reply", 62, harborPost, false),
    N("prof_kim", "mention", 70, profPost, false),
    N("mayor_bell", "reply", 68, profPost, false),
    N("dr_melendez", "mention", 75, drPost2, false),
    N("galrton_fire", "reply", 72, drPost2, false),
    N("galrton_fire", "mention", 80, firePost2, false),
    N("galrton_pd", "reply", 112, firePost3, false),
    N("sister_mary", "mention", 85, sisterPost2, false),
    N("dr_melendez", "reply", 162, sisterPost4, false),
    N("taxi_tony", "mention", 90, tonyPost2, false),
    N("chef_marco", "reply", 88, tonyPost2, false),
    N("chef_marco", "mention", 95, marcoPost2, false),
    N("galrton_fire", "reply", 92, marcoPost2, false),
    N("repo_ron", "mention", 100, repoPost2, false),
    N("brad_hustles", "reply", 138, repoPost3, false),
    N("harbor_watch", "mention", 105, harborPost2, false),
    N("echo_zero", "reply", 142, harborPost3, false),
    N("dr_melendez", "mention", 110, drPost3, false),
    N("voidcola", "reply", 188, drPost5, false),
    N("galrton_fire", "mention", 115, firePost3, false),
    N("galrton_pd", "reply", 112, firePost3, false),
    N("prof_kim", "mention", 120, profPost2, false),
    N("the_grater", "reply", 158, profPost3, false),
    N("sister_mary", "mention", 125, sisterPost3, false),
    N("dr_melendez", "reply", 162, sisterPost4, false),
    N("taxi_tony", "mention", 130, tonyPost3, false),
    N("prof_kim", "reply", 168, tonyPost4, false),
    N("chef_marco", "mention", 135, marcoPost3, false),
    N("galrton_fire", "reply", 172, marcoPost4, false),
    N("repo_ron", "mention", 140, repoPost3, false),
    N("brad_hustles", "reply", 138, repoPost3, false),
    N("harbor_watch", "mention", 145, harborPost3, false),
    N("echo_zero", "reply", 142, harborPost3, false),
    N("dr_melendez", "mention", 150, drPost4, false),
    N("galrton_fire", "reply", 152, drPost4, false),
    N("galrton_fire", "mention", 155, firePost4, false),
    N("dr_melendez", "reply", 152, firePost4, false),
    N("prof_kim", "mention", 160, profPost3, false),
    N("the_grater", "reply", 158, profPost3, false),
    N("sister_mary", "mention", 165, sisterPost4, false),
    N("dr_melendez", "reply", 162, sisterPost4, false),
    N("taxi_tony", "mention", 170, tonyPost4, false),
    N("prof_kim", "reply", 168, tonyPost4, false),
    N("chef_marco", "mention", 175, marcoPost4, false),
    N("galrton_fire", "reply", 172, marcoPost4, false),
    N("repo_ron", "mention", 180, repoPost4, false),
    N("galrton_pd", "reply", 178, repoPost4, false),
    N("harbor_watch", "mention", 185, harborPost4, false),
    N("chef_marco", "reply", 182, harborPost4, false),
    N("dr_melendez", "mention", 190, drPost5, false),
    // Neighbors
    N("dana_nurse", "mention", 6, danaShift, false),
    N("dana_nurse", "follow", 40, null, false),
    N("maya_grad", "mention", 12, mayaThesis, false),
    N("nan_cats", "mention", 25, nanFeed, false),
    N("nan_cats", "follow", 44, null, false),
    N("kira_organizer", "mention", 55, kiraClipboard, false),
    N("tasha_braids", "mention", 94, tashaChair, false),
    N("tasha_braids", "follow", 60, null, false),
    N("ollie_paws", "mention", 102, olliePups, false),
    N("sal_bodega", "like", 90, intro, false),
    N("sal_bodega", "follow", 70, null, false),
    N("gabe_cuts", "mention", 33, gabeChair, false),
    N("theo_bike", "like", 30, intro, false),
    N("zoe_high", "mention", 70, zoeMeme, false),
    N("voidcola", "reply", 188, drPost5, false),
    N("galrton_fire", "mention", 195, firePost5, false),
    N("chef_marco", "reply", 192, firePost5, false),
    N("prof_kim", "mention", 200, profPost4, false),
    N("mayor_bell", "reply", 198, profPost4, false),
    N("sister_mary", "mention", 205, sisterPost5, false),
    N("nina_bakes", "reply", 202, sisterPost5, false),
    N("taxi_tony", "mention", 210, tonyPost5, false),
    N("echo_zero", "reply", 208, tonyPost5, false),
    N("chef_marco", "mention", 215, marcoPost5, false),
    N("prof_kim", "reply", 212, marcoPost5, false),
    N("repo_ron", "mention", 220, repoPost5, false),
    N("brad_hustles", "reply", 218, repoPost5, false),
    N("harbor_watch", "mention", 225, harborPost5, false),
    N("echo_zero", "reply", 222, harborPost5, false),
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
    // New character DMs
    M("dr_melendez", "player_one", "Sam, if you ever get hurt on a delivery, come to St. Jude's ER. I'll patch you up. Just don't pay in $GALR.", 45, false),
    M("galrton_fire", "player_one", "Station 7 here. If you see the submarine, call us. We can't help, but we can listen.", 38, false),
    M("taxi_tony", "player_one", "Sam, need a ride? Cab #417. $18, includes a cousin story. Cash only.", 52, false),
    M("chef_marco", "player_one", "Sam, Marco's Midnight Meatballs. Free meatball sub for couriers. Swing by the Harbor truck.", 67, false),
    M("prof_kim", "player_one", "Sam, I'm doing a study on Galrton's gig economy. Can I interview you? I'll pay in coffee, not $GALR.", 73, false),
    M("sister_mary", "player_one", "Sam, Trinity Chapel food bank needs volunteers Saturday. Nina's cardamom knots will be there.", 81, false),
    M("repo_ron", "player_one", "Sam, if Brad tries to pay you in $GALR, call me. I'll repo his kayak. Again.", 89, false),
    M("harbor_watch", "player_one", "Harbor Authority here. If you deliver near Dock 14, don't look at the water. The fog is natural.", 96, false),
    M("player_one", "dr_melendez", "Thanks Doc. I'll try not to fight any craters.", 42, true),
    M("player_one", "taxi_tony", "Tony, I'll take you up on that ride. Does the cousin story come with the fare?", 50, true),
    M("player_one", "chef_marco", "Marco, I'll swing by for a meatball sub. Do you take $GALR? Just kidding.", 65, true),
    M("player_one", "prof_kim", "Prof Kim, I'd love to help with the study. Coffee works. $GALR does not.", 71, true),
    M("player_one", "sister_mary", "Sister Mary, I'll volunteer Saturday. Save me a cardamom knot.", 79, true),
    M("player_one", "repo_ron", "Ron, Brad tried to pay me in $GALR yesterday. I declined. The kayak is yours.", 87, true),
    M("player_one", "harbor_watch", "Got it. I won't look at the water. The fog is natural.", 94, true),
    M("dr_melendez", "player_one", "Good. And Sam—if you see Gerald the raccoon, tell him the ER is not a vet clinic. He keeps trying.", 40, false),
    M("galrton_fire", "player_one", "Also, if you see the submarine, don't call 911. Call us. We can't help, but we can commiserate.", 36, false),
    M("taxi_tony", "player_one", "Sam, I drove Gerald the raccoon to the courthouse. He got out and walked in like he owned the place.", 85, false),
    M("chef_marco", "player_one", "Sam, Gerald the raccoon is now my mascot. He pays in stolen fries. We accept.", 92, false),
    M("prof_kim", "player_one", "Sam, the raccoon trial is a perfect externalities case study. I'm writing it up.", 118, false),
    M("sister_mary", "player_one", "Sam, the bake sale raised $3,200 for Gerald's defense. Justice is served.", 123, false),
    M("repo_ron", "player_one", "Sam, I repo'd Brad's kayak. He tried to pay in $GALR. I took the kayak.", 218, false),
    M("harbor_watch", "player_one", "Sam, the submarine has returned to strategic submersion. The fog is natural.", 143, false),
    // Neighbors
    M("dana_nurse", "player_one", "Sam, night shift again. If you're delivering near St. Jude's after 2 AM, knock on the ambulance bay door. I'll get you a coffee.", 58, false),
    M("tasha_braids", "player_one", "Sam, your braids need a retwist. I have a slot in six weeks. Bring cardamom knots, not cash.", 66, false),
    M("zoe_high", "player_one", "sam can you deliver to the school. I have $4 and a meme", 74, false),
    M("sal_bodega", "player_one", "Sam, two cold drinks are behind the counter with your name on them. Cash only. The cat says hi (he doesn't).", 88, false),
    M("ollie_paws", "player_one", "Sam, the pack walks past Old Pier at 3. Bring dog treats, not fries. Gerald will follow you either way.", 96, false),
    M("kira_organizer", "player_one", "Sam, Thursday 7 PM at the pier gate. We need people to carry chairs. You're people now.", 104, false),
    M("theo_bike", "player_one", "Sam, your brakes are still bad. Bring the bike by 4th and I'll fix them for $14. Yes, I know we're competition.", 112, false),
  ]);

  await db.insert(trends).values([
    { tag: "#ProtectAndServe", category: "Galrton · Trending", baseVolume: 28400, description: "Galrton PD deploys two BearCats on an unlicensed 8-year-old's lemonade stand.", sortOrder: 1 },
    { tag: "#HarborBlackout", category: "Galrton · Trending", baseVolume: 19200, description: "Raccoon vs. 1962 copper relay leaves Eastside in the dark.", sortOrder: 2 },
    { tag: "#PotholeGate", category: "Politics · Trending", baseVolume: 16100, description: "Mayor Bell sells $45 T-shirts celebrating the Dunmore Ave crater.", sortOrder: 3 },
    { tag: "#GalrCoin", category: "Business · Trending", baseVolume: 12900, description: "$GALR plunges 94% after Brad sells grandma's mobility scooter.", sortOrder: 4 },
    { tag: "#GLineDelays", category: "Transit · Live", baseVolume: 11400, description: "Rotisserie chicken incident stalls G-Line Red at Central Plaza.", sortOrder: 5 },
    { tag: "#Signal09", category: "Mystery · Trending", baseVolume: 8700, description: "Car wash chime or pigeon surveillance network? Northgate debates.", sortOrder: 6 },
    { tag: "#VoidCola", category: "Food & Drink · Promoted", baseVolume: 7900, description: "Now legally called 'Bold Midnight Mystery' across Galrton.", sortOrder: 7 },
    // New trends
    { tag: "#SubGate", category: "Mystery · Trending", baseVolume: 34200, description: "Galrton PD's $18M submarine goes missing. PD says it's 'strategically submerged.'", sortOrder: 8 },
    { tag: "#RaccoonTrial", category: "Galrton · Trending", baseVolume: 27800, description: "Gerald the raccoon stands trial for causing the #HarborBlackout. Bake sale funds his defense.", sortOrder: 9 },
    { tag: "#MidnightBerry", category: "Health · Trending", baseVolume: 22100, description: "VoidCola Midnight Berry recalled after 340 residents report 'tasting colors.'", sortOrder: 10 },
    { tag: "#BellBridge", category: "Politics · Trending", baseVolume: 19800, description: "Mayor Bell's $2.4M bridge fund is for a bridge that doesn't exist.", sortOrder: 11 },
    { tag: "#TaxiWars", category: "Transit · Trending", baseVolume: 15400, description: "Tony's $18 cab vs GalrtonGo's $3.50 app. Galrton chooses violence (and walking).", sortOrder: 12 },
    { tag: "#SaveOldPier", category: "Galrton · Trending", baseVolume: 12300, description: "Developer buys Old Pier warehouse for $3,800/mo 'Harbor Luxe Lofts.' Locals revolt.", sortOrder: 13 },
    { tag: "#GalrtonCares", category: "Community · Trending", baseVolume: 9800, description: "Trinity Chapel food bank serves 400 families. City spent $12M studying hunger.", sortOrder: 14 },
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

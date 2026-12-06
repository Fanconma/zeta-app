export interface AmbientPost {
  handle: string;
  content: string;
  media?: string;
  alt?: string;
  note?: string;
}

export const AMBIENT_POSTS: AmbientPost[] = [
  { handle: "dana_nurse", content: "Night four of five. A man just asked the ER for a 'quick checkup' at 3 AM because his foot 'felt weird.' His foot was fine. My will to live was not." },
  { handle: "dana_nurse", content: "Reminder: the emergency room is for emergencies. Not for a splinter you've named and grown attached to." },
  { handle: "maya_grad", content: "Customer ordered a 'deconstructed latte.' I gave him a cup of milk and a bean. He said it was 'bold.' Thesis chapter 5 writes itself." },
  { handle: "maya_grad", content: "Nothing humbles a grad student faster than a 9 AM shift, a 2 PM seminar, and a landlord who thinks $1,400 is 'basically a steal.'" },
  { handle: "theo_bike", content: "Fixed a bike today that had been locked to a signpost since the last administration. The lock had rusted into a sculpture. I left it. Art is art." },
  { handle: "theo_bike", content: "The city painted a bike lane symbol over a pothole. The pothole is now a bike lane. Congratulations to everyone involved." },
  { handle: "nan_cats", content: "Gerald came for dinner again. I told him he is a raccoon and cannot join the cat club. He sat on the fence and thought about it for an hour." },
  { handle: "nan_cats", content: "Linda from the HOA says my cats are 'a nuisance.' My cats have never once sent a certified letter." },
  { handle: "gabe_cuts", content: "Man sat in my chair, said 'don't make it look like I'm trying,' and fell asleep. Best customer of the month. Charged him $22 and a secret." },
  { handle: "gabe_cuts", content: "Shop gossip: the Mayor asked for 'something vision-forward.' I gave him the same haircut as 2019. He tipped me a T-shirt." },
  { handle: "bea_books", content: "Bookmobile is back on the road after three weeks. Twelve kids were waiting at the first stop. We are calling that a win." },
  { handle: "bea_books", content: "A patron asked if we have 'anything that isn't about Galrton politics.' We have one shelf. It is mostly about the fog." },
  { handle: "wes_wrench", content: "Three alignments today, all from the same crater, all from people who 'saw it and thought it would be fine.' It was not fine." },
  { handle: "wes_wrench", content: "Estimate for a suspension rebuild: $340. Estimate for explaining why it costs $340 to someone who voted for the pothole budget: priceless." },
  { handle: "kira_organizer", content: "Clipboard update: 4,100 signatures. The developer's lawyer says 'signatures are not a plan.' Neither is a loft with no windows, sir." },
  { handle: "kira_organizer", content: "Thursday, 7 PM, pier gate. Bring a chair. We have 400 chairs and 401 people coming." },
  { handle: "ben_stayhome", content: "Parenting hack: the Cluck & Go ice cream machine is broken at every location, which means my kids have stopped asking. The system works." },
  { handle: "ben_stayhome", content: "Filled the tank, bought groceries, and used four coupons. The coupons saved more than the tank cost. Galrton economics." },
  { handle: "zoe_high", content: "the G-Line was 22 minutes late so I made a meme about it and the G-Line is now 23 minutes late. correlation? causation? I'm 16, I don't know." },
  { handle: "zoe_high", content: "my history teacher said Galrton was 'built on vision.' my dad said it was built on parking tickets. both of them are right and that's the problem" },
  { handle: "dev_nights", content: "The warehouse at 3 AM is the quietest place in Galrton. You can hear the fog being invoiced." },
  { handle: "dev_nights", content: "Poem rejected by the literary magazine. They said it was 'too municipal.' I have never been more complimented." },
  { handle: "june_yoga", content: "Class tonight: six people, one fan on high, zero subscriptions. Luna Day charges $240 for tap water. I charge $12 for an actual stretch. Choose." },
  { handle: "june_yoga", content: "A student told me their back hurts from 'the city.' I said that's not a diagnosis. They said it is in Galrton." },
  { handle: "tasha_braids", content: "Six-week waitlist. Two cancellations. One Brad. Brad did not get a slot. Brad knows why." },
  { handle: "tasha_braids", content: "Client paid in cash and cardamom knots. This is the correct currency. This is the only correct currency." },
  { handle: "ollie_paws", content: "Eleven dogs, four neighborhoods, one raccoon trying to join the pack. I have explained the licensing requirements. Gerald has declined." },
  { handle: "ollie_paws", content: "A dog named Kevin ate a parking ticket today. Honestly? Hero." },
  { handle: "sal_bodega", content: "Open 6 to 2. The cat is the manager. If the cat is asleep, we are technically closed." },
  { handle: "sal_bodega", content: "A man tried to return a lottery ticket because it 'didn't work.' I refunded him a piece of advice. He was not satisfied." },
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
  // New character ambient posts
  { handle: "dr_melendez", content: "ER update: 14 patients from 'tasting colors' after Midnight Berry, 3 from the Dunmore crater, 1 from a rotisserie chicken on the G-Line. St. Jude's now charges a 'Galrton Surcharge.' Please stop." },
  { handle: "dr_melendez", content: "To the man who tried to pay his ER bill in $GALR: sir, this is a hospital, not a casino. The bill is $4,200. I will accept cash, card, or a really good story." },
  { handle: "galrton_fire", content: "SAFETY REMINDER: Do not microwave food on the G-Line third rail. Do not store gasoline in your apartment. Do not let your raccoon near Dock 14. We are tired." },
  { handle: "galrton_fire", content: "Station 7 has officially adopted Gerald the raccoon as our mascot. He has a tiny helmet. He has not been issued a badge. He does not need one." },
  { handle: "taxi_tony", content: "GalrtonGo app drivers are stealing my fares by charging $2 for a ride across town. TWO DOLLARS. I charge $18 and throw in a story about my cousin. The story is worth at least $5." },
  { handle: "taxi_tony", content: "Picked up a guy at Central Plaza who asked me to drive him to 'where the submarine is.' I drove him to Dock 14. He said 'yep, that's a submarine.' Paid cash. Best fare all week." },
  { handle: "chef_marco", content: "My meatballs have never been recalled. Not once. Not even when that health inspector tried to shut me down for 'suspiciously good flavor.' Marco's: still safe, still delicious." },
  { handle: "chef_marco", content: "Gerald the raccoon tried to steal a meatball from my truck. I respect the hustle. I gave it a meatball. It is now my unofficial mascot. His name is Gerald." },
  { handle: "prof_kim", content: "I ran the numbers on the Bell Bridge Fund. The bridge has a 0% completion rate, a 100% fundraising rate, and a 400% nephew employment rate. This is the most efficient project in Galrton history." },
  { handle: "prof_kim", content: "My students asked me to explain Galrton's economy. I showed them the $12M grocery study, the $18M submarine, and the $2.4M imaginary bridge. They all dropped the class." },
  { handle: "sister_mary", content: "Trinity Chapel's food bank needs volunteers Saturday. We have soup, bread, and Nina's leftover cardamom knots. The soup is not from Cluck & Go. It is actual soup." },
  { handle: "sister_mary", content: "I have added the submarine to my prayer list. I do not know what it is for, but I pray it is not for 'lakefront noise complaints.' Trinity Chapel, Sundays at 10." },
  { handle: "repo_ron", content: "Reminder: I repo cars, couches, and one (1) inflatable kayak behind Walmart. If you owe $GALR to Brad, I am coming for your kayak. I always knock first. Legally required." },
  { handle: "repo_ron", content: "I have been asked to repo the submarine. I cannot. It is a submarine. I repo cars and couches. The submarine is above my pay grade. Also, it is underwater." },
  { handle: "harbor_watch", content: "The Harbor Authority categorically denies any knowledge of a submarine, a second submarine, or the submarine-shaped object visible from the Old Pier ferry. The fog is natural." },
  { handle: "harbor_watch", content: "Harbor fog advisory: thick fog through Friday. Visibility is 50 feet. If you see a submarine-shaped object in the fog, you did not. The fog is natural." },
];

const GENERIC_REPLIES = [
  "Most sane post in Galrton all week.",
  "Say this again after the G-Line strands you in the rain.",
  "Bold of you to post this while the Parking Authority is scrolling.",
  "Someone frame this and hang it in City Hall's dumpster.",
  "100% factual, zero notes.",
];

export const PERSONA_REPLIES: Record<string, string[]> = {
  dana_nurse: [
    "I've seen this exact post cause a three-hour ER wait. I'm not saying it's your fault. I'm saying it's your fault.",
    "Please do not come to the ER about this. Please. I am asking as a human.",
  ],
  maya_grad: [
    "Adding this to my thesis under 'primary sources.' My advisor will be thrilled or horrified.",
    "This is the most coherent thing anyone has said about Galrton all week, and I'm including my own dissertation.",
  ],
  theo_bike: [
    "I can fix that for $14, but the pothole will do it again by Thursday.",
    "Every wheel I fix is a tiny protest against city planning. Yours is now part of the movement.",
  ],
  nan_cats: [
    "Dear, come by at 6. I have tuna and opinions.",
    "The cats have reviewed your post and they approve. Gerald abstained.",
  ],
  gabe_cuts: [
    "This is going in the chair tomorrow. No names, just the story.",
    "Son, I've heard worse in my shop, and I've heard it while holding clippers.",
  ],
  bea_books: [
    "I'm printing this out and putting it on the bookmobile. Twelve kids will read it. That's a bestseller here.",
    "Have you considered a library card? It's free and it outlasts every app in this city.",
  ],
  wes_wrench: [
    "Bring it by the shop. I'll look at it, sigh at it, and charge you fairly.",
    "That's a suspension issue. Everything in this city is a suspension issue.",
  ],
  kira_organizer: [
    "Thursday, 7 PM, pier gate. Bring this energy and a folding chair.",
    "This is going on a sign. I have four clipboards and a megaphone, and now I have a slogan.",
  ],
  ben_stayhome: [
    "Three kids, one budget, zero patience for the parking authority. Solidarity.",
    "I have a coupon for that. I have a coupon for everything. It's a lifestyle.",
  ],
  zoe_high: [
    "this is so real. saving this. posting it on the school portal at 2am",
    "no notes. actually one note: the G-Line is worse than you think and I can prove it with timestamps",
  ],
  dev_nights: [
    "Read this on my break. Wrote a poem about it. Deleted the poem. Kept the feeling.",
    "'Too municipal' is a compliment in this city. Wear it.",
  ],
  june_yoga: [
    "Come to class. $12, mats included. The fan only works on high, which is also a teaching.",
    "This is a lot of tension for someone who hasn't stretched since 2019. Just saying.",
  ],
  tasha_braids: [
    "Say it louder. I have six weeks of clients who would agree.",
    "Cash or cardamom knots. That's the policy. Brad is exempt from both.",
  ],
  ollie_paws: [
    "Kevin the dog read this and wagged. Kevin cannot read. Kevin wagged anyway.",
    "I'll bring the pack by. Gerald will follow. Gerald always follows.",
  ],
  sal_bodega: [
    "The cat stared at your post for a while. That's the cat's version of a like.",
    "This is why I stay open until 2. That, and the cat refuses to leave.",
  ],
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
  dr_melendez: [
    "Sir, this is an ER, not a casino. Your $GALR is worth $0.004. The bill is $4,200.",
    "I have seen things no human should see, mostly involving Cluck & Go and the G-Line.",
    "If you are 'tasting colors' after Midnight Berry, come to St. Jude's. Bring the can.",
  ],
  galrton_fire: [
    "We responded to the hum at Dock 14. It was a submarine. We are not allowed to discuss the submarine.",
    "Station 7 has adopted Gerald the raccoon. He has a tiny helmet.",
    "We have received 40 calls about the submarine. We cannot help. We are the Fire Department.",
  ],
  taxi_tony: [
    "Cab #417. $18, includes a cousin story. Cash only, no $GALR.",
    "I drove a guy to Dock 14 who said 'yep, that's a submarine.' Paid cash. Best fare all week.",
    "GalrtonGo is $3.50. My cab is $18. I throw in the cousin story for free now.",
  ],
  chef_marco: [
    "My meatballs have never been recalled. Not once. Marco's: still safe, still delicious.",
    "Gerald the raccoon is now my mascot. He pays in stolen fries. We accept.",
    "New special: the 'Bell Bridge' — a meatball sub that goes nowhere. $12. The bridge is free.",
  ],
  prof_kim: [
    "I ran the numbers. The bridge has a 0% completion rate and a 400% nephew employment rate.",
    "The raccoon trial is a perfect externalities case study. His legal fees are being paid by a bake sale.",
    "My students dropped the class after I showed them Galrton's budget. I cannot blame them.",
  ],
  sister_mary: [
    "I have prayed for the raccoon, the judge, and the public defender. Trinity Chapel bake sale Thursday.",
    "I have added the submarine to my prayer list. Trinity Chapel, Sundays at 10.",
    "The food bank serves 400 families. The city spent $12M studying hunger and $0 feeding people.",
  ],
  repo_ron: [
    "I repo cars, couches, and one (1) inflatable kayak. If you owe $GALR, I am coming for your kayak.",
    "I have been asked to repo the submarine. I cannot. It is a submarine.",
    "Brad tried to pay me in $GALR. I took the kayak. It was worth more.",
  ],
  harbor_watch: [
    "The Harbor Authority denies any knowledge of a submarine. The fog is natural.",
    "Dock 14 is closed for 'fog maintenance.' The fog is natural. The maintenance is also natural.",
    "Gerald is welcome at the docks. The submarine is not. The fog is natural.",
  ],
};

export const PERSONA_DMS: Record<string, string[]> = {
  dana_nurse: [
    "Sam, if you get hurt on a delivery, come to St. Jude's. Do not take a cab to the hospital, take an ambulance. Tony will charge you $18.",
    "Night shift again. If you're up at 4 AM, so am I. Solidarity.",
  ],
  maya_grad: [
    "Sam, can I quote you in my thesis? You're a courier. That's primary source material.",
    "I'm working the counter tomorrow. Coffee's on me if you bring me a story about Brad.",
  ],
  theo_bike: [
    "Sam, we're competition but I'll still fix your brakes. Bring it by 4th.",
    "Crater took another wheel today. I'm starting a wall of shame. Your name is on it. Sorry.",
  ],
  nan_cats: [
    "Sam, dear, are you eating enough? Come by at 6. I have soup and fourteen cats.",
    "Gerald is asking about you. I don't speak raccoon, but the tone was fond.",
  ],
  gabe_cuts: [
    "Sam, you need a haircut. Not a criticism, an observation from a professional.",
    "Heard something about the harbor in my chair today. Come by, I'll tell you while I trim.",
  ],
  bea_books: [
    "Sam, the bookmobile needs strong arms Saturday. I pay in gratitude and a library card.",
    "Someone donated a box of books about the fog. The fog, Sam. Twelve books.",
  ],
  wes_wrench: [
    "Sam, your rear wheel is still crooked. I can see it from here.",
    "Brad asked if I take $GALR. I've started locking my toolbox.",
  ],
  kira_organizer: [
    "Sam, we're short on people to carry chairs Thursday. You're on the list now.",
    "The developer's lawyer called us 'a vibes problem.' We're putting it on a sign.",
  ],
  ben_stayhome: [
    "Sam, I have a coupon for your bike shop. Wait, that's Theo's. I have a coupon for everything.",
    "School run at 7:40 if you ever want to see what a bike trailer and three kids can do.",
  ],
  zoe_high: [
    "sam can you deliver to the school. I have $4 and a meme",
    "ok so the G-Line app says 2 min and it has said 2 min for 30 min. thoughts?",
  ],
  dev_nights: [
    "Sam, if you're ever doing the 2 AM warehouse run, come by. I'll read you something bad.",
    "Wrote a poem about a courier. It's four lines. Three are about the rain.",
  ],
  june_yoga: [
    "Sam, your shoulders are at your ears. Come Thursday. $12. First class free.",
    "Luna Day said my class 'lacks frequency.' She charges $240 for tap water.",
  ],
  tasha_braids: [
    "Sam, your braids need a retwist. I have a slot in six weeks. That's the good news.",
    "If Brad asks where I live, you don't know. If he asks in $GALR, you still don't know.",
  ],
  ollie_paws: [
    "Sam, the pack is walking past Old Pier at 3. Come by. Bring dog treats, not fries.",
    "Gerald followed us for six blocks today. The dogs have accepted him. I have not.",
  ],
  sal_bodega: [
    "Sam, the cat says hi. The cat does not say hi. That's how you know it's important.",
    "I set aside two cold drinks for you. Cash only. The cat does not take $GALR.",
  ],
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
  dr_melendez: [
    "Sam, if you ever get hurt on a delivery, come to St. Jude's ER. I'll patch you up. Just don't pay in $GALR.",
    "If you see Gerald the raccoon, tell him the ER is not a vet clinic. He keeps trying.",
    "Night shift update: the ER is full, the coffee machine is broken, and someone just fought the crater. The crater won.",
  ],
  galrton_fire: [
    "Station 7 here. If you see the submarine, call us. We can't help, but we can listen.",
    "Also, if you see the submarine, don't call 911. Call us. We can't help, but we can commiserate.",
    "Gerald has a tiny helmet. He is our mascot. He has not been issued a badge.",
  ],
  taxi_tony: [
    "Sam, need a ride? Cab #417. $18, includes a cousin story. Cash only.",
    "Sam, I drove Gerald the raccoon to the courthouse. He got out and walked in like he owned the place.",
    "Sam, I have been driving Galrton for 22 years. I have never seen a submarine. I have seen the fog.",
  ],
  chef_marco: [
    "Sam, Marco's Midnight Meatballs. Free meatball sub for couriers. Swing by the Harbor truck.",
    "Sam, Gerald the raccoon is now my mascot. He pays in stolen fries. We accept.",
    "Sam, new special: the 'Submarine Special' — a meatball sub so big it needs its own dock permit. $12.",
  ],
  prof_kim: [
    "Sam, I'm doing a study on Galrton's gig economy. Can I interview you? I'll pay in coffee, not $GALR.",
    "Sam, the raccoon trial is a perfect externalities case study. I'm writing it up.",
    "Sam, my students dropped the class after I showed them Galrton's budget. I cannot blame them.",
  ],
  sister_mary: [
    "Sam, Trinity Chapel food bank needs volunteers Saturday. Nina's cardamom knots will be there.",
    "Sam, the bake sale raised $3,200 for Gerald's defense. Justice is served.",
    "Sam, I have blessed Gerald. He is a sanctified raccoon. The meatball is also blessed.",
  ],
  repo_ron: [
    "Sam, if Brad tries to pay you in $GALR, call me. I'll repo his kayak. Again.",
    "Sam, I repo'd Brad's kayak. He tried to pay in $GALR. I took the kayak.",
    "Sam, I have been asked to repo the submarine. I cannot. It is a submarine.",
  ],
  harbor_watch: [
    "Harbor Authority here. If you deliver near Dock 14, don't look at the water. The fog is natural.",
    "Sam, the submarine has returned to strategic submersion. The fog is natural.",
    "Sam, Gerald is welcome at the docks. The submarine is not. The fog is natural.",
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

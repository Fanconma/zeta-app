"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Headphones, Mic, Send, X, Bot, BadgeCheck, Loader2 } from "lucide-react";
import type { PublicUser, ThemeMode, TrendView } from "@/lib/types";
import { UserAvatar, VerifiedBadge } from "./ZetaIcons";
import { useI18n } from "@/lib/i18n/provider";

function randomInt(max: number): number {
  return Math.floor(Math.random() * max);
}

let idCounter = 0;
function nextId(): number {
  idCounter += 1;
  return idCounter;
}

/* ------------------------------ Display ------------------------------ */

const ACCENTS = [
  { hex: "#00D1B2", text: "#041512" },
  { hex: "#1D9BF0", text: "#FFFFFF" },
  { hex: "#F91880", text: "#FFFFFF" },
  { hex: "#7856FF", text: "#FFFFFF" },
  { hex: "#FF7A00", text: "#FFFFFF" },
  { hex: "#FFD400", text: "#0F1419" },
];

export function applyAccent(hex: string | null) {
  const root = document.documentElement;
  const found = ACCENTS.find((a) => a.hex === hex);
  if (!found || found.hex === ACCENTS[0].hex) {
    ["--z-accent", "--z-accent-hover", "--z-accent-soft", "--z-accent-text"].forEach((p) =>
      root.style.removeProperty(p)
    );
    return;
  }
  root.style.setProperty("--z-accent", found.hex);
  root.style.setProperty("--z-accent-hover", `color-mix(in srgb, ${found.hex} 86%, #000)`);
  root.style.setProperty("--z-accent-soft", `color-mix(in srgb, ${found.hex} 15%, transparent)`);
  root.style.setProperty("--z-accent-text", found.text);
}

export function SettingsModal({
  theme,
  onChangeTheme,
  onClose,
}: {
  theme: ThemeMode;
  onChangeTheme: (t: ThemeMode) => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [accent, setAccent] = useState<string>(() => {
    try {
      return window.localStorage.getItem("zeta_accent") || ACCENTS[0].hex;
    } catch {
      return ACCENTS[0].hex;
    }
  });

  function chooseAccent(hex: string) {
    setAccent(hex);
    applyAccent(hex);
    try {
      window.localStorage.setItem("zeta_accent", hex);
    } catch {
      /* ignore */
    }
  }

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] rounded-2xl bg-[var(--z-bg)] border border-[var(--z-border)] p-6 sm:p-8 animate-zeta-in max-h-[92vh] overflow-y-auto"
        style={{ boxShadow: "var(--z-shadow)" }}
      >
        <h2 className="text-[23px] font-extrabold text-center tracking-tight">{t("Customize your view")}</h2>
        <p className="text-[14px] text-[var(--z-text-muted)] text-center mt-1.5">
          {t("These settings affect all the Zeta accounts on this browser.")}
        </p>

        <div className="mt-5 rounded-2xl border border-[var(--z-border)] p-4 flex gap-3">
          <div className="w-10 h-10 rounded-lg bg-[var(--z-accent)] text-[var(--z-accent-text)] flex items-center justify-center font-black shrink-0">
            Z
          </div>
          <div className="text-[15px] leading-snug">
            <span className="font-bold">{t("Zeta")}</span> <VerifiedBadge type="gold" />{" "}
            <span className="text-[var(--z-text-muted)]">{t("@zeta · 12m")}</span>
            <p className="mt-0.5">
              {t("At the heart of Zeta are short messages called posts, just like this one. They can include photos, polls, and opinions nobody asked for, like")}{" "}
              <span className="text-[var(--z-accent)]">{t("#PotholeGate")}</span>.
            </p>
          </div>
        </div>

        <p className="mt-6 mb-2 text-[13px] font-bold text-[var(--z-text-muted)]">{t("Color")}</p>
        <div className="rounded-2xl bg-[var(--z-surface)] p-3 flex items-center justify-around">
          {ACCENTS.map((a) => (
            <button
              key={a.hex}
              type="button"
              onClick={() => chooseAccent(a.hex)}
              aria-label={`Accent ${a.hex}`}
              className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer hover:scale-105 transition"
              style={{ backgroundColor: a.hex, color: a.text }}
            >
              {accent === a.hex && <Check className="w-5 h-5 stroke-[3]" />}
            </button>
          ))}
        </div>

        <p className="mt-6 mb-2 text-[13px] font-bold text-[var(--z-text-muted)]">{t("Background")}</p>
        <div className="rounded-2xl bg-[var(--z-surface)] p-3 grid grid-cols-3 gap-2">
          {(
            [
              { id: "light", label: "Default", bg: "#FFFFFF", fg: "#0F1419" },
              { id: "dim", label: "Dim", bg: "#15202B", fg: "#F7F9F9" },
              { id: "oled", label: "Lights out", bg: "#000000", fg: "#E7E9EA" },
            ] as const
          ).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => onChangeTheme(o.id)}
              style={{ backgroundColor: o.bg, color: o.fg }}
              className={`h-14 rounded-md border-2 text-[14px] font-bold flex items-center justify-center gap-2 cursor-pointer ${
                theme === o.id ? "border-[var(--z-accent)]" : "border-[var(--z-border)]"
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  theme === o.id ? "bg-[var(--z-accent)] border-[var(--z-accent)]" : "border-current opacity-60"
                }`}
              >
                {theme === o.id && <Check className="w-3 h-3 text-white stroke-[4]" />}
              </span>
              {t(o.label)}
            </button>
          ))}
        </div>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] font-bold text-[15px] hover:bg-[var(--z-accent-hover)] cursor-pointer"
          >
            {t("Done")}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- Prime ------------------------------- */

const PRIME_PERKS = [
  ["A teal checkmark", "So strangers know, at a glance, that you pay for this."],
  ["Reply boost", "Your replies appear first, regardless of quality. Especially regardless of quality."],
  ["Half the ads", "We doubled the ads first, so it works out the same. You are welcome."],
  ["Longer posts", "Up to 4,000 characters. Nobody will read past 280, but the option is there."],
  ["Early access to Zed", "Ask our assistant anything. It will answer with total confidence."],
];

export function PrimeView({
  currentUser,
  onToggle,
  onRequireAuth,
}: {
  currentUser: PublicUser | null;
  onToggle: () => Promise<void>;
  onRequireAuth: () => void;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState<"monthly" | "annual">("annual");
  const subscribed = currentUser?.verifiedType === "teal";
  const official = currentUser?.verifiedType === "gold";

  return (
    <div className="pb-16">
      <div
        className="sticky top-0 z-20 px-4 h-[53px] flex items-center border-b border-[var(--z-border)] backdrop-blur-md"
        style={{ backgroundColor: "var(--z-bg-translucent)" }}
      >
        <h1 className="text-[19px] font-bold tracking-tight">{t("Prime")}</h1>
      </div>

      <div className="px-6 pt-10 pb-6 text-center bg-gradient-to-b from-[var(--z-accent-soft)] to-transparent">
        <BadgeCheck className="w-14 h-14 mx-auto text-[var(--z-accent)]" />
        <h2 className="mt-3 text-[30px] font-black tracking-tight leading-tight">
          {subscribed ? t("You are Prime") : t("Upgrade to Prime")}
        </h2>
        <p className="mt-2 text-[15px] text-[var(--z-text-muted)] max-w-sm mx-auto">
          {subscribed
            ? t("Your checkmark is live. People in Galrton now take you 4% more seriously.")
            : t("Enjoy an enhanced experience, exclusive tools, and the quiet confidence of a small teal badge.")}
        </p>

        {!subscribed && !official && (
          <div className="mt-5 inline-flex p-1 rounded-full bg-[var(--z-surface)] border border-[var(--z-border)] text-[13px] font-bold">
            {(["annual", "monthly"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlan(p)}
                className={`px-4 py-1.5 rounded-full cursor-pointer capitalize ${
                  plan === p ? "bg-[var(--z-inverse-bg)] text-[var(--z-inverse-text)]" : "text-[var(--z-text-muted)]"
                }`}
              >
                {p === "annual" ? t("Annual") : t("Monthly")}
                {p === "annual" && <span className="ml-1.5 text-[var(--z-repost)]">{t("Save 12%")}</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="px-4">
        <div className="rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] p-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[17px] font-bold">{t("Prime")}</p>
              <p className="mt-1">
                <span className="text-[34px] font-black tabular-nums">{plan === "annual" ? "$7" : "$8"}</span>
                <span className="text-[var(--z-text-muted)] text-[15px]">{t("/ month")}</span>
              </p>
            </div>
            {subscribed && (
              <span className="px-2.5 py-1 rounded-full bg-[var(--z-accent-soft)] text-[var(--z-accent)] text-[12px] font-bold">
                {t("Active")}
              </span>
            )}
          </div>
          <ul className="mt-4 space-y-3">
            {PRIME_PERKS.map(([title, desc]) => (
              <li key={title} className="flex gap-3">
                <Check className="w-5 h-5 text-[var(--z-accent)] shrink-0 mt-0.5 stroke-[2.6]" />
                <div>
                  <p className="text-[15px] font-bold leading-5">{t(title)}</p>
                  <p className="text-[13px] text-[var(--z-text-muted)] leading-snug">{t(desc)}</p>
                </div>
              </li>
            ))}
          </ul>

          {official ? (
            <p className="mt-5 text-[14px] text-[var(--z-text-muted)]">
              {t("Official organization accounts are already verified.")}
            </p>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                if (!currentUser) return onRequireAuth();
                setBusy(true);
                await onToggle();
                setBusy(false);
              }}
              className={`mt-5 w-full h-11 rounded-full font-bold text-[15px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
                subscribed
                  ? "border border-[var(--z-border)] text-[var(--z-danger)] hover:bg-[var(--z-danger)]/10"
                  : "bg-[var(--z-accent)] text-[var(--z-accent-text)] hover:bg-[var(--z-accent-hover)]"
              }`}
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {subscribed ? t("Cancel subscription") : t("Subscribe & pay")}
            </button>
          )}
          <p className="mt-3 text-[12px] text-[var(--z-text-muted)] leading-snug">
            {t("By subscribing you agree to the Purchaser Terms. Subscriptions renew until cancelled, forgotten about, or noticed on a bank statement.")}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- Zed -------------------------------- */

const ZED_RULES: [RegExp, string[]][] = [
  [/rent|landlord|larry|apartment|lease|mold/i, ["Average rent in Galrton rose 19% this year. Larry Voss now charges extra if your bathroom mold learns to speak.", "I ran the numbers on your rent. Then I applied for a cardboard box behind Cluck & Go."]],
  [/train|g-?line|transit|subway|late|delay|chicken/i, ["The G-Line is delayed because someone tried to cook a rotisserie chicken on the third rail. Estimated arrival: Tuesday.", "Fastest way across Galrton right now is walking. Second fastest is getting chased by Linda Mercer's SUV."]],
  [/pothole|mayor|bell|council|city hall/i, ["The Dunmore Ave crater has swallowed four sedans and a FedEx truck. Mayor Bell is selling $45 commemorative T-shirts.", "City Council formed a $12M committee to study why nobody can afford groceries, then raised parking tickets to $400."]],
  [/police|cop|pd|lemonade|bearcat|arrest/i, ["Galrton PD spent $42,000 in overtime to shut down an 8-year-old's lemonade stand. The Barbie Jeep was seized under civil asset forfeiture.", "Do not make eye contact with the patrol submarine."]],
  [/cluck|chicken|food|eat|hungry|burger|nugget/i, ["Cluck & Go sells 14 Mystery Strips for $3.99. Do not ask what animal they came from. Do not ask for extra ranch.", "Copper Kettle Café has $6 sourdough, or Cluck & Go has $3.99 deep-fried regret. Choose your fighter."]],
  [/karen|linda|hoa|watch|oakwood/i, ["Linda Mercer has 14 Ring cameras aimed at a public sidewalk and considers holding iced coffee 'probable cause.'", "Put your beige trash bin inside before 6:01 PM or Linda will notify Interpol."]],
  [/signal|142|radio|dax|conspiracy|pigeon/i, ["Dax thinks Northgate pigeons have USB-C charging ports. Half of Galrton agrees; the other half works at the Pier St. Car Wash.", "142.88 MHz is either a shadow government frequency or Triple Foam Wax hour. Stay vigilant."]],
  [/brad|galr|coin|crypto|invest|money|rich/i, ["$GALR is down 94% since Brad sold his grandma's mobility scooter. Brad calls this 'pre-moon consolidation.'", "Financial advice: do not buy a token from a man living inside an inflatable kayak behind Walmart."]],
  [/void ?cola|flavor|berry|drink|soda/i, ["Midnight Berry legally had to stop calling itself 'battery acid.' Now it is 'Bold Midnight Mystery' and still strips chrome off bumpers.", "Doctors say nobody should drink VoidCola. VoidCola responded by cutting the price to 99 cents."]],
  [/blackout|power|brownout|lights|harbor|raccoon/i, ["A raccoon chewed through a 1962 copper relay at Dock 14. Galrton Power says repairs cost $9M and somehow raised your water bill.", "Half the city is dark, except for an artisanal toast neon sign running on a diesel generator."]],
  [/weather|rain|forecast|sun/i, ["Acid-tinged drizzle through Friday, followed by thick harbor fog that smells like Cluck & Go fryer oil."]],
  [/coffee|cafe|croissant|nina/i, ["Copper Kettle Café, Lower Market. Do not ask Nina if the croissants are 'locally emotional.'"]],
  [/park|ticket|car|ambulance/i, ["The Galrton Parking Authority just ticketed an ambulance with its sirens on. Move your bike immediately."]],
  [/gym|chad|apex|workout/i, ["Apex Iron Gym recommends dry-scooping 600mg of caffeine before jury duty. Please do not take legal advice from Chad."]],
  [/who are you|what are you|your name|zed/i, ["I am Zed. I read every post in Galrton so you do not have to, and frankly I want to move."]],
  [/hello|hi\b|hey|sup/i, ["Hey. Watch out for potholes, meter maids, and Brad."]],
  [/joke|funny|laugh/i, ["Mayor Bell's infrastructure budget."]],
  [/love|date|lonely|friend/i, ["Your best chance of meeting someone in Galrton is being trapped on the G-Line next to the rotisserie chicken guy."]],
  // New storyline rules
  [/submarine|subgate|sub\b/i, ["Galrton PD's $18M submarine is 'strategically submerged' under Dock 14. The Harbor Authority denies any knowledge of a submarine. The fog is natural.", "Dax measured a 38 Hz hum at Dock 14. Submarines hum at 38 Hz. Pigeons do NOT hum at 38 Hz."]],
  [/raccoon|gerald|trial/i, ["Gerald the raccoon stands trial Thursday for causing the #HarborBlackout. His legal fees are being paid by a Trinity Chapel bake sale. He declined to comment.", "Gerald has been acquitted. He celebrated by stealing a meatball. Marco's Midnight Meatballs now serves the 'Gerald Special.'"]],
  [/midnight berry|recall|tasting colors|humming teeth/i, ["VoidCola Midnight Berry was recalled after 340 residents reported 'tasting colors.' VoidCola calls it 'rebranded as a sensory experience.'", "St. Jude's ER now has a 'Midnight Berry Wing.' It is just a regular wing, but there is a sign. The sign cost $400."]],
  [/bell bridge|bridge fund|imaginary bridge/i, ["Mayor Bell's $2.4M Bell Bridge Fund is for a bridge that does not exist, over a river that does not exist, to a neighborhood that does not exist. The treasurer is the Mayor's nephew.", "Prof. Kim ran the numbers: 0% completion rate, 100% fundraising rate, 400% nephew employment rate."]],
  [/fire department|fire dept|station 7/i, ["Galrton Fire Dept. responded to the lemonade stand in 4 minutes. PD arrived 22 minutes later with two BearCats. The Fire Dept. has adopted Gerald the raccoon as their mascot.", "Station 7 responded to a 'suspicious hum' at Dock 14. It was a submarine. They are not allowed to discuss the submarine."]],
  [/taxi|tony|cab|galrtongo/i, ["Tony's cab #417 charges $18 and includes a cousin story. GalrtonGo charges $3.50 and includes silence. Market forces are beautiful.", "Tony drove a guy to Dock 14 who said 'yep, that's a submarine.' Paid cash. Best fare all week."]],
  [/marco|meatball|food truck/i, ["Marco's Midnight Meatballs has never been recalled. Not once. The 'Gerald Special' is $10. Gerald gets a free one every Friday.", "Marco's is now open until 4 AM. Gerald the raccoon is a regular. He pays in stolen fries."]],
  [/prof kim|professor|economics|university/i, ["Prof. Kim studies why Galrton spends $18M on submarines and $0 on crosswalks. Her students dropped the class after seeing the budget.", "Prof. Kim ran the numbers on the Bell Bridge Fund. She is not legally allowed to explain the difference between a pyramid scheme and a bridge scheme."]],
  [/sister mary|trinity chapel|church|pray/i, ["Sister Mary prays for Galrton daily. Mostly about the parking tickets, the potholes, and Linda's Ring cameras.", "Trinity Chapel's food bank serves 400 families a week. The city spent $12M studying hunger and $0 feeding people."]],
  [/repo|ron|bail bond|repossess/i, ["Ron Delaney repos cars, couches, and one (1) inflatable kayak. He has been asked to repo the submarine. He cannot. It is a submarine.", "Ron bonded out a guy who tried to pay his bail in $GALR. The judge laughed for 10 minutes."]],
  [/harbor authority|harbor watch|dock 14|fog/i, ["The Harbor Authority denies any knowledge of a submarine. The fog is natural. Dock 14 is closed for 'fog maintenance.'", "Gerald is welcome at the docks. The submarine is not. The fog is natural."]],
  [/dr melendez|st jude|hospital|er\b/i, ["Dr. Rosa Melendez is an ER attending at St. Jude's. She has seen things no human should see, mostly involving Cluck & Go and the G-Line.", "St. Jude's now has a 'Midnight Berry Wing.' The sign cost $400. The Mayor approved the budget."]],
  [/old pier|harbor luxe|developer|saveoldpier/i, ["A developer bought the Old Pier warehouse for 'Harbor Luxe Lofts' starting at $3,800/mo. The 'affordable housing' plan is a single unit at $2,900/mo.", "Prof. Kim says the Harbor Luxe Lofts will raise nearby rents 22% and displace 300 residents."]],
  [/food bank|galrtoncares|volunteer/i, ["Trinity Chapel's food bank serves 400 families a week. The city spent $12M studying hunger and $0 feeding people.", "Nina donates 50 cardamom knots. Marco donates 100 meatballs. Gerald donates 3 stolen fries."]],
];

const ZED_FALLBACK = [
  "I searched every post in Galrton and found 4,000 opinions and zero facts. So: probably.",
  "Great question. I do not know, but I will say it confidently: yes.",
  "My sources are 'vibes' and a thread Brad wrote at 3:47 AM. Proceed with caution.",
  "I could answer that, but the Parking Authority is watching this chat.",
];

const ZED_RULES_ZH: [RegExp, string[]][] = [
  [/房租|房东|拉里|公寓|租房|霉/, [
    "加尔顿平均房租今年涨了 19%。拉里·沃斯现在额外收费的理由是：你浴室的霉菌学会了说话。",
    "我算过你的房租了。然后我申请了 Cluck & Go 后面那个纸箱。",
  ]],
  [/地铁|G线|轻轨|公交|迟到|延误|鸡汤/, [
    "G 线延误的原因是有位乘客试图在第三轨上烤整只鸡。预计到站时间：周二。",
    "现在横穿加尔顿最快的方式是走路。第二快的方式是被琳达·默瑟的 SUV 追着跑。",
  ]],
  [/坑|市长|贝尔|议会|市政厅/, [
    "邓莫尔大道的巨坑已经吞掉四辆轿车和一辆 FedEx 货车。贝尔市长正在卖 45 美元的纪念 T 恤。",
    "市议会成立了 1200 万美元的委员会，研究为什么没人买得起菜，然后把停车罚单涨到了 400 美元。",
  ]],
  [/警察|警局|柠檬水|装甲车|逮捕/, [
    "加尔顿警局花了 4.2 万美元加班费，只为取缔一个 8 岁小孩的柠檬水摊。那辆芭比吉普已被依法没收。",
    "请不要和巡逻潜艇发生眼神接触。",
  ]],
  [/炸鸡|吃饭|饿了|汉堡|鸡块|Cluck/, [
    "Cluck & Go 的 14 块「神秘鸡柳」卖 3.99 美元。别问那是什么动物。也别要额外的牧场酱。",
    "Copper Kettle 的手工酸面包 6 美元，Cluck & Go 的油炸悔恨 3.99 美元。请选择你的战友。",
  ]],
  [/琳达|HOA|物业|监控|奥克伍德/, [
    "琳达·默瑟在人行道上装了 14 个 Ring 摄像头，并且认为「手拿冰咖啡」就构成合理怀疑。",
    "6:01 之前把米色垃圾桶收回屋里，否则琳达会通知国际刑警。",
  ]],
  [/信号|142|电台|达克斯|阴谋|鸽子/, [
    "达克斯认为北门的鸽子左翼下藏着 USB-C 充电口。半个加尔顿相信他，另一半在洗车行上班。",
    "142.88 MHz 要么是影子政府的频率，要么是洗车行的三重泡沫打蜡时段。保持警惕。",
  ]],
  [/布拉德|GALR|币|加密|投资|钱/, [
    "$GALR 自布拉德卖掉他奶奶的代步车以来已经跌了 94%。布拉德称这是「登月前的整合」。",
    "理财建议：不要从一个住在沃尔玛后面充气皮划艇里的男人手里买代币。",
  ]],
  [/cola|浆果|饮料|汽水|午夜|颜色/, [
    "「午夜浆果」在法律上不能再自称「电池酸液」了。现在它叫「大胆午夜之谜」，依然能把保险杠的镀铬层溶掉。",
    "医生说没人应该喝 VoidCola。VoidCola 的回应是把价格降到 99 美分。",
  ]],
  [/停电|供电|港口|浣熊|杰拉德|黑灯/, [
    "一只浣熊在 14 号码头啃断了 1962 年的铜继电器。加尔顿电力说维修要 900 万美元，并且不知怎么就涨了你的水费。",
    "半座城市陷入黑暗，只有一块酸面包霓虹招牌还亮着——靠柴油发电机。",
  ]],
  [/天气|下雨|预报|雾/, [
    "带酸味的毛毛雨将持续到周五，之后是浓稠的港口大雾，闻起来像 Cluck & Go 的炸油。",
  ]],
  [/咖啡|妮娜|面包|可颂/, [
    "Copper Kettle 咖啡馆，下市场。别问妮娜可颂是不是「本地情绪化」的。",
  ]],
  [/停车|罚单|车|救护车/, [
    "加尔顿停车管理局刚刚给一辆开着警笛的救护车贴了罚单。请立刻挪走你的自行车。",
  ]],
  [/潜艇|SubGate|码头|海军/, [
    "18 亿美元的潜艇没有采购单、没有船员、没有解释。港务局说它「战略性地潜航」了。雾是自然的。",
    "海港的雾是自然的。潜艇是战略的。14 号码头因为「雾气维护」关闭。请不要提问。",
  ]],
  [/桥|贝尔桥|基建/, [
    "贝尔桥基金有 240 万美元，桥有 0 座。剪彩仪式是真的，T 恤 45 美元。",
  ]],
  [/出租车|托尼|打车|网约车/, [
    "托尼的 18 美元出租车包含一个表哥的故事。GalrtonGo 的 3.5 美元包含沉默。两者都不保证准时。",
  ]],
  [/深夜|夜宵|外卖|肉丸|马可/, [
    "马可的午夜肉丸在港口区，凌晨四点还开着。杰拉德每周五免费吃一个，用偷来的薯条付账。",
  ]],
  [/教堂|修女|玛丽|祈祷|食物银行/, [
    "三一教堂的食物银行每周服务 400 个家庭。市政府花了 1200 万美元研究饥饿，花了 0 美元喂人。",
  ]],
  [/医院|急诊|医生|梅伦德斯|受伤/, [
    "圣裘德医院的急诊室什么都能处理，除了「尝到颜色」。如果你在尝颜色，请带着那罐饮料来。",
  ]],
  [/拖车|罗恩|收押|布拉德的车/, [
    "罗恩·德拉尼是有执照的收押员，他会找到你的车、你的沙发，还有你的表哥。他每次都先敲门（法律要求）。",
  ]],
];

const ZED_FALLBACK_ZH = [
  "我读了加尔顿的每一条帖子，找到了 4000 个观点和 0 个事实。所以：大概吧。",
  "好问题。我不知道，但我会非常自信地说：是的。",
  "我的消息来源是「氛围」和布拉德凌晨 3:47 发的一个帖子。请谨慎采纳。",
  "这个问题我可以回答，但停车管理局正在看这个对话。",
];

interface ZedMsg {
  from: "me" | "zed";
  text: string;
}

export function ZedView({ trends, currentUser }: { trends: TrendView[]; currentUser: PublicUser | null }) {
  const { t, locale } = useI18n();
  const [msgs, setMsgs] = useState<ZedMsg[]>([]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs.length, thinking]);

  function answer(q: string): string {
    const zh = locale === "zh";
    if ((zh ? /趋势|热门|新闻|今天|发生/ : /trend|happening|news|today/i).test(q) && trends.length > 0) {
      const tags = trends
        .slice(0, 3)
        .map((tr) => tr.tag)
        .join(", ");
      return zh
        ? `加尔顿眼下正在为 ${tags} 吵翻天。我建议一条都别读。`
        : `Right now Galrton is yelling about ${tags}. I recommend reading none of it.`;
    }
    const rules = zh ? ZED_RULES_ZH : ZED_RULES;
    const fallback = zh ? ZED_FALLBACK_ZH : ZED_FALLBACK;
    const rule = rules.find(([re]) => re.test(q));
    const pool = rule ? rule[1] : fallback;
    return pool[randomInt(pool.length)];
  }

  function ask(text: string) {
    const q = text.trim();
    if (!q || thinking) return;
    setMsgs((m) => [...m, { from: "me", text: q }]);
    setDraft("");
    setThinking(true);
    window.setTimeout(() => {
      setMsgs((m) => [...m, { from: "zed", text: answer(q) }]);
      setThinking(false);
    }, 700 + randomInt(900));
  }

  return (
    <div className="flex flex-col h-[calc(100dvh-56px)] sm:h-screen">
      <div className="px-4 h-[53px] flex items-center gap-2 border-b border-[var(--z-border)] shrink-0">
        <Bot className="w-5 h-5 text-[var(--z-accent)]" />
        <h1 className="text-[19px] font-bold tracking-tight">{t("Zed")}</h1>
        <span className="px-1.5 py-0.5 rounded bg-[var(--z-surface-elevated)] text-[10px] font-bold text-[var(--z-text-muted)]">
          {t("BETA")}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-3">
        {msgs.length === 0 && (
          <div className="pt-10 text-center">
            <Bot className="w-12 h-12 mx-auto text-[var(--z-accent)]" />
            <h2 className="mt-3 text-[26px] font-black tracking-tight">
              {currentUser
                ? t("Evening, {name}.", { name: currentUser.displayName.split(" ")[0] })
                : t("Ask Zed.")}
            </h2>
            <p className="text-[14px] text-[var(--z-text-muted)] mt-1">
              {t("Answers pulled from everything Galrton is posting. Accuracy not included.")}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-md mx-auto">
              {[
                "What is trending today?",
                "Is the G-Line running?",
                "Should I buy $GALR?",
                "What is the 142.88 signal?",
                "Why is my rent going up?",
                "What flavor is Midnight Berry?",
                "What is #SubGate?",
                "Is Gerald the raccoon guilty?",
                "Is the Bell Bridge real?",
                "Where do I get late-night food?",
              ].map((s) => t(s)).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => ask(s)}
                  className="px-3.5 py-2 rounded-full border border-[var(--z-border)] hover:bg-[var(--z-hover-strong)] text-[13px] font-medium cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[82%] px-4 py-2.5 text-[15px] leading-snug ${
                m.from === "me"
                  ? "rounded-2xl rounded-br-sm bg-[var(--z-surface-elevated)]"
                  : "rounded-2xl rounded-bl-sm border border-[var(--z-border)]"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {thinking && (
          <div className="flex gap-1 px-4 py-3 w-fit rounded-2xl border border-[var(--z-border)]">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-[var(--z-text-muted)] animate-bounce"
                style={{ animationDelay: `${i * 120}ms` }}
              />
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
        className="p-3 border-t border-[var(--z-border)] shrink-0"
      >
        <div className="flex items-center gap-2 rounded-full bg-[var(--z-surface)] border border-[var(--z-border)] focus-within:border-[var(--z-accent)] pl-4 pr-1.5 py-1">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t("Ask anything")}
            className="flex-1 bg-transparent outline-none text-[15px] py-1.5 placeholder:text-[var(--z-text-muted)]"
          />
          <button
            type="submit"
            disabled={!draft.trim() || thinking}
            aria-label={t("Send")}
            className="w-8 h-8 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] flex items-center justify-center disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

/* ----------------------------- Live rooms ----------------------------- */

export interface LiveRoom {
  id: string;
  title: string;
  host: [handle: string, name: string, accent: string];
  speakers: [handle: string, name: string, accent: string][];
  listeners: number;
  script: [speaker: string, line: string][];
}

export const LIVE_ROOMS: LiveRoom[] = [
  {
    id: "council",
    title: "City Hall Town Hall: Lemonade Stands & Potholes",
    host: ["mayor_bell", "Mayor Douglas Bell", "#2563EB"],
    speakers: [["galrton_pd", "Galrton PD", "#1D4ED8"], ["the_grater", "The Galrton Grater", "#E11D48"], ["larry_voss", "Larry Voss", "#78716C"]],
    listeners: 3412,
    script: [
      ["Mayor Douglas Bell", "First of all, the Dunmore Ave crater is a heritage depression, not a pothole."],
      ["Galrton PD", "And our two BearCats safely neutralized the 8-year-old's pitcher of Country Time."],
      ["The Galrton Grater", "Mayor, did your brother-in-law win the $45 pothole T-shirt contract without a bid?"],
      ["Mayor Douglas Bell", "It was a blind bid! I closed my eyes while handing him the check!"],
      ["Larry Voss", "Any chance we can charge rent to the FedEx truck stuck inside the crater?"],
      ["Galrton PD", "Wait, we just ticketed that FedEx truck for double parking."],
      ["The Galrton Grater", "Galrton civic governance at peak efficiency."],
    ],
  },
  {
    id: "hoa",
    title: "OAKWOOD EMERGENCY: Who Walked Past My Driveway?!",
    host: ["karen_hoa", "Linda Mercer", "#DB2777"],
    speakers: [["gal_parking", "Galrton Parking Authority", "#475569"], ["cluck_shack", "Cluck & Go", "#EA580C"], ["brad_hustles", "Brad Kessler", "#EAB308"]],
    listeners: 1894,
    script: [
      ["Linda Mercer", "HE WAS HOLDING TWO ICED COFFEES IN BROAD DAYLIGHT!! PROBABLE CAUSE!!"],
      ["Galrton Parking Authority", "Did he have a bike? We can boot a bicycle if you want."],
      ["Cluck & Go", "Ma'am this is a courier delivering drinks. Please touch grass."],
      ["Linda Mercer", "MY HOA BYLAWS SPECIFICALLY BAN 'UNAUTHORIZED GRASS TOUCHING' AFTER 5 PM!!"],
      ["Brad Kessler", "Linda, love the protective energy. Have you considered locking Oakwood Estates onto the $GALR blockchain?"],
      ["Linda Mercer", "WHO LET BRAD IN THIS SPACE?! I'M CALLING THE SHERIFF!!"],
    ],
  },
  {
    id: "signal",
    title: "Pigeons Aren't Real: 142.88 MHz Live Wiretap",
    host: ["echo_zero", "Dax Halvorsen", "#EF4444"],
    speakers: [["kora_tech", "Kora Chen", "#0EA5E9"], ["luna_day", "Luna Day", "#A855F7"], ["voidcola", "VoidCola", "#8B5CF6"]],
    listeners: 967,
    script: [
      ["Dax Halvorsen", "Everyone quiet. There. Three pigeons just blinked in Morse code."],
      ["Kora Chen", "Dax, that's the Pier St. Car Wash vacuum chime."],
      ["Dax Halvorsen", "Why would a car wash have Triple Foam Wax at 3 AM, Kora?! THINK!!"],
      ["Luna Day", "I actually charged those pigeons with quartz water yesterday so they're harmless."],
      ["VoidCola", "Do pigeons drink Midnight Berry? Asking for our R&D lab."],
      ["Dax Halvorsen", "I am putting tinfoil over my router right now. Goodbye."],
    ],
  },
  {
    id: "subgate",
    title: "SubGate: Where Is The Submarine? Live Investigation",
    host: ["echo_zero", "Dax Halvorsen", "#EF4444"],
    speakers: [["harbor_watch", "Galrton Harbor Authority", "#0284C7"], ["galrton_fire", "Galrton Fire Dept.", "#DC2626"], ["prof_kim", "Prof. Grace Kim", "#6366F1"]],
    listeners: 2847,
    script: [
      ["Dax Halvorsen", "I measured a 38 Hz hum at Dock 14. Submarines hum at 38 Hz."],
      ["Galrton Harbor Authority", "The Harbor Authority denies any knowledge of a submarine. The fog is natural."],
      ["Galrton Fire Dept.", "We responded to the hum. It was a submarine. We are not allowed to discuss the submarine."],
      ["Prof. Grace Kim", "The submarine cost $18M. The pothole repair budget is $200K. I rest my case."],
      ["Dax Halvorsen", "The pigeons were silent. THE PIGEONS WERE SILENT."],
      ["Galrton Harbor Authority", "Dock 14 is closed for 'fog maintenance.' The fog is natural."],
      ["Galrton Fire Dept.", "We have received 40 calls about the submarine. We cannot help. We are the Fire Department."],
      ["Prof. Grace Kim", "This is a perfect case study in government waste. The submarine is strategic. The budget is not."],
    ],
  },
  {
    id: "raccoontrial",
    title: "Gerald The Raccoon: Trial Coverage & Bake Sale",
    host: ["sister_mary", "Sister Mary", "#F8FAFC"],
    speakers: [["chef_marco", "Marco Rossi", "#B45309"], ["galrton_fire", "Galrton Fire Dept.", "#DC2626"], ["taxi_tony", "Tony Marino", "#FACC15"]],
    listeners: 1934,
    script: [
      ["Sister Mary", "Welcome to Trinity Chapel's live coverage of Gerald's trial. The bake sale raised $3,200."],
      ["Marco Rossi", "Gerald is a good raccoon. He pays in stolen fries. I have testified on his behalf."],
      ["Galrton Fire Dept.", "Station 7 has adopted Gerald as our mascot. He has a tiny helmet."],
      ["Tony Marino", "A raccoon got in my cab at 2 AM and refused to pay. Most respectful passenger all week."],
      ["Sister Mary", "I have prayed for Gerald, the judge, and the public defender. Justice is served."],
      ["Marco Rossi", "Gerald has been acquitted. He celebrated by stealing a meatball."],
      ["Galrton Fire Dept.", "Gerald has a tiny helmet. He has not been issued a badge. He does not need one."],
      ["Tony Marino", "I drove Gerald to the courthouse. He got out and walked in like he owned the place."],
    ],
  },
];

export function LiveRoomsCard({ onOpen }: { onOpen: (room: LiveRoom) => void }) {
  const { t } = useI18n();
  return (
    <section className="rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] overflow-hidden">
      <h2 className="px-4 pt-3 pb-2 text-[19px] font-extrabold tracking-tight">{t("Live on Zeta")}</h2>
      {LIVE_ROOMS.map((room) => (
        <button
          key={room.id}
          type="button"
          onClick={() => onOpen(room)}
          className="w-full px-4 py-2.5 text-left hover:bg-[var(--z-hover)] transition flex items-start gap-3 cursor-pointer"
        >
          <UserAvatar handle={room.host[0]} displayName={room.host[1]} avatarUrl={null} accent={room.host[2]} size="sm" />
          <div className="min-w-0">
            <div className="text-[12px] text-[var(--z-text-muted)] flex items-center gap-1.5">
              <span className="truncate">{t("{name} is hosting", { name: room.host[1] })}</span>
            </div>
            <div className="text-[14px] font-bold leading-snug line-clamp-2">{t(room.title)}</div>
            <div className="mt-0.5 text-[12px] text-[var(--z-accent)] font-semibold flex items-center gap-1.5 tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--z-like)] animate-pulse" />
              {t("LIVE · {count} listening", { count: room.listeners.toLocaleString() })}
            </div>
          </div>
        </button>
      ))}
      <div className="h-2" />
    </section>
  );
}

export function LiveRoomModal({ room, onClose }: { room: LiveRoom; onClose: () => void }) {
  const { t } = useI18n();
  const [shown, setShown] = useState(1);
  const [listeners, setListeners] = useState(room.listeners);
  const [reactions, setReactions] = useState<{ id: number; emoji: string }[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = window.setInterval(() => {
      setShown((n) => n + 1);
      setListeners((n) => Math.max(1, n + randomInt(9) - 3));
    }, 2600);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight, behavior: "smooth" });
  }, [shown]);

  const lines = Array.from({ length: shown }, (_, i) => room.script[i % room.script.length]);
  const speaking = lines[lines.length - 1][0];
  const people = [room.host, ...room.speakers];

  function react(emoji: string) {
    const id = nextId();
    setReactions((r) => [...r, { id, emoji }]);
    window.setTimeout(() => setReactions((r) => r.filter((x) => x.id !== id)), 1600);
  }

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center sm:p-4">
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[480px] rounded-t-3xl sm:rounded-3xl p-5 text-white animate-zeta-in overflow-hidden"
        style={{ background: "linear-gradient(160deg, #4c1d95 0%, #1e1b4b 55%, #0f172a 100%)" }}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/15 text-[11px] font-extrabold tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" /> LIVE
          </span>
          <button type="button" onClick={onClose} aria-label={t("Close")} className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <h2 className="mt-3 text-[21px] font-extrabold leading-tight">{t(room.title)}</h2>
        <p className="mt-1 text-[13px] text-white/70 flex items-center gap-1.5 tabular-nums">
          <Headphones className="w-3.5 h-3.5" /> {t("{count} listening", { count: listeners.toLocaleString() })}
        </p>

        <div className="mt-5 grid grid-cols-4 gap-3">
          {people.map((p, i) => (
            <div key={p[0]} className="flex flex-col items-center text-center">
              <div className={`rounded-full p-0.5 ${speaking === p[1] ? "ring-2 ring-emerald-300" : ""}`}>
                <UserAvatar handle={p[0]} displayName={p[1]} avatarUrl={null} accent={p[2]} size="lg" />
              </div>
              <span className="mt-1.5 text-[11px] font-semibold leading-tight line-clamp-2">{p[1]}</span>
              <span className="text-[10px] text-white/60 flex items-center gap-0.5">
                <Mic className="w-2.5 h-2.5" /> {i === 0 ? t("Host") : t("Speaker")}
              </span>
            </div>
          ))}
        </div>

        <div ref={boxRef} className="mt-5 h-36 overflow-y-auto rounded-2xl bg-black/30 p-3 space-y-2 text-[13px] leading-snug">
          {lines.map(([who, line], i) => (
            <p key={i}>
              <span className="font-bold text-emerald-300">{who}: </span>
              {t(line)}
            </p>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex gap-1.5">
            {["💯", "😂", "👏", "😬", "💜"].map((e) => (
              <button key={e} type="button" onClick={() => react(e)} className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-[17px] cursor-pointer">
                {e}
              </button>
            ))}
          </div>
          <button type="button" onClick={onClose} className="px-4 h-9 rounded-full bg-white/10 hover:bg-white/20 text-rose-300 font-bold text-[13px] cursor-pointer">
            {t("Leave")}
          </button>
        </div>

        {reactions.map((r) => (
          <span key={r.id} className="absolute bottom-16 left-10 text-3xl animate-bounce pointer-events-none">
            {r.emoji}
          </span>
        ))}
      </div>
    </div>
  );
}

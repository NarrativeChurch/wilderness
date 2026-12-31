/* Intentional Wilderness — site logic. Plain JavaScript, no build step. */
(function () {
  "use strict";

  var DAYS = window.IW_DAYS || [];
  var DISC = window.IW_DISCIPLINES || [];
  var MEETING = window.IW_MEETING || [];
  var GROUP = window.IW_GROUP || {};

  var WEEK_THEMES = [
    "The Prefaces & the 1st Commandment",
    "The 2nd & 3rd Commandments",
    "The 4th Commandment",
    "The 5th–7th Commandments",
    "The 8th–10th Commandments",
    "The Creed",
    "The Lord's Prayer: Petitions 1–3",
    "The Lord's Prayer: Petitions 4–7",
    "Holy Baptism",
    "The Sacrament of the Altar"
  ];

  var ITEMS = [
    { id: "morning", label: "Morning Prayer" },
    { id: "reading", label: "Today's reading", hint: "Scripture and Large Catechism" },
    { id: "prayer", label: "Prayer time", hint: "20 minutes or more" },
    { id: "tentwo", label: "The 10:02 prayer", hint: "Luke 10:2, at 10:02 a.m." },
    { id: "evening", label: "Evening examen & Prayer" },
    { id: "checkin", label: "Check-in with my partner" },
    { id: "service", label: "Act of service" },
    { id: "cold", label: "Cold shower" },
    { id: "sleep", label: "7+ hours of sleep" },
    { id: "exercise", label: "Exercise", hint: "3 times a week" },
    { id: "abstain", label: "Kept my abstentions", hint: "No alcohol, sweets, snacks, screens or unneeded purchases" },
    { id: "fast", label: "Kept the fast", hint: "Fast days only", fastOnly: true }
  ];


  /* Luther's Morning and Evening Prayers (Small Catechism, 1529), with the Creed and the Lord's Prayer. */
  var DEVOTION = {
    morningRubric: "When you get up, make the sign of the holy cross and say: In the name of the Father and of the Son and of the Holy Spirit. Amen. Then, kneeling or standing, say the Creed and the Lord's Prayer, and this little prayer:",
    morningPrayer: "I thank You, my heavenly Father, through Jesus Christ, Your dear Son, that You have kept me this night from all harm and danger; and I pray that You would keep me this day also from sin and every evil, that all my doings and life may please You. For into Your hands I commend myself, my body and soul, and all things. Let Your holy angel be with me, that the evil foe may have no power over me. Amen.",
    morningSend: "Then go joyfully to your work, singing a hymn or whatever your devotion suggests.",
    eveningRubric: "When you go to bed, make the sign of the holy cross and say: In the name of the Father and of the Son and of the Holy Spirit. Amen. Then, kneeling or standing, say the Creed and the Lord's Prayer, and this little prayer:",
    eveningPrayer: "I thank You, my heavenly Father, through Jesus Christ, Your dear Son, that You have graciously kept me this day; and I pray that You would forgive me all my sins where I have done wrong, and graciously keep me this night. For into Your hands I commend myself, my body and soul, and all things. Let Your holy angel be with me, that the evil foe may have no power over me. Amen.",
    eveningSend: "Then go to sleep at once and in good cheer.",
    tenTwo: "And he said to them, \u201cThe harvest is plentiful, but the laborers are few. Therefore pray earnestly to the Lord of the harvest to send out laborers into his harvest.\u201d",
    tenTwoRef: "Luke 10:2 (ESV)",
    eveningShortRubric: "Kneeling or standing, say the Creed and the Lord's Prayer, then this little prayer:",
    examen: {
      still: "Find a quiet place. Make the sign of the cross and say: In the name of the Father and of the Son and of the Holy Spirit. Amen. Ask the Holy Spirit to show you this day truthfully, as God sees it.",
      thanks: "Walk back through the day from morning to now. Name two or three gifts God gave you: people, provision, work, rest, a word from Scripture. Thank Him for each one.",
      repent: "Where did you fall short today, in thought, word or deed, as husband, father, son, worker or brother? Name it plainly to God. Then hear His promise:",
      promise: "If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.",
      promiseRef: "1 John 1:9 (KJV)",
      ahead: "What will you need God's help with tomorrow? Whom will you serve? Place it all in His hands."
    },
    creed: "I believe in God, the Father Almighty, maker of heaven and earth. And in Jesus Christ, His only Son, our Lord, who was conceived by the Holy Spirit, born of the virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried. He descended into hell. The third day He rose again from the dead. He ascended into heaven and sits at the right hand of God the Father Almighty. From thence He will come to judge the living and the dead. I believe in the Holy Spirit, the holy Christian Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and the life everlasting. Amen.",
    lordsPrayer: "Our Father who art in heaven, hallowed be Thy name, Thy kingdom come, Thy will be done on earth as it is in heaven; give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. For Thine is the kingdom and the power and the glory forever and ever. Amen.",
    prayerPrompts: [
      "Give thanks for what God showed you in today's Scripture and catechism reading.",
      "Pray for each brother in your group by name, and for your check-in partner.",
      "Pray for your household, your work and your neighbor, and ask for a chance to serve today.",
      "Close with the Lord's Prayer."
    ],
    // Evening questions: rooted, equipped, sent (Narrative's vision).
    eveningQuestions: [
      "How did Jesus root you in his story today?",
      "How did the Spirit equip you today?",
      "Where did the Father send you today?"
    ]
  };

  var STORE_KEY = "iw-checklist-v1";

  /* ---------- helpers ---------- */

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
        var v = attrs[k];
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") n.className = v;
        else if (k === "text") n.textContent = v;
        else n.setAttribute(k, v === true ? "" : v);
      }
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === "") return;
      n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return n;
  }

  function parseDate(iso) {
    var p = iso.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2], 12);
  }

  function longDate(iso) {
    return parseDate(iso).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  }

  function shortDate(iso) {
    return parseDate(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function todayISO() {
    if (window.IW_DEMO_DATE) return window.IW_DEMO_DATE;
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function todayIndex() {
    var t = todayISO();
    for (var i = 0; i < DAYS.length; i++) if (DAYS[i].date === t) return i;
    if (DAYS.length && t < DAYS[0].date) return -1;      // before the program
    return DAYS.length;                                   // after the program
  }

  function daysUntilStart() {
    var start = parseDate(DAYS[0].date);
    var now = parseDate(todayISO());
    return Math.round((start - now) / 86400000);
  }

  function seasonClass(season) {
    return "season season-" + season.toLowerCase().replace(/\s+/g, "-");
  }

  function readingLabel(r) {
    return r.replace(/^LC\s+/, "");
  }

  function isFastDay(day) {
    return day.fast === "Fast" || day.fast === "Strict fast";
  }

  function itemsFor(day) {
    return ITEMS.filter(function (it) { return !it.fastOnly || isFastDay(day); });
  }

  function fastNote(day) {
    if (day.fast === "Strict fast") return "Strict fast: keep the stricter fast your group agreed on.";
    if (day.fast === "Fast") return "Fast day: one full meal and two small meals that together don't equal a full one. No meat.";
    if (day.fast === "Feast") return "Feast day: you may relax one discipline of your choice. Never prayer, the Divine Service or service.";
    return "";
  }

  /* ---------- storage (private to this browser) ---------- */

  var storageOK = true;
  function load() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) || {} : {};
    } catch (e) { storageOK = false; return memory; }
  }
  var memory = {};
  function save(data) {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(data)); }
    catch (e) { storageOK = false; memory = data; }
  }
  function checksFor(dayNum) {
    var d = load()[String(dayNum)];
    return Array.isArray(d) ? d : [];
  }
  function setCheck(dayNum, id, on) {
    var data = load();
    var list = Array.isArray(data[dayNum]) ? data[dayNum] : [];
    list = list.filter(function (x) { return x !== id; });
    if (on) list.push(id);
    data[dayNum] = list;
    save(data);
    var A = window.IWAuth;
    if (A && A.user) A.pushChecks(data);
  }

  function signedIn() { return !!(window.IWAuth && window.IWAuth.user); }

  function savedNote() {
    if (signedIn()) return ["Saved to your account, so it follows you to any device where you sign in. Only you can see it. "];
    var A = window.IWAuth;
    if (A && A.enabled) return ["Saved only in this browser. ", el("a", { href: "account.html", text: "Sign in" }), " to keep it on all your devices. "];
    return ["Saved only in this browser. Nobody else can see it. "];
  }

  /* When a man signs in: the first time on this device, combine this device's ticks
     with his account's; after that, his account is the source of truth. */
  var SYNCED_KEY = "iw-synced-uid";
  function syncFromAccount() {
    var A = window.IWAuth;
    if (!A || !A.user || !A.remoteChecks) return;
    var uid = A.user.uid, firstTime = true;
    try { firstTime = window.localStorage.getItem(SYNCED_KEY) !== uid; } catch (e) {}
    var remote = A.remoteChecks, merged = {};
    if (firstTime) {
      var local = load();
      Object.keys(local).concat(Object.keys(remote)).forEach(function (k) {
        var set = {};
        (Array.isArray(local[k]) ? local[k] : []).concat(Array.isArray(remote[k]) ? remote[k] : []).forEach(function (x) { set[x] = 1; });
        merged[k] = Object.keys(set);
      });
      A.pushChecks(merged);
      try { window.localStorage.setItem(SYNCED_KEY, uid); } catch (e) {}
    } else {
      merged = remote;
    }
    save(merged);
  }

  function clearDeviceCopy() {
    save({});
    try { window.localStorage.removeItem(SYNCED_KEY); } catch (e) {}
  }

  /* ---------- shared UI ---------- */

  function checklist(day, onChange) {
    var done = checksFor(day.day);
    var ul = el("ul", { class: "checklist" });
    itemsFor(day).forEach(function (it) {
      var id = "c-" + day.day + "-" + it.id;
      var input = el("input", { type: "checkbox", id: id });
      input.checked = done.indexOf(it.id) !== -1;
      input.addEventListener("change", function () {
        setCheck(day.day, it.id, input.checked);
        if (onChange) onChange();
      });
      ul.appendChild(el("li", null, [
        el("label", { class: "check", for: id }, [
          input,
          el("span", { class: "check-label" }, [it.label, it.hint ? el("small", { text: it.hint }) : null])
        ])
      ]));
    });
    return ul;
  }

  function countLine(day) {
    var n = checksFor(day.day).filter(function (id) {
      return itemsFor(day).some(function (it) { return it.id === id; });
    }).length;
    return el("p", { class: "small muted" }, [el("span", { class: "count", text: n + " of " + itemsFor(day).length }), " done today"]);
  }

  function storageNotice() {
    return storageOK ? null : el("p", { class: "notice" }, [
      "This browser isn't letting the site save your checklist (private browsing can do this). Your ticks will last until you close the page."
    ]);
  }

  function contours() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "contours");
    svg.setAttribute("viewBox", "0 0 320 320");
    svg.setAttribute("aria-hidden", "true");
    [48, 96, 144, 192, 240].forEach(function (r) {
      var c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", "320"); c.setAttribute("cy", "320"); c.setAttribute("r", String(r));
      svg.appendChild(c);
    });
    return svg;
  }


  function creedAndPrayer() {
    return el("div", { class: "texts" }, [
      el("details", null, [el("summary", { text: "The Apostles' Creed" }), el("p", { class: "prayer", text: DEVOTION.creed })]),
      el("details", null, [el("summary", { text: "The Lord's Prayer" }), el("p", { class: "prayer", text: DEVOTION.lordsPrayer })])
    ]);
  }

  function step(title, body) {
    return el("li", { class: "step" }, [el("h3", { text: title })].concat(body));
  }

  function morningSection(day, review) {
    var scriptureNote = /\(/.test(day.scripture) ? el("p", { class: "muted small", text: day.scripture.match(/\((.*)\)/)[1] }) : null;
    return el("section", { class: "office", id: "morning" }, [
      el("div", { class: "section-head" }, [el("p", { class: "eyebrow", text: "Morning" }), el("h2", { text: "Begin the day" })]),
      el("ol", { class: "steps" }, [
        step("Luther's Morning Prayer", [
          el("p", { class: "small muted", text: DEVOTION.morningRubric }),
          creedAndPrayer(),
          el("p", { class: "prayer", text: DEVOTION.morningPrayer })
        ]),
        step("Scripture", [el("p", { class: "reading", text: day.scripture.replace(/\s*\(.*\)$/, "") }), scriptureNote]),
        step("Large Catechism", [
          el("p", { class: "reading", text: review ? "Review the week's reading" : readingLabel(day.reading) }),
          review ? el("p", { class: "muted small", text: "Look back over this week: " + WEEK_THEMES[day.week - 1] + ". Bring one sentence that stuck with you to your group." }) : null
        ]),
        step("Prayer", [
          el("ul", { class: "prompts" }, DEVOTION.prayerPrompts.map(function (t) { return el("li", { text: t }); })),
          el("p", { class: "small muted", text: DEVOTION.morningSend })
        ])
      ])
    ]);
  }

  function middaySection() {
    return el("section", { class: "office office-midday", id: "midday" }, [
      el("div", { class: "section-head" }, [el("p", { class: "eyebrow", text: "At 10:02 a.m." }), el("h2", { text: "The 10:02 prayer" })]),
      el("p", { class: "prayer", text: DEVOTION.tenTwo }),
      el("p", { class: "small muted", text: DEVOTION.tenTwoRef }),
      el("p", { text: "When your alarm goes off, stop and pray: ask the Lord of the harvest to send workers into His harvest, and to send you into yours today." })
    ]);
  }

  function eveningSection(day) {
    var x = DEVOTION.examen;
    return el("section", { class: "office", id: "evening" }, [
      el("div", { class: "section-head" }, [
        el("p", { class: "eyebrow", text: "Evening" }),
        el("h2", { text: "End the day" }),
        el("p", { class: "muted small", text: "A Psalm and an examen of the day, then Luther's Evening Prayer. About 15 minutes." })
      ]),
      el("ol", { class: "steps" }, [
        step("Be still before God", [el("p", { text: x.still })]),
        day.psalm ? step("Pray the Psalm", [
          el("p", { class: "reading", text: day.psalm }),
          el("p", { class: "small muted", text: "Pray it slowly, aloud if you can. Let God's own words lead you into the rest of the evening." })
        ]) : null,
        step("Give thanks", [el("p", { text: x.thanks })]),
        step("Review the day", [
          el("ol", { class: "questions" }, DEVOTION.eveningQuestions.map(function (t) { return el("li", { text: t }); }))
        ]),
        step("Confess and receive forgiveness", [
          el("p", { text: x.repent }),
          el("p", { class: "prayer", text: x.promise }),
          el("p", { class: "small muted", text: x.promiseRef })
        ]),
        step("Look toward tomorrow", [el("p", { text: x.ahead })]),
        step("Luther's Evening Prayer", [
          el("p", { class: "small muted", text: DEVOTION.eveningShortRubric }),
          creedAndPrayer(),
          el("p", { class: "prayer", text: DEVOTION.eveningPrayer }),
          el("p", { class: "small muted", text: DEVOTION.eveningSend })
        ])
      ])
    ]);
  }

  /* ---------- Today page ---------- */

  function renderToday(root) {
    var params = new URLSearchParams(window.location.search);
    var asked = parseInt(params.get("day"), 10);
    var ti = todayIndex();
    var idx;
    if (asked >= 1 && asked <= DAYS.length) idx = asked - 1;
    else if (ti >= 0 && ti < DAYS.length) idx = ti;

    var preview = false;
    if (idx === undefined && ti < 0) { idx = 0; preview = true; }
    if (idx === undefined) return renderAfter(root);

    var day = DAYS[idx];
    var isToday = idx === ti;
    document.title = "Day " + day.day + " · Intentional Wilderness";

    var hero = el("div", { class: "hero" }, [
      contours(),
      preview ? el("p", { class: "small", style: "margin:0 0 16px", text: "Intentional Wilderness begins " + longDate(DAYS[0].date) + ". Here is what Day 1 looks like." }) : null,
      el("p", { class: "day-number", text: (isToday ? "Today · " : "") + "Day " + day.day + " of 70" }),
      el("h1", { text: day.churchYear || day.weekday }),
      el("p", { class: "lede", text: longDate(day.date) + " · Week " + day.week + ": " + WEEK_THEMES[day.week - 1] }),
      el("div", { class: "meta" }, [
        el("span", { class: seasonClass(day.season), text: day.season }),
        day.fast ? el("span", { class: "tag " + (day.fast === "Feast" ? "tag-feast" : day.fast === "Fast" ? "tag-fast" : "tag-strict"), text: day.fast }) : null
      ]),
      fastNote(day) ? el("p", { class: "small", text: fastNote(day) }) : null,
      day.note ? el("p", { class: "small muted", text: day.note }) : null,
      el("div", { class: "progress", "aria-label": "Day " + day.day + " of 70" }, [
        el("div", { class: "progress-bar" }, [el("span", { style: "width:" + (day.day / 70 * 100).toFixed(1) + "%" })])
      ])
    ]);

    var review = /^Review/.test(day.reading);
    var morning = morningSection(day, review);
    var midday = middaySection();
    var evening = eveningSection(day);

    var countHolder = el("div");
    function refreshCount() { countHolder.replaceChildren(countLine(day)); }
    refreshCount();
    var checks = el("section", null, [
      el("div", { class: "section-head" }, [
        el("h2", { text: isToday ? "Today's checklist" : "Checklist for Day " + day.day }),
        countHolder
      ]),
      el("div", { class: "card" }, [checklist(day, refreshCount)]),
      storageNotice(),
      el("p", { class: "small muted" }, savedNote().concat([el("a", { href: "checklist.html", text: "See all 70 days" }), "."]))
    ]);

    var prev = idx > 0 ? DAYS[idx - 1] : null;
    var next = idx < DAYS.length - 1 ? DAYS[idx + 1] : null;
    var nav = el("nav", { class: "day-nav", "aria-label": "Other days" }, [
      el("a", { class: "btn", href: prev ? "today.html?day=" + prev.day : "#", "aria-disabled": prev ? null : "true" }, ["← ", prev ? "Day " + prev.day : "Day 1"]),
      !isToday && ti >= 0 && ti < DAYS.length ? el("a", { class: "btn btn-primary", href: "today.html", text: "Today" }) : null,
      el("a", { class: "btn", href: next ? "today.html?day=" + next.day : "#", "aria-disabled": next ? null : "true" }, [next ? "Day " + next.day : "Day 70", " →"])
    ]);

    root.replaceChildren(hero, morning, midday, evening, checks, nav);
  }

  var RHYTHM = [
    { when: "Every morning", title: "Begin the day", text: "Luther's Morning Prayer, the day's Scripture, a reading from Luther's Large Catechism, and prayer for your brothers, your household and your work." },
    { when: "Through the day", title: "Keep the disciplines", text: "The 10:02 prayer from Luke 10:2. Fasting on Wednesdays and Fridays, cold showers, sleep, exercise and simple abstentions. Serve someone at home and at work." },
    { when: "Every evening", title: "End the day", text: "Be still, pray the day's Psalm, give thanks, ask three questions, confess and receive forgiveness, look to tomorrow. Then Luther's Evening Prayer." },
    { when: "Every Sunday", title: "Gather", text: "The Divine Service, then about an hour with your brothers: the week's catechism reading, honest check-in, consolation and prayer." }
  ];

  function renderHome(root) {
    var ti = todayIndex();
    var first = DAYS[0], last = DAYS[DAYS.length - 1];
    var status;
    if (ti < 0) {
      var n = daysUntilStart();
      status = n === 1 ? "Begins tomorrow" : "Begins in " + n + " days";
    } else if (ti < DAYS.length) {
      status = "Today is Day " + DAYS[ti].day + " of 70";
    } else {
      status = "Christ is risen";
    }

    var hero = el("div", { class: "hero" }, [
      contours(),
      el("p", { class: "eyebrow", text: "Narrative Church · Men" }),
      el("h1", { class: "display", text: "Intentional Wilderness" }),
      el("p", { class: "lede", text: "Seventy days from the wilderness to the empty tomb: prayer, discipline, brotherhood and service, reading Scripture alongside Luther's Large Catechism." }),
      el("p", { class: "day-number", style: "margin-top:24px", text: status }),
      el("p", { class: "small", text: longDate(first.date) + " to Easter Sunday, " + longDate(last.date).replace(/^Sunday, /, "") }),
      el("div", { class: "cta" }, [
        el("a", { class: "btn btn-primary btn-lg", href: "today.html", text: "Today's Disciplines" })
      ])
    ]);

    var WHY_REFS = ["Matthew 4:1–2", "Mark 1:35", "Mark 6:31", "Luke 5:16", "Luke 6:12"];
    var why = el("section", { class: "why" }, [
      el("div", { class: "section-head" }, [
        el("h2", { text: "Why an intentional wilderness?" })
      ]),
      el("div", { class: "why-body" }, [
        el("p", null, ["Jesus made time to withdraw, to pray and to recharge. Often that meant going out into the wilderness ("].concat(
          WHY_REFS.reduce(function (acc, r, i) {
            if (i) acc.push("; ");
            acc.push(el("a", { href: "https://www.biblegateway.com/passage/?search=" + encodeURIComponent(r.replace("–", "-")) + "&version=ESV", target: "_blank", rel: "noopener", text: r }));
            return acc;
          }, []),
          [")."]
        )),
        el("p", { text: "During these 70 days we want to imitate our Savior. Removing certain distractions and adding disciplines is about becoming more aware of how God's Word and His Spirit are already active in our lives." }),
        el("p", { class: "why-close", text: "Stepping into the wilderness is about seeing how Jesus is already working in our lives." })
      ])
    ]);

    var how = el("section", null, [
      el("div", { class: "section-head" }, [
        el("h2", { text: "How it works" }),
        el("p", { class: "muted", text: "Each day has the same simple rhythm. The Today page walks you through it, step by step." }),
        el("p", { class: "muted", text: "All readings from Scripture and the Catechisms are listed here, but we ask that you use your physical Bible and purchase a copy of Luther's Large and Small Catechisms. Also, have a journal ready for your prayer times to keep track of prayer and the daily questions." })
      ]),
      el("ol", { class: "rhythm" }, RHYTHM.map(function (r) {
        return el("li", { class: "card" }, [
          el("p", { class: "eyebrow", text: r.when }),
          el("h3", { text: r.title }),
          el("p", { class: "small muted", text: r.text })
        ]);
      })),
      el("div", { class: "cta", style: "margin-top:20px" }, [
        el("a", { class: "btn", href: "https://www.amazon.com/dp/0758665350", target: "_blank", rel: "noopener", text: "Buy Luther's Large Catechism" })
      ])
    ]);

    var pillars = el("section", null, [
      el("div", { class: "section-head" }, [
        el("h2", { text: "Four pillars" }),
        el("p", { class: "muted", text: "These are training and gifts, not a way to earn God's favor. Christ has already done that." })
      ]),
      el("div", { class: "pillars" }, PILLARS.map(function (p) {
        return el("a", { class: "card pillar-link", href: "disciplines.html#" + p.name.toLowerCase() }, [
          el("h3", null, [el("span", { class: "pillar-dot " + p.cls, "aria-hidden": "true" }), p.name]),
          el("p", { class: "small muted", text: p.blurb })
        ]);
      }))
    ]);

    var go = el("section", { class: "cta-band" }, [
      el("h2", { text: "Ready for today?" }),
      el("div", { class: "day-nav" }, [
        el("a", { class: "btn btn-primary btn-lg", href: "today.html", text: "Today's Disciplines" }),
        el("a", { class: "btn", href: "calendar.html", text: "See the calendar" })
      ])
    ]);

    root.replaceChildren(hero, why, how, pillars, go);
  }

  function renderAfter(root) {
    root.replaceChildren(
      el("div", { class: "hero" }, [
        contours(),
        el("p", { class: "eyebrow", text: "Easter" }),
        el("h1", { class: "display", text: "Christ is risen." }),
        el("p", { class: "lede", text: "He is risen indeed. Thank you for walking these seventy days together, brothers." }),
        el("div", { class: "day-nav" }, [
          el("a", { class: "btn btn-primary", href: "checklist.html", text: "Look back at your 70 days" }),
          el("a", { class: "btn", href: "calendar.html", text: "See the calendar" })
        ])
      ])
    );
  }

  /* ---------- Calendar page ---------- */

  function renderCalendar(root) {
    var ti = todayIndex();
    var frag = [];
    for (var w = 1; w <= 10; w++) {
      var list = el("ul", { class: "days" });
      DAYS.filter(function (d) { return d.week === w; }).forEach(function (d) {
        var done = checksFor(d.day).length;
        var tags = el("div", { class: "tags" }, [
          el("span", { class: seasonClass(d.season), text: d.season }),
          d.fast ? el("span", { class: "tag " + (d.fast === "Feast" ? "tag-feast" : "tag-fast"), text: d.fast }) : null,
          done ? el("span", { class: "small done-mark", text: "✓ " + done + " done" }) : null
        ]);
        var li = el("li", { class: d.day - 1 === ti ? "is-today" : null }, [
          el("a", { class: "day-row", href: "today.html?day=" + d.day }, [
            el("span", { class: "num" }, [String(d.day), el("small", { text: shortDate(d.date) })]),
            el("span", null, [
              el("span", { class: "title", text: (d.churchYear || d.weekday) + (d.day - 1 === ti ? " · Today" : "") }),
              el("span", { class: "lines", style: "display:block" }, [d.scripture + " · " + readingLabel(d.reading)]),
              tags
            ])
          ])
        ]);
        list.appendChild(li);
      });
      var first = DAYS[(w - 1) * 7], last = DAYS[w * 7 - 1];
      frag.push(el("section", { class: "week", id: "week-" + w }, [
        el("p", { class: "eyebrow", text: "Week " + w + " · " + shortDate(first.date) + " – " + shortDate(last.date) }),
        el("h2", { text: WEEK_THEMES[w - 1] }),
        list
      ]));
    }
    root.replaceChildren.apply(root, frag);
  }

  /* ---------- Disciplines page ---------- */

  var PILLARS = [
    { name: "Prayer", cls: "p-prayer", blurb: "Morning and evening with Luther's prayers, daily reading, and the Divine Service every Sunday." },
    { name: "Discipline", cls: "p-discipline", blurb: "Fasting and simple abstentions: fine outward training that earns nothing and frees much." },
    { name: "Fraternity", cls: "p-fraternity", blurb: "A weekly meeting and a daily check-in partner. Brothers carry each other." },
    { name: "Service", cls: "p-service", blurb: "Serving your household, your work, your congregation and your neighbor." }
  ];

  function renderDisciplines(root) {
    var pillarCards = el("div", { class: "pillars" }, PILLARS.map(function (p) {
      return el("div", { class: "card" }, [
        el("h3", null, [el("span", { class: "pillar-dot " + p.cls, "aria-hidden": "true" }), p.name]),
        el("p", { class: "small muted", text: p.blurb })
      ]);
    }));

    var sections = PILLARS.map(function (p) {
      var items = DISC.filter(function (d) { return d.pillar === p.name; });
      return el("section", { id: p.name.toLowerCase() }, [
        el("div", { class: "section-head" }, [el("h2", null, [el("span", { class: "pillar-dot " + p.cls, "aria-hidden": "true" }), p.name])]),
        el("ul", { class: "disc-list" }, items.map(function (d) {
          return el("li", null, [
            el("h3", { text: d.name }),
            el("p", { class: "when", text: d.when }),
            el("p", { text: d.what }),
            el("p", { class: "why", text: d.why })
          ]);
        }))
      ]);
    });

    var total = MEETING.reduce(function (s, m) { return s + m.minutes; }, 0);
    var table = el("table", { class: "meeting" }, [
      el("thead", null, [el("tr", null, [el("th", { scope: "col", text: "Step" }), el("th", { scope: "col", text: "Min" }), el("th", { scope: "col", text: "What happens" }), el("th", { scope: "col", class: "notes", text: "Notes" })])]),
      el("tbody", null, MEETING.map(function (m) {
        return el("tr", null, [el("th", { scope: "row", text: m.step }), el("td", { class: "min", text: String(m.minutes) }), el("td", { text: m.what }), el("td", { class: "notes muted", text: m.notes })]);
      }).concat([el("tr", null, [el("th", { scope: "row", text: "Total" }), el("td", { class: "min", text: String(total) }), el("td"), el("td", { class: "notes" })])]))
    ]);

    var details = [];
    if (GROUP.meeting) details.push(el("p", null, [el("strong", { text: "When and where: " }), GROUP.meeting]));
    if (GROUP.contact || GROUP.email) {
      var q = [el("strong", { text: "Questions: " })];
      if (GROUP.contact) q.push(GROUP.contact);
      if (GROUP.email) {
        if (GROUP.contact) q.push(" · ");
        q.push(el("a", { href: "mailto:" + GROUP.email, text: GROUP.email }));
      }
      details.push(el("p", null, q));
    }

    var meetingSection = el("section", { id: "meeting" }, [
      el("div", { class: "section-head" }, [
        el("p", { class: "eyebrow", text: "Every Sunday" }),
        el("h2", { text: "The weekly meeting" }),
        el("p", { class: "muted", text: "About " + total + " minutes together." })
      ]),
      details.length ? el("div", { class: "card", style: "margin-bottom:16px" }, details) : null,
      table
    ]);

    root.replaceChildren.apply(root, [el("section", null, [pillarCards])].concat(sections, [meetingSection]));
  }

  /* ---------- Checklist page ---------- */

  function renderChecklist(root) {
    var ti = todayIndex();
    var parts = [];

    if (ti >= 0 && ti < DAYS.length) {
      var day = DAYS[ti];
      var countHolder = el("div");
      var grid = el("div");
      var refresh = function () { countHolder.replaceChildren(countLine(day)); grid.replaceChildren(trackerGrid(ti)); };
      parts.push(el("section", null, [
        el("div", { class: "section-head" }, [el("h2", { text: "Today · Day " + day.day }), countHolder]),
        el("div", { class: "card" }, [checklist(day, refresh)])
      ]));
      parts.push(el("section", null, [el("div", { class: "section-head" }, [el("h2", { text: "All 70 days" })]), grid]));
      countHolder.replaceChildren(countLine(day));
      grid.replaceChildren(trackerGrid(ti));
    } else {
      parts.push(el("p", { class: "notice", text: ti < 0
        ? "Your checklist opens on Day 1, " + longDate(DAYS[0].date) + ". Until then, you can look ahead below."
        : "The seventy days are complete. Here is your record." }));
      parts.push(el("section", null, [trackerGrid(ti)]));
    }

    parts.push(storageNotice());

    var clear = el("button", { class: "btn", type: "button", text: "Clear my checklist" });
    var armed = false;
    clear.addEventListener("click", function () {
      if (!armed) {
        armed = true;
        clear.textContent = "Tap again to clear every tick on this device";
        setTimeout(function () { armed = false; clear.textContent = "Clear my checklist"; }, 5000);
        return;
      }
      save({});
      renderChecklist(root);
    });
    parts.push(el("section", null, [
      el("p", { class: "small muted" }, signedIn()
        ? ["Your checklist is saved to your account and follows you to any device where you sign in. Only you can see it."]
        : savedNote().concat(["Using a different phone or browser starts a fresh checklist."])),
      el("div", { style: "margin-top:12px" }, [clear])
    ]));

    root.replaceChildren.apply(root, parts.filter(Boolean));
  }

  function trackerGrid(ti) {
    var short = { morning: "AM", reading: "Read", prayer: "Pray", tentwo: "10:02", evening: "PM", checkin: "Partner", service: "Serve", cold: "Cold", sleep: "Sleep", exercise: "Move", abstain: "Abstain", fast: "Fast" };
    var head = el("tr", null, [el("th", { scope: "col", text: "Day" })].concat(ITEMS.map(function (it) {
      return el("th", { scope: "col", title: it.label, text: short[it.id] });
    })));
    var body = el("tbody");
    DAYS.forEach(function (d, i) {
      var done = checksFor(d.day);
      var row = el("tr", { class: i === ti ? "is-today" : null }, [
        el("th", { scope: "row" }, [el("a", { href: "today.html?day=" + d.day, text: d.day + " · " + shortDate(d.date) })])
      ]);
      ITEMS.forEach(function (it) {
        if (it.fastOnly && !isFastDay(d)) { row.appendChild(el("td", { class: "na", text: "–" })); return; }
        var on = done.indexOf(it.id) !== -1;
        row.appendChild(el("td", { class: on ? "on" : null, "aria-label": it.label + (on ? ": done" : ": not done"), text: on ? "✓" : "" }));
      });
      body.appendChild(row);
    });
    return el("div", { class: "tracker-wrap" }, [el("table", { class: "tracker" }, [el("thead", null, [head]), body])]);
  }


  /* ---------- Account page ---------- */

  var accountView = "signin";
  var accountEmail = "", accountName = "";
  var accountMsg = { kind: "", text: "" };

  function field(id, label, type, attrs) {
    var input = el("input", Object.assign({ id: id, name: id, type: type, class: "input" }, attrs || {}));
    return el("div", { class: "field" }, [el("label", { for: id, text: label }), input]);
  }

  function message() {
    if (!accountMsg.text) return null;
    return el("p", { class: "msg msg-" + accountMsg.kind, role: accountMsg.kind === "error" ? "alert" : "status", text: accountMsg.text });
  }

  function busy(form, on) {
    Array.prototype.forEach.call(form.querySelectorAll("button, input"), function (x) { x.disabled = on; });
  }

  function renderAccount(root) {
    var A = window.IWAuth;
    var parts = [];

    if (!A || !A.ready) {
      root.replaceChildren(el("p", { class: "muted", text: "Loading…" }));
      return;
    }
    if (!A.enabled) {
      root.replaceChildren(el("div", { class: "card narrow" }, [
        el("h2", { text: "Sign-in isn't available" }),
        el("p", { class: "muted", text: (A.error ? A.error + " " : "") + "Your checklist still works and is saved on this device." })
      ]));
      return;
    }

    if (A.user) {
      var nameForm = el("form", { class: "form" }, [
        field("name", "Your name", "text", { autocomplete: "name", value: A.displayName || "" }),
        el("button", { class: "btn btn-primary", type: "submit", text: "Save name" })
      ]);
      nameForm.addEventListener("submit", function (e) {
        e.preventDefault();
        busy(nameForm, true);
        A.saveName(nameForm.querySelector("#name").value)
          .then(function () { accountMsg = { kind: "ok", text: "Saved." }; })
          .catch(function (err) { accountMsg = { kind: "error", text: A.friendly(err) }; })
          .then(function () { renderAccount(root); });
      });
      var out = el("button", { class: "btn", type: "button", text: "Sign out" });
      out.addEventListener("click", function () { accountMsg = { kind: "", text: "" }; A.signOut(); });
      parts.push(el("div", { class: "card narrow" }, [
        el("p", { class: "eyebrow", text: "Signed in" }),
        el("h2", { text: A.displayName ? "Welcome, " + A.displayName.split(" ")[0] : "Welcome" }),
        el("p", { class: "muted", text: A.user.email }),
        message(),
        nameForm,
        el("p", { class: "small muted", text: "Your checklist is saved to your account and follows you to any device where you sign in. Only you can see it. Signing out clears it from this device; it stays safe in your account." }),
        el("div", { class: "day-nav" }, [el("a", { class: "btn btn-primary", href: "today.html", text: "Today's Disciplines" }), out])
      ]));
      if (A.error) parts.push(el("p", { class: "notice", text: A.error }));
      root.replaceChildren.apply(root, parts);
      return;
    }

    function switchTo(view) { return function (e) { e.preventDefault(); accountView = view; accountMsg = { kind: "", text: "" }; renderAccount(root); }; }

    var form, heading, intro, links = [];
    if (accountView === "signup") {
      heading = "Create your account";
      intro = "Use any email address. No Google account needed.";
      form = el("form", { class: "form" }, [
        field("name", "Your name", "text", { autocomplete: "name", required: true, value: accountName }),
        field("email", "Email", "email", { autocomplete: "email", required: true, inputmode: "email", value: accountEmail }),
        field("password", "Password (at least 6 characters)", "password", { autocomplete: "new-password", required: true, minlength: "6" }),
        el("button", { class: "btn btn-primary", type: "submit", text: "Create account" })
      ]);
      form.addEventListener("submit", function (e) {
        e.preventDefault(); accountName = form.querySelector("#name").value; accountEmail = form.querySelector("#email").value; busy(form, true);
        A.signUp(form.querySelector("#name").value, form.querySelector("#email").value, form.querySelector("#password").value)
          .catch(function (err) { accountMsg = { kind: "error", text: A.friendly(err) }; busy(form, false); renderAccount(root); });
      });
      var l1 = el("a", { href: "#", text: "Sign in" }); l1.addEventListener("click", switchTo("signin"));
      links.push(el("p", { class: "small" }, ["Already have an account? ", l1]));
    } else if (accountView === "reset") {
      heading = "Reset your password";
      intro = "Enter your email and we'll send you a link to choose a new password.";
      form = el("form", { class: "form" }, [
        field("email", "Email", "email", { autocomplete: "email", required: true, inputmode: "email", value: accountEmail }),
        el("button", { class: "btn btn-primary", type: "submit", text: "Send reset link" })
      ]);
      form.addEventListener("submit", function (e) {
        e.preventDefault(); accountEmail = form.querySelector("#email").value; busy(form, true);
        A.resetPassword(form.querySelector("#email").value)
          .then(function () { accountMsg = { kind: "ok", text: "If there's an account for that email, a reset link is on its way. Check your inbox and spam folder." }; })
          .catch(function (err) { accountMsg = { kind: "error", text: A.friendly(err) }; })
          .then(function () { renderAccount(root); });
      });
      var l2 = el("a", { href: "#", text: "Back to sign in" }); l2.addEventListener("click", switchTo("signin"));
      links.push(el("p", { class: "small" }, [l2]));
    } else {
      heading = "Sign in";
      intro = "Sign in to keep your checklist on every device.";
      form = el("form", { class: "form" }, [
        field("email", "Email", "email", { autocomplete: "email", required: true, inputmode: "email", value: accountEmail }),
        field("password", "Password", "password", { autocomplete: "current-password", required: true }),
        el("button", { class: "btn btn-primary", type: "submit", text: "Sign in" })
      ]);
      form.addEventListener("submit", function (e) {
        e.preventDefault(); accountEmail = form.querySelector("#email").value; busy(form, true);
        A.signIn(form.querySelector("#email").value, form.querySelector("#password").value)
          .catch(function (err) { accountMsg = { kind: "error", text: A.friendly(err) }; busy(form, false); renderAccount(root); });
      });
      var l3 = el("a", { href: "#", text: "Forgot your password?" }); l3.addEventListener("click", switchTo("reset"));
      var l4 = el("a", { href: "#", text: "Create an account" }); l4.addEventListener("click", switchTo("signup"));
      links.push(el("p", { class: "small" }, [l3]));
      links.push(el("p", { class: "small" }, ["New here? ", l4]));
    }

    setTimeout(function () {
      if (accountMsg.kind === "error") { var pw = root.querySelector("#password") || root.querySelector("#email"); if (pw) pw.focus(); }
    }, 0);
    root.replaceChildren(el("div", { class: "card narrow" }, [
      el("h2", { text: heading }),
      el("p", { class: "muted", text: intro }),
      message(),
      form
    ].concat(links)));
  }

  /* ---------- footer group details ---------- */

  function renderFooterContact() {
    var slot = document.getElementById("contact");
    if (!slot) return;
    var bits = [];
    if (GROUP.contact) bits.push(GROUP.contact);
    if (GROUP.email) bits.push(el("a", { href: "mailto:" + GROUP.email, text: GROUP.email }));
    if (!bits.length) return;
    slot.replaceChildren.apply(slot, ["Questions? "].concat(bits.reduce(function (acc, b, i) { if (i) acc.push(" · "); acc.push(b); return acc; }, [])));
  }

  /* ---------- boot ---------- */

  function renderPage() {
    var root = document.getElementById("app");
    var page = document.body.getAttribute("data-page");
    if (!root) return;
    if (page === "account") return renderAccount(root);
    if (!DAYS.length) return;
    if (page === "home") renderHome(root);
    else if (page === "today") renderToday(root);
    else if (page === "calendar") renderCalendar(root);
    else if (page === "disciplines") renderDisciplines(root);
    else if (page === "checklist") renderChecklist(root);
  }

  function renderAccountLink() {
    var a = document.getElementById("account-link");
    if (!a) return;
    var A = window.IWAuth;
    if (A && A.user) {
      var first = (A.displayName || A.user.email || "Account").split(/[\s@]/)[0];
      a.textContent = first;
      a.title = "Your account";
    } else {
      a.textContent = "Sign in";
    }
  }

  var lastUid = null;
  document.addEventListener("DOMContentLoaded", function () {
    renderPage();
    renderFooterContact();
    renderAccountLink();
    if (window.IWAuth) {
      window.IWAuth.onChange(function () {
        var A = window.IWAuth;
        var uid = A.user ? A.user.uid : null;
        if (uid && uid !== lastUid) syncFromAccount();
        if (!uid && lastUid) clearDeviceCopy();
        lastUid = uid;
        renderAccountLink();
        renderPage();
      });
    }
  });
})();

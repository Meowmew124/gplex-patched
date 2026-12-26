// ---- "define …": Google's dictionary card, as it was from 2013 to 2016 (gplex-patched) --------
// Google answers "define serendipity" with an AI Overview now; its page no longer carries the
// dictionary entry. The card here is drawn from captures of the real one: closed, two September 2015
// recordings ("define prior", "define search"); opened, two August 2013 article screenshots of
// "fortuitous" with its Origin, Translate and Use over time. 556px wide, the word at 32px, text at
// 13px. It takes the overview's place; if a word isn't in any dictionary, the overview comes back.
//
// A plain word brings it up as well ("serendipity", as "flummox" did in Google's announcement of it),
// but not any word. Google never published its rule. What it has said, in its guidelines for the people
// who grade results (section 24): a dictionary is right when the search likely means "what does it
// mean", as "obsequious" does, and not for "common words that most people ... already understand", like
// "rainbow" or "cafeteria". So here: a dictionary among Google's first three results, and a word that
// books use less than 30 times in a million ("happy" is at 47, "tree" at 54, "literally" at 14).
//
// What's in it is real too: the entries (Oxford's, the ones the old card had), respelling, synonyms
// and translations from Google Translate's dictionary; the recordings behind the speaker, still on
// Google's server; the chart from Google Books' Ngram counts. The syllable dots and the origin come
// from Wiktionary, which also answers for words Google's dictionary doesn't have.
(function ugfDefine2016() {
    "use strict";
    if (window.top !== window.self || !/(^|\.)google\.[a-z.]+$/.test(window.location.hostname) ||
            !/^\/search\/?$/.test(window.location.pathname) || /[?&]gplex=false\b/.test(window.location.search)) {
        return;
    }
    const html = document.documentElement;
    const args = new URLSearchParams(window.location.search);
    const wanted = function(q) {
        q = q.replace(/[\u201c\u201d"?!.]+/g, " ").replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim();
        const forms = [/^define:? (?:the word )?(.+)$/i, /^(?:what(?:'s| is|s) )?(?:the )?(?:definition|meaning) of (?:the word )?(.+)$/i,
            /^what (?:does|do) (?:the word )?(.+?) mean$/i, /^(.+?):? (?:definition|meaning|define)$/i];
        for (let i = 0; i < forms.length; i++) {
            const m = forms[i].exec(q);
            // a word or a short phrase, in letters
            if (m && /^[a-z\u00c0-\u024f][a-z\u00c0-\u024f' -]{0,40}$/i.test(m[1]) && m[1].split(" ").length < 5) {
                return m[1].replace(/^(?:an?|to) (?=\S+$)/i, "").toLowerCase();
            }
        }
        return "";
    };
    const other = args.get("tbm") || args.get("udm") || +args.get("start") > 0;
    const query = (args.get("q") || "").replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
    const asked = other ? "" : wanted(query);
    // nothing but a word, or a phrase short enough to be an entry ("status quo")
    const plain = !other && !asked && /^[a-z\u00c0-\u024f][a-z\u00c0-\u024f' -]{1,30}$/.test(query) && query.split(" ").length < 4 ? query : "";
    const word = asked || plain;
    if (!word) {
        return;
    }
    const DICTIONARIES = /(^|\.)(merriam-webster\.com|dictionary\.com|dictionary\.cambridge\.org|collinsdictionary\.com|vocabulary\.com|wiktionary\.org|oxfordlearnersdictionaries\.com|oed\.com|thefreedictionary\.com|ahdictionary\.com|ldoceonline\.com|yourdictionary\.com|wordreference\.com)$/;
    // how near the top a dictionary is among Google's first three results (0: it isn't)
    const lookedUp = function() {
        return new Promise(function(answer) {
            const t0 = Date.now();
            const look = function() {
                const hosts = [];
                const seen = {};
                document.querySelectorAll("#rso a[href] h3").forEach(function(h) {
                    const a = h.closest("a");
                    if (a.closest("#ugf") || !/^https?:$/.test(a.protocol) || /(^|\.)google\./.test(a.hostname) || seen[a.hostname + a.pathname]) {
                        return;
                    }
                    seen[a.hostname + a.pathname] = true;
                    hosts.push(a.hostname);
                });
                const at = hosts.slice(0, 3).findIndex(function(h) {
                    return DICTIONARIES.test(h);
                });
                if (at > -1) {
                    answer(at + 1);
                } else if (hosts.length > 2 || Date.now() - t0 > 8000) {
                    answer(0);
                } else {
                    setTimeout(look, 100);
                }
            };
            look();
        });
    };

    const el = function(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) {
            e.className = cls;
        }
        if (text !== undefined) {
            e.textContent = text;
        }
        return e;
    };
    const svg = function(tag, attrs, into) {
        const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
        Object.keys(attrs).forEach(function(k) {
            n.setAttribute(k, attrs[k]);
        });
        if (into) {
            into.appendChild(n);
        }
        return n;
    };
    const json = function(url, ms) {
        const stop = new AbortController();
        const t = setTimeout(function() {
            stop.abort();
        }, ms || 6000);
        return fetch(url, { signal: stop.signal, credentials: "omit" }).then(function(r) {
            if (!r.ok) {
                throw new Error(r.status);
            }
            return r.json();
        }).finally(function() {
            clearTimeout(t);
        });
    };
    // (Translate, asked again if the first try gets lost on the way)
    const sure = function(url) {
        return json(url, 2500).catch(function() {
            return new Promise(function(r) {
                setTimeout(r, 250);
            }).then(function() {
                return json(url, 4000);
            });
        });
    };
    const page = function(text) {
        let t = text;
        try {
            if (window.trustedTypes && window.trustedTypes.createPolicy) {
                t = window.trustedTypes.createPolicy("ugf-define", { createHTML: function(s) {
                    return s;
                } }).createHTML(text);
            }
        } catch (e) {}
        return new DOMParser().parseFromString(t, "text/html");
    };

    // ---- the entry ----
    const TRANSLATE = "https://translate.googleapis.com/translate_a/single?client=gtx&dj=1&hl=en&sl=en&q=";
    const WIKI = "https://en.wiktionary.org/w/api.php?action=parse&format=json&formatversion=2&origin=*&redirects=1&page=";
    const google = function(w, again) {
        return sure(TRANSLATE + encodeURIComponent(w) + "&tl=en&dt=md&dt=ss&dt=rm&dt=ex").then(function(d) {
            const defs = (d.definitions || []).filter(function(p) {
                return p.entry && p.entry.length;
            });
            if (!defs.length) {
                return null;
            }
            const base = defs[0].base_form || w;
            // (an inflected form, "mice", "ran": the entry is its base word's)
            if (base.toLowerCase() !== w && !again) {
                return google(base, true).then(function(e) {
                    return e || null;
                });
            }
            const same = {};
            (d.synsets || []).forEach(function(s) {
                (s.entry || []).forEach(function(n) {
                    (same[n.definition_id] = same[n.definition_id] || []).push({ words: n.synonym || [], note: ((n.label_info || {}).register || [])[0] || "" });
                });
            });
            const shown = {};
            (((d.examples || {}).example) || []).forEach(function(x) {
                shown[x.definition_id] = shown[x.definition_id] || x.text;
            });
            const say = (d.sentences || []).filter(function(s) {
                return s.src_translit;
            })[0];
            return { word: base, say: say ? say.src_translit : "", from: "google", parts: defs.map(function(p) {
                return { pos: p.pos || "", senses: p.entry.map(function(n) {
                    return { text: n.gloss || "", example: n.example || shown[n.definition_id] || "", labels: n.label_info || {},
                        same: (same[n.definition_id] || []).sort(function(a, b) {
                            return (a.note ? 1 : 0) - (b.note ? 1 : 0);
                        }) };
                }) };
            }) };
        });
    };
    const wiktionary = function(w) {
        return json("https://en.wiktionary.org/api/rest_v1/page/definition/" + encodeURIComponent(w.replace(/ /g, "_")) + "?redirect=true").then(function(d) {
            const clean = function(s) {
                const p = page(s || "").body;
                p.querySelectorAll("style, script").forEach(function(x) {
                    x.remove();
                });
                return p.textContent.replace(/\s+/g, " ").trim();
            };
            const parts = (d.en || []).map(function(p) {
                return { pos: (p.partOfSpeech || "").toLowerCase(), senses: (p.definitions || []).map(function(n) {
                    return { text: clean(n.definition), example: clean((n.examples || [])[0]), labels: {}, same: [] };
                }).filter(function(s) {
                    return s.text;
                }) };
            }).filter(function(p) {
                return p.senses.length;
            });
            return parts.length ? { word: w, say: "", from: "wiktionary", parts: parts } : null;
        }).catch(function() {
            return null;
        });
    };
    // the word's syllables, when Wiktionary gives them for exactly this spelling
    const syllables = function(w) {
        return json(WIKI + encodeURIComponent(w) + "&prop=wikitext", 2500).then(function(d) {
            const all = d.parse.wikitext;
            const from = all.indexOf("==English==");
            const end = all.slice(from + 11).search(/\n==[^=]/);
            const en = from < 0 ? "" : all.slice(from, end < 0 ? undefined : from + 11 + end);
            const m = /\{\{(?:hyphenation|hyph)\|en\|([^}]*)\}\}/.exec(en);
            const parts = m ? m[1].split("||")[0].split("|").filter(function(p) {
                return p && !/=/.test(p);
            }) : [];
            return parts.join("") === w ? parts.join("\u00b7") : "";
        }).catch(function() {
            return "";
        });
    };

    // ---- the card ----
    const define = function(w) {
        return "/search?q=" + encodeURIComponent("define " + w).replace(/%20/g, "+");
    };
    const tag = function(text) {
        return el("span", "ugf-df-tag", text);
    };
    const labels = function(into, l) {
        [].concat(l.region || [], l.geographic || [], l.subject || []).forEach(function(t) {
            into.append(tag(t), " ");
        });
        [].concat(l.register || []).forEach(function(t) {
            into.append(el("i", "ugf-df-note", t), " ");
        });
    };
    const synonyms = function(groups) {
        const row = el("div", "ugf-df-same");
        row.append(el("i", "", "synonyms:"), " ");
        const box = el("span");
        row.appendChild(box);
        const total = groups.reduce(function(n, g) {
            return n + g.words.length;
        }, 0);
        const fill = function(limit) {
            box.textContent = "";
            let n = 0;
            groups.forEach(function(g) {
                if (n >= limit) {
                    return;
                }
                if (n) {
                    box.append("; ");
                }
                if (g.note) {
                    box.append(el("i", "", g.note), " ");
                }
                g.words.slice(0, limit - n).forEach(function(s, i) {
                    if (i) {
                        box.append(", ");
                    }
                    // (single words led to their own cards, phrases were plain)
                    if (/\s|\(|\//.test(s)) {
                        box.append(s);
                    } else {
                        const a = el("a", "", s);
                        a.href = define(s);
                        box.appendChild(a);
                    }
                    n++;
                });
            });
            if (n < total) {
                const m = el("button", "", "More");
                m.type = "button";
                m.addEventListener("click", function() {
                    fill(total);
                });
                box.append("; ", m);
            }
        };
        fill(total > 14 ? 11 : total);
        return row;
    };
    const sense = function(s) {
        const li = el("li");
        const l = el("div");
        labels(l, s.labels);
        if (l.childNodes.length) {
            li.appendChild(l);
        }
        li.appendChild(el("div", "ugf-df-text", s.text));
        if (s.example) {
            li.appendChild(el("div", "ugf-df-example", "\"" + s.example.replace(/<\/?b>/g, "") + "\""));
        }
        if (s.same.length) {
            li.appendChild(synonyms(s.same));
        }
        return li;
    };
    const speaker = function(into, w) {
        const name = encodeURIComponent(w.replace(/ /g, "_"));
        const from = ["_us_1", "_gb_1"];
        const next = function() {
            const v = from.shift();
            if (!v) {
                return;
            }
            const a = new Audio();
            a.preload = "auto";
            a.addEventListener("error", next, { once: true });
            // (shown once there is a recording to play, as "prior" in 2015 had none)
            a.addEventListener("loadeddata", function() {
                const b = el("button", "ugf-df-speak");
                b.type = "button";
                b.title = "Listen";
                const s = svg("svg", { viewBox: "0 0 24 24", width: 18, height: 18, "aria-hidden": "true" }, b);
                svg("path", { fill: "currentColor", d: "M3 9v6h4l5 5V4L7 9H3zm13.500 3A4.500 4.500 0 0 0 14 7.970v8.050A4.470 4.470 0 0 0 16.500 12zM14 3.230v2.060a7 7 0 0 1 0 13.420v2.060a9 9 0 0 0 0-17.540z" }, s);
                b.addEventListener("click", function() {
                    a.currentTime = 0;
                    a.play();
                });
                into.appendChild(b);
            }, { once: true });
            a.src = "https://ssl.gstatic.com/dictionary/static/sounds/oxford/" + name + "-" + "-" + v + ".mp3";
        };
        next();
    };

    // ---- opened: origin, translations, use over time ----
    const section = function(card, title) {
        const s = el("div", "ugf-df-part");
        s.appendChild(el("h3", "", title));
        s.style.display = "none";
        card.appendChild(s);
        return s;
    };
    const origin = function(s, w) {
        return json(WIKI + encodeURIComponent(w) + "&prop=text&disabletoc=1", 9000).then(function(d) {
            const doc = page(d.parse.text);
            const heads = [].slice.call(doc.querySelectorAll("h2, h3, h4, h5"));
            let en = false;
            const h = heads.filter(function(x) {
                if (x.tagName === "H2") {
                    en = x.id === "English" || !!x.querySelector("#English");
                }
                return en && /^Etymology/.test(x.textContent.trim());
            })[0];
            const text = [];
            let n = h && (h.closest(".mw-heading") || h).nextElementSibling;
            while (n && !/mw-heading/.test(n.className) && !/^H\d$/.test(n.tagName)) {
                if (n.tagName === "P") {
                    n.querySelectorAll("style, sup, .error").forEach(function(x) {
                        x.remove();
                    });
                    if (n.textContent.trim()) {
                        text.push(n);
                    }
                }
                n = n.nextElementSibling;
            }
            if (!text.length) {
                return;
            }
            // the chain of words it came through: each "from" that names one in another language
            const chain = [];
            const p = text[0];
            const between = function(a, b) {
                const r = doc.createRange();
                a ? r.setStartAfter(a) : r.setStart(p, 0);
                b ? r.setEndBefore(b) : r.setEnd(p, p.childNodes.length);
                return r;
            };
            const names = [].slice.call(p.querySelectorAll(".mention"));
            let broken = false;
            names.forEach(function(m, i) {
                const lead = between(names[i - 1], m).toString();
                const lang = m.getAttribute("lang") || "";
                if (broken || lang === "en" || !/\bfrom\b|^\s*(Inherited|Borrowed|Learned)/i.test(lead) || /\+/.test(lead) || /compare|cognate|see also|related/i.test(lead)) {
                    broken = broken || chain.length > 0 || /\+/.test(lead);
                    return;
                }
                let of = "";
                try {
                    of = /^[a-z]{2,3}$/.test(lang) ? new Intl.DisplayNames(["en"], { type: "language" }).of(lang) : "";
                } catch (e) {}
                if (!of || of === lang) {
                    const named = /from (?:the )?((?:[A-Z][\w-]*\s?)+)\s*$/.exec(lead);
                    of = named ? named[1].trim() : "";
                }
                const g = between(m, names[i + 1]).cloneContents().querySelector(".mention-gloss");
                if (of) {
                    chain.push({ of: of, word: m.textContent.trim(), means: g ? g.textContent.split(/[,;]/).slice(0, 2).join(",").trim() : "" });
                }
            });
            if (chain.length) {
                const row = el("div", "ugf-df-chain");
                chain.slice(0, 4).reverse().forEach(function(c) {
                    const b = el("div");
                    b.append(el("span", "ugf-df-lang", c.of), el("b", "", c.word), el("small", "", c.means));
                    row.append(b, el("i"));
                });
                const e = el("div");
                e.append(el("span"), el("b", "", w), el("small"));
                row.appendChild(e);
                s.appendChild(row);
            }
            text.slice(0, 3).forEach(function(t) {
                s.appendChild(el("p", "", t.textContent.replace(/\s+/g, " ").trim()));
            });
            const by = el("a", "ugf-df-by", "Wiktionary");
            by.href = "https://en.wiktionary.org/wiki/" + encodeURIComponent(w.replace(/ /g, "_"));
            s.appendChild(by);
            s.style.removeProperty("display");
        }).catch(function() {});
    };
    const LANGS = "af Afrikaans|sq Albanian|ar Arabic|hy Armenian|az Azerbaijani|eu Basque|be Belarusian|bn Bengali|bs Bosnian|bg Bulgarian|ca Catalan|zh-CN Chinese (Simplified)|zh-TW Chinese (Traditional)|hr Croatian|cs Czech|da Danish|nl Dutch|eo Esperanto|et Estonian|tl Filipino|fi Finnish|fr French|gl Galician|ka Georgian|de German|el Greek|gu Gujarati|ht Haitian Creole|iw Hebrew|hi Hindi|hu Hungarian|is Icelandic|id Indonesian|ga Irish|it Italian|ja Japanese|kn Kannada|kk Kazakh|km Khmer|ko Korean|la Latin|lv Latvian|lt Lithuanian|mk Macedonian|ms Malay|ml Malayalam|mt Maltese|mr Marathi|mn Mongolian|ne Nepali|no Norwegian|fa Persian|pl Polish|pt Portuguese|pa Punjabi|ro Romanian|ru Russian|sr Serbian|sk Slovak|sl Slovenian|so Somali|es Spanish|sw Swahili|sv Swedish|ta Tamil|te Telugu|th Thai|tr Turkish|uk Ukrainian|ur Urdu|uz Uzbek|vi Vietnamese|cy Welsh|yi Yiddish|zu Zulu";
    const translate = function(s, w) {
        const h = s.querySelector("h3");
        const pick = el("select");
        pick.setAttribute("aria-label", "Choose language");
        pick.appendChild(new Option("Choose language", ""));
        LANGS.split("|").forEach(function(l) {
            const i = l.indexOf(" ");
            pick.appendChild(new Option(l.slice(i + 1), l.slice(0, i)));
        });
        h.append(" ", pick);
        const out = el("div");
        s.appendChild(out);
        const go = function() {
            const to = pick.value;
            out.textContent = "";
            if (!to) {
                return;
            }
            try {
                window.localStorage.setItem("ugf-define-to", to);
            } catch (e) {}
            sure(TRANSLATE + encodeURIComponent(w) + "&tl=" + to + "&dt=bd&dt=t").then(function(d) {
                if (pick.value !== to) {
                    return;
                }
                const sets = (d.dict || []).filter(function(x) {
                    return (x.terms || []).length;
                });
                if (!sets.length) {
                    const t = (d.sentences || []).map(function(x) {
                        return x.trans || "";
                    }).join("");
                    sets.push({ pos: "", terms: t ? [t] : [] });
                }
                sets.forEach(function(x) {
                    if (x.pos) {
                        out.appendChild(el("div", "ugf-df-pos", x.pos));
                    }
                    const l = el("ol");
                    x.terms.slice(0, 5).forEach(function(t) {
                        const li = el("li", "", t);
                        li.lang = to;
                        l.appendChild(li);
                    });
                    out.appendChild(l);
                });
            }).catch(function() {
                out.textContent = "";
            });
        };
        pick.addEventListener("change", go);
        try {
            pick.value = window.localStorage.getItem("ugf-define-to") || "";
        } catch (e) {}
        go();
        s.style.removeProperty("display");
    };
    // how often books used the word, each year from 1800 to 2010 (null if Google Books can't be asked)
    const counted = {};
    const counts = function(w) {
        counted[w] = counted[w] || new Promise(function(done) {
            const ask = typeof GM_xmlhttpRequest === "function" ? GM_xmlhttpRequest : typeof GM === "object" && GM && GM.xmlHttpRequest;
            if (!ask) {
                done(null);
                return;
            }
            const none = function() {
                done(null);
            };
            ask({ method: "GET", url: "https://books.google.com/ngrams/json?content=" + encodeURIComponent(w) + "&year_start=1800&year_end=2010&corpus=en&smoothing=3",
                timeout: 9000, onerror: none, ontimeout: none, onload: function(r) {
                    try {
                        done((JSON.parse(r.responseText)[0] || {}).timeseries || []);
                    } catch (e) {
                        done(null);
                    }
                } });
        });
        return counted[w];
    };
    const overTime = function(s, w) {
        counts(w).then(function(v) {
            v = v || [];
            const top = Math.max.apply(null, v.concat(0));
            if (v.length < 50 || !top) {
                return;
            }
            const W = 495;
            const H = 104;
            const g = svg("svg", { viewBox: "0 0 516 128", width: 516, height: 128, role: "img", "aria-label": "Mentions of " + w + " in books, 1800 to 2010" }, s);
            const at = v.map(function(n, i) {
                return (18 + i / (v.length - 1) * W).toFixed(1) + " " + (H + 2 - n / top * (H - 4)).toFixed(1);
            }).join("L");
            svg("path", { d: "M18 " + (H + 2) + "L" + at + "L" + (18 + W) + " " + (H + 2) + "z", fill: "#f5f5f5" }, g);
            svg("path", { d: "M" + at, fill: "none", stroke: "#999", "stroke-width": 2, "stroke-linejoin": "round" }, g);
            [[1800, "start", 18], [1850, "middle", 18 + W * 50 / 210], [1900, "middle", 18 + W * 100 / 210], [1950, "middle", 18 + W * 150 / 210], [2010, "end", 18 + W]].forEach(function(y) {
                svg("text", { x: y[2], y: 122, "text-anchor": y[1] }, g).textContent = y[0];
            });
            svg("text", { x: 0, y: 0, transform: "translate(10 " + (H - 24) + ") rotate(-90)" }, g).textContent = "Mentions";
            s.style.removeProperty("display");
        });
    };

    const draw = function(e, dots) {
        const card = el("div");
        card.id = "ugf-df";
        const top = el("div", "ugf-df-top");
        card.appendChild(top);
        top.appendChild(el("div", "ugf-df-word", dots || e.word));
        const say = el("div", "ugf-df-say", e.say ? "/" + e.say + "/" : "");
        top.appendChild(say);
        speaker(say, e.word);
        e.parts.forEach(function(p, i) {
            const b = el("div", i > 3 ? "ugf-df-more" : "");
            const h = el("div", "ugf-df-pos", p.pos);
            b.appendChild(h);
            if (p.pos) {
                const f = el("div", "ugf-df-form", p.pos + ": ");
                f.appendChild(el("b", "", e.word));
                b.appendChild(f);
            }
            const l = el("ol");
            p.senses.forEach(function(s, k) {
                const li = sense(s);
                // (closed, the first meaning of each)
                if (k) {
                    li.className = "ugf-df-more";
                }
                l.appendChild(li);
            });
            b.appendChild(l);
            top.appendChild(b);
        });
        if (e.from === "wiktionary") {
            const by = el("a", "ugf-df-by", "Wiktionary");
            by.href = "https://en.wiktionary.org/wiki/" + encodeURIComponent(e.word.replace(/ /g, "_"));
            top.appendChild(by);
        }
        const parts = el("div", "ugf-df-parts");
        card.appendChild(parts);
        const bar = el("button", "ugf-df-bar");
        bar.type = "button";
        bar.setAttribute("aria-expanded", "false");
        const v = svg("svg", { viewBox: "0 0 64 22", width: 64, height: 22, "aria-hidden": "true" }, bar);
        svg("path", { d: "M0 0l32 14L64 0v7L32 22 0 7z", fill: "#e1e1e1" }, v);
        bar.appendChild(el("span", "", "Translations, word origin, and more definitions"));
        let filled = false;
        bar.addEventListener("click", function() {
            const open = card.classList.toggle("open");
            bar.setAttribute("aria-expanded", String(open));
            if (open && !filled) {
                filled = true;
                const o = section(parts, "Origin");
                const t = section(parts, "Translate " + e.word + " to");
                const u = section(parts, "Use over time for: " + e.word);
                origin(o, e.word);
                translate(t, e.word);
                overTime(u, e.word);
            }
        });
        card.appendChild(bar);
        return card;
    };

    const CSS = /*__UGF_DEFINE_CSS__*/ "";
    // (Gplex's column is narrower than Google's was: with an info panel beside it, the card is only as
    // wide as the other results, which the panel is laid out next to)
    const fit = function(card) {
        const side = document.getElementById("ugf-right");
        const r = side && side.getBoundingClientRect();
        card.classList.toggle("beside", !!r && r.width > 60 && r.height > 40);
    };
    const place = function(card) {
        const put = function() {
            const host = document.getElementById("ugf-search-results-neuro-playground");
            if (!host || !/^201[3-9]/.test(html.getAttribute("layout") || "")) {
                return false;
            }
            host.parentNode.insertBefore(card, host);
            [0, 300, 1000, 2500, 5000].forEach(function(ms) {
                setTimeout(fit, ms, card);
            });
            window.addEventListener("resize", function() {
                fit(card);
            });
            return true;
        };
        if (!put()) {
            const o = new MutationObserver(function() {
                if (put()) {
                    o.disconnect();
                }
            });
            o.observe(html, { childList: true, subtree: true });
        }
    };
    const start = function() {
        const st = el("style");
        st.id = "ugf-df-styles";
        st.textContent = CSS;
        (document.head || html).appendChild(st);
    };
    if (document.head) {
        start();
    } else {
        document.addEventListener("DOMContentLoaded", start);
    }
    // the overview waits while the word is looked up, and comes back if there is no entry
    const back = function() {
        html.removeAttribute("ugf-define");
    };
    const answer = function() {
        html.setAttribute("ugf-define", "");
        const dots = syllables(word);
        return google(word).catch(function() {
            return null;
        }).then(function(e) {
            // (Wiktionary has an entry for nearly anything: only when a meaning was asked for)
            return e || (asked ? wiktionary(word) : null);
        }).then(function(e) {
            if (!e) {
                back();
                return;
            }
            // (the syllables, if they are here by now or nearly)
            const soon = new Promise(function(r) {
                setTimeout(r, 400, "");
            });
            return Promise.race([e.word === word ? dots : syllables(e.word), soon]).then(function(d) {
                place(draw(e, d));
            });
        }).catch(back);
    };
    if (asked) {
        answer();
    } else {
        lookedUp().then(function(place) {
            if (!place) {
                return;
            }
            const late = new Promise(function(r) {
                setTimeout(r, 2500, null);
            });
            Promise.race([counts(word), late]).then(function(v) {
                // (uncounted: only if a dictionary comes first of all)
                if (v ? !v.length || v[v.length - 1] < 30e-6 : place === 1) {
                    answer();
                }
            });
        });
    }
})();

// ---- The AI Overview's chat, as Google might have built it in 2016 (gplex-patched) -----------
// Google's page carries a chat box ("Ask anything") under its AI Overview and a whole AI Mode page
// (udm=50). Gplex hides Google's page and draws neither, and when Google's chat opens it hides
// everything else on the page, so there was no box to type in and nothing to read.
//
// The chat here is drawn from two real things of 2016: the docked Hangouts window of Gmail and
// Google+ (a July 2016 recording: dark #404040 title bar 36px high, minimise, pop out and close, a
// #edeff1 body, 13px text, a 40px box at the bottom) and the Google Assistant inside Allo (a
// recording from its launch day, 21 September 2016: the four-dot logo, white on blue bubbles for the
// Assistant and white on teal for you, white cards with green addresses, outlined suggestions with
// "Search results" among them, three pulsing dots while it thinks). It is wider than Hangouts' 262px:
// answers now are longer than anyone's messages were.
//
// The answers are Google's own: what's typed goes into Google's box on the hidden page, with the
// overview as its context, and each reply is read from there and drawn again from its parts
// (paragraphs, lists, tables, equations, sources, suggestions). Nothing is sent anywhere else.
(function ugfAssistant() {
    "use strict";
    if (window.top !== window.self || !/(^|\.)google\.[a-z.]+$/.test(window.location.hostname) ||
            !/^\/search\/?$/.test(window.location.pathname) || /[?&]gplex=false\b/.test(window.location.search)) {
        return;
    }
    const html = document.documentElement;
    const NS = "http://www.w3.org/2000/svg";
    const aiPage = function() {
        return new URLSearchParams(window.location.search).get("udm") === "50";
    };
    const PAGE = aiPage(); // opened on AI Mode's own page (not reached from the overview)
    const HOME = window.location.pathname + window.location.search;
    const wanted = function() {
        return /^201[4-8]/.test(html.getAttribute("layout") || "") && !html.hasAttribute("ugf-mobile");
    };

    // ---- small helpers ----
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
    const svg = function(box, size, shapes) {
        const s = document.createElementNS(NS, "svg");
        s.setAttribute("viewBox", box);
        s.setAttribute("width", size);
        s.setAttribute("height", size);
        s.setAttribute("aria-hidden", "true");
        shapes.forEach(function(d) {
            const n = document.createElementNS(NS, d[0]);
            Object.keys(d[1]).forEach(function(k) {
                n.setAttribute(k, d[1][k]);
            });
            s.appendChild(n);
        });
        return s;
    };
    const path = function(d, fill) {
        return ["path", { d: d, fill: fill || "currentColor" }];
    };
    const dot = function(x, y, r, fill) {
        return ["circle", { cx: x, cy: y, r: r, fill: fill }];
    };
    // the Assistant's logo, its dots placed and sized as measured
    const logo = function(size) {
        return svg("0 0 92 84", size, [dot(25.5, 25.5, 23.5, "#4285f4"), dot(66, 37.5, 11, "#ea4335"),
            dot(66, 68, 13, "#fbbc05"), dot(84.5, 23, 5, "#34a853")]);
    };
    const googleG = function() {
        return svg("0 0 48 48", 14, [
            path("M47.5 24.5c0-1.6-.1-3.2-.4-4.7H24v9h13.2c-.6 3-2.3 5.6-4.900 7.300v6h7.900c4.600-4.300 7.300-10.600 7.300-17.600z", "#4285f4"),
            path("M24 48c6.600 0 12.200-2.200 16.200-5.900l-7.900-6c-2.200 1.500-5 2.300-8.300 2.300-6.400 0-11.800-4.300-13.700-10.100H2.100v6.200C6.100 42.600 14.400 48 24 48z", "#34a853"),
            path("M10.300 28.300c-.5-1.400-.8-2.900-.8-4.300s.3-3 .8-4.300v-6.200H2.100C.8 16.600 0 20.200 0 24s.8 7.400 2.100 10.500l8.200-6.200z", "#fbbc05"),
            path("M24 9.500c3.600 0 6.800 1.200 9.400 3.700l7-7C36.200 2.400 30.600 0 24 0 14.400 0 6.100 5.400 2.100 13.500l8.200 6.200C12.200 13.800 17.600 9.500 24 9.500z", "#ea4335")
        ]);
    };

    // ---- Google's chat, on its hidden page ----
    const plate = function() {
        const all = [].filter.call(document.querySelectorAll('[data-xid="aim-mars-input-plate"]'), function(p) {
            return !p.closest("#ugf") && p.querySelector("textarea");
        });
        return all[all.length - 1] || null;
    };
    const known = []; // the turns already drawn, or being drawn
    const turns = function() {
        return [].filter.call(document.querySelectorAll('[data-scope-id="turn"]'), function(t) {
            return !t.closest("#ugf") && !t.closest("#ugf-as");
        });
    };
    const answerOf = function(turn) {
        return turn.querySelector('[data-container-id="main-col"]') || turn;
    };
    let thread = ""; // the address of the conversation on Google's own page, for the pop-out
    let pushed = false;
    // Google puts its AI Mode address in the bar when the chat opens; the results page keeps its own
    const keepAddress = function() {
        if (PAGE) {
            thread = window.location.href;
            return;
        }
        const now = new URL(window.location.href);
        if (aiPage() || now.searchParams.has("mstk") || now.searchParams.has("mtid")) {
            pushed = pushed || aiPage();
            now.searchParams.set("udm", "50");
            now.hash = "";
            thread = now.href;
            window.history.replaceState(window.history.state, "", HOME);
            if (popout) {
                popout.href = thread;
            }
        }
    };
    // Google scrolls its page about as its chat opens; the results stay where they were, unless it's you
    const holdPage = function(y) {
        const back = function() {
            if (window.scrollY !== y) {
                window.scrollTo(0, y);
            }
        };
        const own = ["wheel", "touchmove", "mousedown", "keydown"];
        const free = function() {
            window.removeEventListener("scroll", back, true);
            own.forEach(function(k) {
                window.removeEventListener(k, free, true);
            });
        };
        window.addEventListener("scroll", back, true);
        own.forEach(function(k) {
            window.addEventListener(k, free, { capture: true, passive: true });
        });
        setTimeout(free, 3000);
    };
    const ask = function(text, onTurn, onFail) {
        const before = turns();
        const y = window.scrollY;
        const t0 = Date.now();
        let clicked = 0;
        let typed = 0;
        const iv = setInterval(function() {
            keepAddress();
            const p = plate();
            const box = p && p.querySelector("textarea");
            const b = p && p.querySelector('[data-xid="input-plate-send-button"]');
            const waiting = !clicked || box && box.value === text && turns().length <= before.length && Date.now() - clicked > 2500;
            if (waiting) {
                // (just after the page has loaded, Google's box may not be listening yet: tried until it is)
                if (b && !b.disabled && box.value === text) {
                    const first = !clicked;
                    clicked = Date.now();
                    b.click();
                    if (first && !PAGE) {
                        holdPage(y);
                    }
                } else if (box && Date.now() - typed > 600) {
                    typed = Date.now();
                    // (the value set as typing would set it, so Google's own code sees the change)
                    const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
                    if (box.value === text) {
                        set.call(box, "");
                        box.dispatchEvent(new Event("input", { bubbles: true }));
                    }
                    set.call(box, text);
                    box.dispatchEvent(new Event("input", { bubbles: true }));
                } else if (Date.now() - t0 > (box ? 15000 : 5000)) {
                    clearInterval(iv);
                    onFail();
                    return;
                }
                if (!clicked) {
                    return;
                }
            }
            const fresh = turns().filter(function(t) {
                return before.indexOf(t) < 0;
            });
            if (fresh.length) {
                clearInterval(iv);
                onTurn(fresh[fresh.length - 1]);
            } else if (Date.now() - t0 > 30000) {
                clearInterval(iv);
                onFail();
            }
        }, 100);
    };

    // ---- an answer, read into plain parts ----
    const SKIP = /^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT|BUTTON|TEXTAREA|INPUT|SELECT|IFRAME|VIDEO|AUDIO)$/;
    const BLOCK = /^(P|UL|OL|TABLE|PRE|BLOCKQUOTE|H[1-6]|HR|FIGURE)$/;
    // Google's own caution, said once under the box here
    const CAUTION = /^AI[- ]generated\b|^AI responses may /;
    const MARKS = /\[Highlight (start|end)\]/g;
    const read = function(turn) {
        const root = answerOf(turn);
        const out = { blocks: [], sources: [], more: [] };
        const addSource = function(a) {
            const name = (a.getAttribute("aria-label") || a.textContent || "").replace(/\s+/g, " ").trim();
            const url = a.href;
            if (!/^https?:/.test(url) || !name || out.sources.some(function(s) {
                return s.url === url;
            })) {
                return;
            }
            out.sources.push({ name: name, url: url });
        };
        // the suggested next questions, taken out with the block they sit in
        const asides = [];
        root.querySelectorAll('[role="link"]:not(a):not(button)').forEach(function(l) {
            const t = l.textContent.replace(/\s+/g, " ").trim();
            if (t && t.length < 160) {
                out.more.push(t);
                let b = l;
                while (b.parentElement && b.parentElement !== root && !b.parentElement.querySelector("ul, ol, table") &&
                        b.parentElement.querySelectorAll('[role="link"]:not(a):not(button)').length >= 1 && !/^(DIV)$/.test(b.tagName)) {
                    b = b.parentElement;
                }
                asides.push(b);
            }
        });
        const skip = function(n) {
            if (SKIP.test(n.tagName) || asides.indexOf(n) > -1 || (n.style && n.style.display === "none") ||
                    /^(status|toolbar|menu|dialog)$/.test(n.getAttribute("role") || "") || n.tagName === "H3" && n.parentElement === turn) {
                return true;
            }
            // the row of buttons under an answer (copy, share, good, bad)
            return !!n.querySelector('button[aria-label]') && !n.querySelector("a[href]") && !n.querySelector("p, li, table, h1, h2, h3, h4") &&
                n.querySelectorAll("button[aria-label]").length > 1;
        };
        // a chip naming where a sentence came from: a link with a name, beside its button
        const isChip = function(n) {
            return /^(SPAN|DIV)$/.test(n.tagName) && !!n.querySelector("button") && !n.querySelector("ul, ol, table, p, strong") &&
                n.textContent.replace(/\s+/g, "").length < 160;
        };
        const math = function(n) {
            const w = el("span", "ugf-as-math" + (n.getAttribute("data-xpm-math-type") === "block" ? " block" : ""));
            const tex = [].map.call(n.querySelectorAll("img[data-xpm-latex]"), function(i) {
                return i.getAttribute("data-xpm-latex");
            }).join(" ");
            const drawn = n.querySelectorAll("svg");
            if (drawn.length) {
                drawn.forEach(function(s) {
                    const c = s.cloneNode(true);
                    c.querySelectorAll("[fill]").forEach(function(f) {
                        if (f.getAttribute("fill") !== "none") {
                            f.setAttribute("fill", "currentColor");
                        }
                    });
                    w.appendChild(c);
                });
            } else if (n.querySelector("math")) {
                w.appendChild(n.querySelector("math").cloneNode(true));
            } else {
                w.textContent = tex;
            }
            if (tex) {
                w.setAttribute("role", "img");
                w.setAttribute("aria-label", tex);
            }
            return w;
        };
        const picture = function(n) {
            const src = n.getAttribute("data-src") || n.getAttribute("src") || "";
            const big = (parseInt(n.getAttribute("width"), 10) || n.naturalWidth || 0) >= 60;
            if (!big || !/^(https?:|data:image\/(jpe?g|png|webp))/.test(src)) {
                return null;
            }
            const i = el("img", "ugf-as-pic");
            i.src = src;
            i.alt = n.getAttribute("alt") || "";
            i.referrerPolicy = "no-referrer";
            return i;
        };
        const inline = function(n, into) {
            [].forEach.call(n.childNodes, function(c) {
                if (c.nodeType === 3) {
                    const t = c.nodeValue.replace(MARKS, "").replace(/[\u2060\u200b]/g, "").replace(/\s+/g, " ");
                    if (t) {
                        into.appendChild(document.createTextNode(t));
                    }
                    return;
                }
                if (c.nodeType !== 1 || c.tagName === "svg") {
                    return;
                }
                if (c.hasAttribute("data-xpm-copy-root")) {
                    into.appendChild(math(c));
                    return;
                }
                if (skip(c)) {
                    return;
                }
                if (isChip(c)) {
                    c.querySelectorAll("a[href]").forEach(addSource);
                    return;
                }
                const tag = c.tagName;
                if (tag === "IMG") {
                    const p = picture(c);
                    if (p) {
                        into.appendChild(p);
                    }
                    return;
                }
                if (tag === "BR") {
                    into.appendChild(el("br"));
                    return;
                }
                if (tag === "A" && /^https?:/.test(c.href)) {
                    if (!c.textContent.trim()) {
                        addSource(c);
                        return;
                    }
                    const a = el("a");
                    a.href = c.href;
                    a.target = "_blank";
                    a.rel = "noopener";
                    inline(c, a);
                    into.appendChild(a);
                    return;
                }
                const keep = { STRONG: "b", B: "b", EM: "i", I: "i", CODE: "code", SUB: "sub", SUP: "sup", MARK: "span" }[tag];
                if (keep) {
                    const k = el(keep);
                    inline(c, k);
                    into.appendChild(k);
                    return;
                }
                inline(c, into);
            });
        };
        const full = function(n) {
            return n.textContent.trim() || n.querySelector("img, svg, math");
        };
        const list = function(n) {
            const l = el(n.tagName === "OL" ? "ol" : "ul");
            if (n.tagName === "OL" && n.start > 1) {
                l.start = n.start;
            }
            [].forEach.call(n.children, function(li) {
                if (li.tagName !== "LI") {
                    return;
                }
                const o = el("li");
                walk(li, function(b) {
                    // (a lone paragraph in a list item is just its text)
                    if (b.tagName === "P" && !b.classList.length) {
                        if (o.childNodes.length) {
                            o.appendChild(el("br"));
                        }
                        while (b.firstChild) {
                            o.appendChild(b.firstChild);
                        }
                    } else {
                        o.appendChild(b);
                    }
                });
                if (full(o)) {
                    l.appendChild(o);
                }
            });
            return l;
        };
        const table = function(n) {
            const t = el("table");
            [].forEach.call(n.rows, function(r) {
                const tr = el("tr");
                [].forEach.call(r.cells, function(c) {
                    const d = el(c.tagName === "TH" ? "th" : "td");
                    inline(c, d);
                    tr.appendChild(d);
                });
                t.appendChild(tr);
            });
            const w = el("div", "ugf-as-table");
            w.appendChild(t);
            return w;
        };
        // (an equation is drawn with boxes of its own, but it belongs to the line it is in; and much of
        // Google's nesting is only display: contents, which breaks no line)
        const ownLine = function(n) {
            if (n.nodeType !== 1 || n.hasAttribute("data-xpm-copy-root") || n.tagName === "svg") {
                return false;
            }
            if (BLOCK.test(n.tagName) || n.getAttribute("role") === "heading") {
                return true;
            }
            if (isChip(n)) {
                return false;
            }
            const d = getComputedStyle(n).display;
            if (/^inline|^ruby/.test(d)) {
                return !!n.querySelector('ul, ol, table, pre, p, [role="heading"]');
            }
            return d === "contents" ? [].some.call(n.children, ownLine) : d !== "none";
        };
        // spaces left where Google's hidden marks were
        const tidy = function(b) {
            const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
            let before = null;
            for (let n = w.nextNode(); n; n = w.nextNode()) {
                if (!before || / $/.test(before.nodeValue)) {
                    n.nodeValue = n.nodeValue.replace(/^ +/, "");
                }
                if (before && /^[.,;:!?)]/.test(n.nodeValue)) {
                    before.nodeValue = before.nodeValue.replace(/ +$/, "");
                }
                if (n.nodeValue) {
                    before = n;
                }
            }
            return b;
        };
        // runs of text become paragraphs, blocks stay themselves
        function walk(n, put) {
            let p = null;
            const flush = function() {
                if (p && full(p)) {
                    put(p);
                }
                p = null;
            };
            [].forEach.call(n.childNodes, function(c) {
                if (!ownLine(c)) {
                    if (c.nodeType === 1 || c.nodeType === 3 && c.nodeValue.trim() || p) {
                        p = p || el("p");
                        inline({ childNodes: [c] }, p);
                    }
                    return;
                }
                flush();
                if (skip(c)) {
                    return;
                }
                if (/^H[1-6]$/.test(c.tagName) || c.getAttribute("role") === "heading") {
                    const h = el("h4");
                    inline(c, h);
                    if (full(h)) {
                        put(h);
                    }
                } else if (c.tagName === "UL" || c.tagName === "OL") {
                    const l = list(c);
                    if (l.children.length) {
                        put(l);
                    }
                } else if (c.tagName === "TABLE") {
                    put(table(c));
                } else if (c.tagName === "PRE") {
                    put(el("pre", "", c.textContent));
                } else if (c.tagName === "HR") {
                    return;
                } else {
                    walk(c, put);
                }
            });
            flush();
        }
        walk(root, function(b) {
            if (!CAUTION.test(b.textContent.trim()) || b.textContent.length > 160) {
                out.blocks.push(/^(PRE|DIV)$/.test(b.tagName) ? b : tidy(b));
            }
        });
        // the same offer as a plain list ("If you want, I can:"): suggestions too
        const n = out.blocks.length;
        if (!out.more.length && n > 2 && out.blocks[n - 1].tagName === "UL" && out.blocks[n - 1].children.length < 5 &&
                /\b(I can|want me to|would you like)\b.*[:?]$/i.test(out.blocks[n - 2].textContent.trim()) && out.blocks[n - 2].textContent.length < 120) {
            out.more = [].map.call(out.blocks.pop().children, function(li) {
                return li.textContent.trim();
            });
        }
        // "If you'd like to keep going, I can:" goes with its suggestions
        const last = out.blocks[out.blocks.length - 1];
        if (out.more.length && last && last.tagName === "P" && /[:：?]\s*$/.test(last.textContent)) {
            out.blocks.pop();
        }
        return out;
    };

    // ---- the window ----
    let win = null;
    let log = null;
    let field = null;
    let tray = null;
    let popout = null;
    let busy = false;
    let queued = "";
    let follow = true;
    const topic = function() {
        return new URLSearchParams(window.location.search).get("q") || "";
    };
    const toEnd = function() {
        log.scrollTop = log.scrollHeight;
    };
    // down to the end of the answer, but never past the question it answers
    const settle = function() {
        const asked = log.querySelectorAll(".ugf-as-msg.you");
        const q = asked[asked.length - 1];
        if (follow) {
            log.scrollTop = q ? Math.min(log.scrollHeight, q.offsetTop - 10) : log.scrollHeight;
        }
    };
    const group = function(who) {
        const g = el("div", "ugf-as-msg " + who);
        if (who === "it") {
            const a = el("span", "ugf-as-face");
            a.appendChild(logo(26));
            g.appendChild(a);
        }
        const b = el("div", "ugf-as-parts");
        g.appendChild(b);
        log.appendChild(g);
        return b;
    };
    const bubble = function(into, content) {
        const b = el("div", "ugf-as-bubble");
        if (typeof content === "string") {
            b.textContent = content;
        } else {
            while (content.firstChild) {
                b.appendChild(content.firstChild);
            }
        }
        into.appendChild(b);
        return b;
    };
    const say = function(text) {
        bubble(group("it"), text);
    };
    const thinking = function(into) {
        const d = el("div", "ugf-as-dots");
        d.setAttribute("aria-label", "Thinking");
        d.append(el("i"), el("i"), el("i"));
        into.appendChild(d);
    };
    const clearTray = function() {
        tray.textContent = "";
        tray.classList.remove("on");
    };
    const chips = function(list, question) {
        clearTray();
        list.slice(0, 4).forEach(function(t) {
            const c = el("button", "ugf-as-chip");
            c.type = "button";
            c.title = t;
            c.appendChild(el("span", "", t));
            c.addEventListener("click", function() {
                send(t);
            });
            tray.appendChild(c);
        });
        if (question) {
            const g = el("a", "ugf-as-chip");
            g.href = "/search?q=" + encodeURIComponent(question);
            g.target = "_blank";
            g.append(googleG(), el("span", "", "Search results"));
            tray.appendChild(g);
        }
        tray.classList.add("on");
        tray.scrollLeft = 0;
        settle();
    };
    const shortUrl = function(u) {
        try {
            const x = new URL(u);
            return x.protocol + "//" + x.hostname + (x.pathname === "/" ? "" : decodeURI(x.pathname));
        } catch (e) {
            return u;
        }
    };
    const sourceCard = function(list) {
        const c = el("div", "ugf-as-card ugf-as-sources");
        list.forEach(function(s, i) {
            const a = el("a", i > 2 ? "extra" : "");
            a.href = s.url;
            a.target = "_blank";
            a.rel = "noopener";
            a.append(el("b", "", s.name), el("span", "", shortUrl(s.url)));
            c.appendChild(a);
        });
        if (list.length > 3) {
            const m = el("button", "ugf-as-all", (list.length - 3) + (list.length === 4 ? " more source" : " more sources"));
            m.type = "button";
            m.addEventListener("click", function() {
                c.classList.add("open");
                m.remove();
            });
            c.appendChild(m);
        }
        return c;
    };
    // the first words of an answer in a bubble, the rest on a card under it, as Allo's Assistant did
    // with anything longer than a remark
    const draw = function(into, a, done) {
        into.textContent = "";
        const blocks = a.blocks.slice();
        const plain = function(b) {
            // (not an equation on a line of its own)
            return b && b.tagName === "P" && !b.querySelector("img") && b.textContent.length < 480 &&
                !(b.childNodes.length === 1 && b.querySelector(".ugf-as-math"));
        };
        let n = 0;
        while (plain(blocks[0]) && n < (blocks.every(plain) ? 4 : 1)) {
            bubble(into, blocks.shift());
            n++;
        }
        if (blocks.length) {
            const c = el("div", "ugf-as-card ugf-as-text");
            blocks.forEach(function(b) {
                c.appendChild(b);
            });
            into.appendChild(c);
        }
        if (done && a.sources.length) {
            into.appendChild(sourceCard(a.sources));
        }
        if (!done) {
            thinking(into);
        }
    };
    // an answer followed as Google writes it
    const show = function(turn, into, question, end, quiet) {
        let over = false;
        let changed = Date.now();
        let due = 0;
        let seen = "";
        const paint = function(done) {
            const a = read(turn);
            const sig = a.blocks.map(function(b) {
                return b.textContent;
            }).join("\n") + "|" + a.sources.length + done;
            if (sig !== seen && a.blocks.length) {
                seen = sig;
                draw(into, a, done);
                settle();
            }
            return a;
        };
        const finish = function() {
            if (over) {
                return;
            }
            over = true;
            watch.disconnect();
            clearInterval(iv);
            turn.removeEventListener("aimRenderComplete", complete, true);
            const a = paint(true);
            // (Google settles its address a moment after the answer)
            [0, 400, 1500, 4000].forEach(function(ms) {
                setTimeout(keepAddress, ms);
            });
            end(a.blocks.length ? a : null);
        };
        // Google says when it's finished, sometimes before the first words: believed once there are
        // some and they have stopped coming
        let said = false;
        const complete = function() {
            said = true;
        };
        const watch = new MutationObserver(function() {
            changed = Date.now();
            if (!due) {
                due = setTimeout(function() {
                    due = 0;
                    if (!over) {
                        paint(false);
                    }
                }, 120);
            }
        });
        watch.observe(turn, { childList: true, subtree: true, characterData: true });
        turn.addEventListener("aimRenderComplete", complete, true);
        const t0 = Date.now();
        const iv = setInterval(function() {
            keepAddress();
            const calm = Date.now() - changed;
            if (calm > (said ? 600 : quiet || 4000) && read(turn).blocks.length || Date.now() - t0 > 90000) {
                finish();
            }
        }, 250);
        paint(false);
    };
    const idle = function() {
        busy = false;
        win.classList.remove("busy");
        if (queued) {
            const q = queued;
            queued = "";
            send(q);
        }
    };
    function send(text) {
        text = String(text || "").replace(/\s+/g, " ").trim();
        if (!text) {
            return;
        }
        if (busy) {
            queued = text;
            return;
        }
        busy = true;
        follow = true;
        win.classList.add("busy");
        clearTray();
        bubble(group("you"), text);
        const into = group("it");
        thinking(into);
        toEnd();
        const fail = function() {
            into.textContent = "";
            bubble(into, "I can't reach Google's answers right now.");
            clearTray();
            const again = el("button", "ugf-as-chip");
            again.type = "button";
            again.appendChild(el("span", "", "Try again"));
            again.addEventListener("click", function() {
                send(text);
            });
            chips([], text);
            tray.insertBefore(again, tray.firstChild);
            idle();
        };
        ask(text, function(turn) {
            known.push(turn);
            show(turn, into, text, function(a) {
                if (!a) {
                    fail();
                    return;
                }
                chips(a.more, text);
                idle();
            });
        }, fail);
    }
    const composer = function(hint) {
        const f = el("form", "ugf-as-box");
        const t = el("textarea");
        t.rows = 1;
        t.placeholder = hint;
        t.setAttribute("aria-label", hint);
        const b = el("button", "ugf-as-send");
        b.type = "submit";
        b.title = "Send";
        b.appendChild(svg("0 0 24 24", 20, [path("M2 21l21-9L2 3v7l15 2-15 2z")]));
        const size = function() {
            t.style.height = "auto";
            t.style.height = Math.min(t.scrollHeight, 96) + "px";
            f.classList.toggle("ready", !!t.value.trim());
        };
        t.addEventListener("input", size);
        // Google's page listens for keys everywhere ("/" jumps to its search box)
        ["keydown", "keypress", "keyup"].forEach(function(k) {
            t.addEventListener(k, function(ev) {
                ev.stopPropagation();
                if (k === "keydown" && ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) {
                    ev.preventDefault();
                    f.requestSubmit ? f.requestSubmit() : b.click();
                }
            });
        });
        f.append(t, b);
        f.take = function() {
            const v = t.value.trim();
            t.value = "";
            size();
            return v;
        };
        f.input = t;
        return f;
    };
    const build = function() {
        if (win) {
            return;
        }
        win = el("div", PAGE ? "page" : "docked");
        win.id = "ugf-as";
        win.setAttribute("role", "dialog");
        win.setAttribute("aria-label", "Google Assistant");
        const bar = el("div", "ugf-as-bar");
        const mark = el("span", "ugf-as-mark");
        mark.appendChild(logo(20));
        bar.append(mark, el("span", "ugf-as-name", "Google Assistant"));
        if (!PAGE) {
            const act = function(name, d, run) {
                const b = el(run ? "button" : "a", "ugf-as-act");
                b.title = name;
                b.appendChild(svg("0 0 24 24", 16, [path(d)]));
                if (run) {
                    b.type = "button";
                    b.addEventListener("click", function(ev) {
                        ev.stopPropagation();
                        run();
                    });
                }
                bar.appendChild(b);
                return b;
            };
            act("Minimise", "M4 17h16v3H4z", function() {
                win.classList.toggle("small");
            });
            popout = act("Open in a new tab", "M5 17.600L15.600 7H9V4h12v12h-3V9.400L7.400 20z");
            popout.target = "_blank";
            popout.href = "/search?udm=50&q=" + encodeURIComponent(topic());
            popout.addEventListener("click", function(ev) {
                ev.stopPropagation();
            });
            act("Close", "M19 6.400L17.600 5 12 10.600 6.400 5 5 6.400 10.600 12 5 17.600 6.400 19 12 13.400 17.600 19 19 17.600 13.400 12z", function() {
                win.classList.remove("open");
            });
            bar.addEventListener("click", function() {
                win.classList.toggle("small");
                if (!win.classList.contains("small")) {
                    toEnd();
                }
            });
        }
        log = el("div", "ugf-as-log");
        log.setAttribute("aria-live", "polite");
        log.addEventListener("wheel", function() {
            follow = false;
        }, { passive: true });
        tray = el("div", "ugf-as-tray");
        const f = composer("Say something...");
        f.addEventListener("submit", function(ev) {
            ev.preventDefault();
            send(f.take());
        });
        field = f.input;
        field.addEventListener("keydown", function(ev) {
            if (ev.key === "Escape" && !PAGE) {
                win.classList.add("small");
            }
        });
        win.append(bar, log, tray, f, el("div", "ugf-as-note", "Answers come from Google's AI and can be wrong."));
    };
    const open = function(first) {
        build();
        if (!win.isConnected) {
            document.body.appendChild(win);
        }
        win.classList.remove("small");
        win.classList.add("open");
        if (!log.childNodes.length && !first) {
            say("Hi, I'm your Google Assistant.");
            say(topic() ? "What else would you like to know about \u201c" + topic() + "\u201d?" : "How can I help?");
        }
        if (first) {
            send(first);
        }
        field.focus({ preventScroll: true });
    };

    // ---- the box under the overview ----
    const askRow = function() {
        const card = document.querySelector("#ugf-search-results-neuro-playground .ugf-neuro-playground");
        const has = document.getElementById("ugf-as-ask");
        const ok = card && !!plate() && /^d/.test(html.getAttribute("neuro-status") || "") ||
            card && !!plate() && /^r(?!ej)/.test(html.getAttribute("neuro-status") || "");
        if (!ok) {
            if (has) {
                has.style.display = "none";
            }
            return;
        }
        if (has) {
            has.style.removeProperty("display");
            return;
        }
        const f = composer("Ask a follow-up question");
        f.id = "ugf-as-ask";
        const face = el("button", "ugf-as-open");
        face.type = "button";
        face.title = "Google Assistant";
        face.appendChild(logo(22));
        face.addEventListener("click", function() {
            open("");
        });
        f.insertBefore(face, f.firstChild);
        f.addEventListener("submit", function(ev) {
            ev.preventDefault();
            open(f.take());
        });
        card.insertAdjacentElement("afterend", f);
    };

    // ---- AI Mode's own page: the conversation in the place of the results ----
    let paged = false;
    const page = function() {
        const main = document.getElementById("ugf-main-inner");
        if (paged || !main || !document.body) {
            return;
        }
        paged = true;
        html.setAttribute("ugf-as-page", "");
        build();
        win.classList.add("open");
        main.insertBefore(win, main.firstChild);
        const t0 = Date.now();
        // what was asked: the words Google's hidden heading of the answer ends with
        const questionOf = function(turn) {
            const h = (turn.querySelector("h3") || turn).textContent.replace(/\s+/g, " ").trim();
            let best = "";
            document.querySelectorAll("body > :not(#ugf) span").forEach(function(s) {
                const w = s.childElementCount || s.closest('[data-container-id="main-col"], #ugf, #ugf-as') ? "" : s.textContent.replace(/\s+/g, " ").trim();
                if (w.length > best.length && w.length < h.length && h.slice(-w.length) === w) {
                    best = w;
                }
            });
            return best || topic();
        };
        const look = function() {
            const all = turns();
            all.forEach(function(turn, i) {
                if (busy || known.indexOf(turn) > -1) {
                    return;
                }
                known.push(turn);
                const q = questionOf(turn);
                bubble(group("you"), q);
                const into = group("it");
                if (i < all.length - 1) {
                    draw(into, read(turn), true);
                    return;
                }
                busy = true;
                win.classList.add("busy");
                clearTray();
                thinking(into);
                show(turn, into, q, function(a) {
                    if (a) {
                        chips(a.more, q);
                    } else {
                        into.parentElement.remove();
                    }
                    idle();
                }, answerOf(turn).textContent.trim() ? 1200 : 0);
            });
            if (Date.now() - t0 > 8000 && !log.childNodes.length) {
                say("Hi, I'm your Google Assistant.");
                say("How can I help?");
            }
            if (Date.now() - t0 < 60000) {
                setTimeout(look, 300);
            }
        };
        look();
        field.focus({ preventScroll: true });
    };

    const CSS = /*__UGF_CHAT_CSS__*/ "";
    let due = false;
    const arrange = function() {
        due = false;
        if (!wanted() || !document.getElementById("ugf")) {
            return;
        }
        if (PAGE) {
            page();
        } else {
            askRow();
        }
    };
    const start = function() {
        const st = el("style");
        st.id = "ugf-as-styles";
        st.textContent = CSS;
        (document.head || html).appendChild(st);
        const kick = function() {
            if (!due) {
                due = true;
                setTimeout(arrange, 200);
            }
        };
        new MutationObserver(kick).observe(html, { childList: true, subtree: true, attributes: true, attributeFilter: ["layout", "neuro-status"] });
        // one press of Back leaves the results, though Google's chat added a step of its own
        window.addEventListener("popstate", function() {
            if (pushed) {
                pushed = false;
                window.history.back();
            }
        });
        kick();
    };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();

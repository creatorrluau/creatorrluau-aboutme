/* Builds the page from config.js — you shouldn't need to edit this file. */
(() => {
  const S = window.SITE || {};
  const $ = (sel) => document.querySelector(sel);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const make = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  // ---------- basics ----------
  if (S.accent) document.documentElement.style.setProperty("--accent", S.accent);
  document.title = S.name || "about me";
  $("#brand").textContent = S.name || "";
  $("#foot-text").textContent = [S.name, S.footer].filter(Boolean).join(" · ");

  // ---------- hero ----------
  const bio = $("#bio");
  (S.bio || []).forEach((line) => bio.appendChild(make("p", null, line)));
  $("#aside").textContent = S.aside || "";

  const tags = $("#tags");
  (S.tags || []).forEach((t) => tags.appendChild(make("li", null, t)));
  if (!tags.children.length) tags.remove();

  if (S.status) $("#status-text").textContent = S.status;
  else $("#status").remove();

  // typewriter greeting
  const greet = $("#greeting");
  const text = S.greeting || "";
  if (reduceMotion) {
    greet.textContent = text;
  } else {
    let i = 0;
    const type = () => {
      greet.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(type, 45 + Math.random() * 70);
    };
    setTimeout(type, 350);
  }

  // ---------- avatar + pause button ----------
  const img = $("#avatar-img");
  const freeze = $("#avatar-freeze");
  const fallback = $("#avatar-fallback");
  const pauseBtn = $("#pause-btn");
  let paused = false;
  let usingFallback = false;

  const showFallback = () => {
    usingFallback = true;
    img.hidden = true;
    fallback.hidden = false;
  };
  if (S.avatar) {
    img.onload = () => { img.hidden = false; };
    img.onerror = showFallback;
    img.src = S.avatar;
  } else {
    showFallback();
  }

  pauseBtn.addEventListener("click", () => {
    paused = !paused;
    pauseBtn.textContent = paused ? "play dance" : "pause dance";
    if (usingFallback) {
      fallback.classList.toggle("paused", paused);
      return;
    }
    if (paused) {
      // grab the current gif frame onto a canvas and show that instead
      freeze.width = img.naturalWidth;
      freeze.height = img.naturalHeight;
      freeze.getContext("2d").drawImage(img, 0, 0);
      freeze.style.width = img.clientWidth + "px";
      freeze.style.height = img.clientHeight + "px";
      img.hidden = true;
      freeze.hidden = false;
    } else {
      freeze.hidden = true;
      img.hidden = false;
    }
  });

  // ---------- projects ----------
  const plist = $("#project-list");
  (S.projects || []).forEach((p) => {
    const card = make(p.link ? "a" : "div", "project panel reveal");
    if (p.link) { card.href = p.link; card.target = "_blank"; card.rel = "noopener"; }

    const info = make("div");
    info.appendChild(make("h3", null, p.title));
    if (p.desc) info.appendChild(make("p", null, p.desc));
    if (p.link) info.appendChild(make("span", "go", "play →"));
    card.appendChild(info);

    if (p.images && p.images.length) {
      const thumbs = make("div", "thumbs");
      p.images.slice(0, 2).forEach((src) => {
        const t = make("img");
        t.src = src; t.alt = ""; t.loading = "lazy";
        t.onerror = () => t.remove();
        thumbs.appendChild(t);
      });
      card.appendChild(thumbs);
    }
    plist.appendChild(card);
  });

  // ---------- stuff i like ----------
  const hashHue = (s) => {
    let h = 0;
    for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h % 360;
  };
  const poster = (title) => {
    const p = make("div", "poster");
    p.style.setProperty("--h", hashHue(title));
    p.appendChild(make("div", "big", title));
    p.appendChild(make("div", "small", "no cover yet"));
    return p;
  };

  const shelf = $("#shelf");
  (S.likes || []).forEach((g, idx) => {
    const c = make(g.link ? "a" : "div", "cover reveal");
    if (g.size === "square") c.classList.add("square");
    if (g.size === "free") c.classList.add("free");
    if (g.link) { c.href = g.link; c.target = "_blank"; c.rel = "noopener"; }
    else c.tabIndex = 0;
    c.style.transitionDelay = (idx * 60) + "ms";
    c.setAttribute("aria-label", g.title);

    if (g.img) {
      const im = make("img");
      im.src = g.img; im.alt = g.title; im.loading = "lazy";
      im.referrerPolicy = "no-referrer";
      im.onerror = () => im.replaceWith(poster(g.title));
      c.appendChild(im);
    } else {
      c.appendChild(poster(g.title));
    }
    c.appendChild(make("div", "glare"));
    c.appendChild(make("div", "label", g.title));
    shelf.appendChild(c);
  });

  // 3D tilt + glare that follows your mouse
  if (!reduceMotion) {
    shelf.querySelectorAll(".cover").forEach((c) => {
      c.addEventListener("mousemove", (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        c.classList.add("tilting");
        c.style.transitionDelay = "0ms";
        c.style.transform =
          `translateY(-8px) rotateX(${(0.5 - y) * 18}deg) rotateY(${(x - 0.5) * 22}deg) scale(1.05)`;
        c.style.setProperty("--gx", x * 100 + "%");
        c.style.setProperty("--gy", y * 100 + "%");
      });
      c.addEventListener("mouseleave", () => {
        c.classList.remove("tilting");
        c.style.transform = "";
      });
    });
  }

  // ---------- spotlight on panels ----------
  document.querySelectorAll(".panel").forEach((p) => {
    p.addEventListener("mousemove", (e) => {
      const r = p.getBoundingClientRect();
      p.style.setProperty("--mx", e.clientX - r.left + "px");
      p.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  // ---------- reveal on scroll ----------
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((n) => io.observe(n));
  // once a cover has animated in, drop its stagger delay so hover feels snappy
  shelf.addEventListener("transitionend", (e) => {
    if (e.target.classList.contains("cover")) e.target.style.transitionDelay = "0ms";
  });

  // ---------- corner buddy ----------
  const corners = (S.corner || []).filter(Boolean);
  if (corners.length) {
    const box = $("#corner");
    const cimg = $("#corner-img");
    const cbtn = $("#corner-btn");
    let ci = 0;
    cimg.onload = () => { box.hidden = false; };
    cimg.onerror = () => {
      // skip broken images; hide the whole thing if none work
      corners.splice(ci, 1);
      if (!corners.length) { box.hidden = true; return; }
      ci %= corners.length;
      cimg.src = corners[ci];
    };
    cimg.src = corners[0];
    if (corners.length > 1) {
      cbtn.hidden = false;
      cbtn.addEventListener("click", () => {
        ci = (ci + 1) % corners.length;
        cimg.src = corners[ci];
      });
    }
  }

  // ---------- konami code → party mode ----------
  const code = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let pos = 0;
  addEventListener("keydown", (e) => {
    pos = e.key === code[pos] ? pos + 1 : (e.key === code[0] ? 1 : 0);
    if (pos === code.length) { document.body.classList.toggle("party"); pos = 0; }
  });
})();

(() => {
  const CFG = window.FRAMECRAFT_CONFIG || {};
  const STORAGE_KEY = "framecraft_pro_unlocked_v1";

  // Valid deterministic license check (keeps web app 100% serverless)
  const VALID_KEYS = new Set([
    "FC-PRO-2026-LIFETIME",
    "FC-PRO-EARLY-BIRD",
    "FC-PRO-SHIPPER-4K"
  ]);

  function isProUnlocked() {
    if (CFG.preUnlockedPro) return true;
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  }

  // Backdrop Library (Free + Pro)
  const BACKGROUNDS = [
    { id: "indigo-cyan", name: "Indigo Pulse", pro: false, css: "linear-gradient(135deg,#312e81,#6366f1,#06b6d4)", stops: ["#1e1b4b", "#4f46e5", "#06b6d4"], angle: 135 },
    { id: "sunset-coral", name: "Coral Glow", pro: false, css: "linear-gradient(135deg,#f97316,#ec4899,#6366f1)", stops: ["#ea580c", "#ec4899", "#6366f1"], angle: 135 },
    { id: "emerald-mint", name: "Emerald Mist", pro: false, css: "linear-gradient(135deg,#064e3b,#10b981,#22d3ee)", stops: ["#064e3b", "#10b981", "#22d3ee"], angle: 135 },
    { id: "obsidian", name: "Obsidian Studio", pro: false, css: "linear-gradient(145deg,#090a0f,#1e2235,#0f172a)", stops: ["#090a0f", "#1e2235", "#0f172a"], angle: 145 },
    { id: "slate-frost", name: "Frost Light", pro: false, css: "linear-gradient(135deg,#e2e8f0,#cbd5e1,#f8fafc)", stops: ["#e2e8f0", "#cbd5e1", "#f8fafc"], angle: 135 },
    { id: "transparent", name: "Transparent", pro: false, css: "repeating-conic-gradient(#262a38 0% 25%,#181b26 0% 50%) 50%/12px 12px", transparent: true },
    { id: "linear-violet", name: "Linear Aura", pro: true, css: "linear-gradient(135deg,#0f0c29,#302b63,#8b5cf6)", stops: ["#0f0c29", "#302b63", "#8b5cf6"], angle: 130 },
    { id: "raycast-ember", name: "Raycast Ember", pro: true, css: "linear-gradient(135deg,#1f0a14,#be123c,#fb923c)", stops: ["#1f0a14", "#be123c", "#fb923c"], angle: 130 },
    { id: "stripe-mesh", name: "Stripe Mesh", pro: true, css: "linear-gradient(120deg,#0ea5e9,#6366f1,#f43f5e)", stops: ["#0ea5e9", "#6366f1", "#f43f5e"], angle: 120 },
    { id: "apple-keynote", name: "Keynote Blue", pro: true, css: "linear-gradient(145deg,#020617,#1d4ed8,#38bdf8)", stops: ["#020617", "#1d4ed8", "#38bdf8"], angle: 145 },
    { id: "gold-noir", name: "Champagne Noir", pro: true, css: "linear-gradient(135deg,#18181b,#78350f,#f59e0b)", stops: ["#18181b", "#78350f", "#f59e0b"], angle: 135 },
    { id: "arc-rose", name: "Arc Peach", pro: true, css: "linear-gradient(135deg,#fef3c7,#fda4af,#c084fc)", stops: ["#fef3c7", "#fda4af", "#c084fc"], angle: 135 }
  ];

  // Curated Studio Presets (Free + Pro)
  const PRESETS = [
    { id: "clean-indigo", label: "Indigo Clean", pro: false, patch: { bgId: "indigo-cyan", frame: "macos-dark", padding: 72, radius: 16, shadow: 65, tilt: 0, ratio: "auto" } },
    { id: "browser-launch", label: "Browser Launch", pro: false, patch: { bgId: "sunset-coral", frame: "browser", padding: 68, radius: 14, shadow: 70, tilt: 0, ratio: "16:9" } },
    { id: "clean-light", label: "Light Docs", pro: false, patch: { bgId: "slate-frost", frame: "macos-light", padding: 64, radius: 14, shadow: 42, tilt: 0, ratio: "auto" } },
    { id: "dark-glass", label: "Obsidian Glass", pro: false, patch: { bgId: "obsidian", frame: "glass", padding: 76, radius: 18, shadow: 80, tilt: 0, ratio: "16:9" } },
    { id: "linear-glow", label: "Linear Glow", pro: true, patch: { bgId: "linear-violet", frame: "glass", padding: 80, radius: 20, shadow: 85, tilt: -4, ratio: "16:9" } },
    { id: "ph-hero", label: "Product Hunt", pro: true, patch: { bgId: "raycast-ember", frame: "macos-dark", padding: 72, radius: 18, shadow: 80, tilt: 0, ratio: "ph", badge: "LAUNCHING TODAY", headline: "Ship studio mockups in seconds", subhead: "100% local in your browser • Zero subscription" } },
    { id: "og-card", label: "OG Social Card", pro: true, patch: { bgId: "apple-keynote", frame: "browser", padding: 62, radius: 16, shadow: 75, tilt: 3, ratio: "og", badge: "OPEN GRAPH", headline: "Built for fast product teams", subhead: "Local-first workflow with instant 4K exports" } },
    { id: "stripe-tilt", label: "Stripe 3D Tilt", pro: true, patch: { bgId: "stripe-mesh", frame: "macos-light", padding: 84, radius: 20, shadow: 82, tilt: -5, ratio: "16:9" } }
  ];

  function createDefaultSlide(index) {
    return {
      name: `Slide ${index + 1}`,
      sampleKey: "saas",
      image: null,
      bgId: "indigo-cyan",
      customColor: null,
      frame: "macos-dark",
      browserUrl: "app.framecraft.dev/analytics",
      ratio: "auto",
      padding: 72,
      radius: 16,
      shadow: 65,
      tilt: 0,
      scale: 100,
      noise: true,
      spotlight: true,
      badge: "",
      headline: "",
      subhead: "",
      textPos: "top",
      watermark: !isProUnlocked(),
      annotations: []
    };
  }

  let slides = [createDefaultSlide(0)];
  let activeSlideIdx = 0;
  let activeTool = "none";
  let dragStart = null;
  let dragCurrent = null;
  let previewingProFeature = false;

  const canvas = document.getElementById("previewCanvas");
  const ctx = canvas.getContext("2d");

  // Offscreen noise tile cache
  const noiseCanvas = document.createElement("canvas");
  noiseCanvas.width = 128;
  noiseCanvas.height = 128;
  (() => {
    const nctx = noiseCanvas.getContext("2d");
    const img = nctx.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 16;
    }
    nctx.putImageData(img, 0, 0);
  })();

  // Built-in Rich Sample Mockups (100% offline procedural Canvas images)
  function buildSampleImage(kind) {
    const c = document.createElement("canvas");
    if (kind === "mobile") {
      c.width = 430;
      c.height = 760;
    } else {
      c.width = 1120;
      c.height = 680;
    }
    const g = c.getContext("2d");

    if (kind === "saas") {
      g.fillStyle = "#0b0e17";
      g.fillRect(0, 0, c.width, c.height);

      // Left nav
      g.fillStyle = "#111625";
      g.fillRect(0, 0, 220, c.height);
      g.fillStyle = "rgba(255,255,255,0.06)";
      g.fillRect(219, 0, 1, c.height);

      g.fillStyle = "#6366f1";
      roundRect(g, 24, 26, 28, 28, 8);
      g.fill();
      g.fillStyle = "#f8fafc";
      g.font = "700 16px Inter, sans-serif";
      g.fillText("PulseMetrics", 62, 46);

      const navItems = ["Overview", "Revenue", "Customers", "Funnels", "Deployments", "API Keys"];
      navItems.forEach((label, i) => {
        const y = 92 + i * 42;
        if (i === 0) {
          g.fillStyle = "rgba(99,102,241,0.22)";
          roundRect(g, 16, y - 22, 188, 34, 8);
          g.fill();
          g.fillStyle = "#e0e7ff";
        } else {
          g.fillStyle = "#94a3b8";
        }
        g.font = "500 14px Inter, sans-serif";
        g.fillText(label, 32, y);
      });

      // Header
      g.fillStyle = "#f8fafc";
      g.font = "700 24px Inter, sans-serif";
      g.fillText("Revenue & Conversion Overview", 256, 54);
      g.fillStyle = "#64748b";
      g.font = "400 13px Inter, sans-serif";
      g.fillText("Live telemetry • Last 30 days • All regions", 256, 76);

      // KPI cards
      const kpis = [
        { label: "Monthly Recurring", val: "$48,920", delta: "+24.8%", color: "#10b981" },
        { label: "Active Teams", val: "1,482", delta: "+18.2%", color: "#22d3ee" },
        { label: "Checkout Conv.", val: "6.42%", delta: "+1.9%", color: "#a855f7" }
      ];
      kpis.forEach((k, idx) => {
        const x = 256 + idx * 276;
        g.fillStyle = "#13192b";
        roundRect(g, x, 102, 256, 114, 14);
        g.fill();
        g.strokeStyle = "rgba(255,255,255,0.08)";
        g.lineWidth = 1;
        g.stroke();

        g.fillStyle = "#94a3b8";
        g.font = "500 13px Inter, sans-serif";
        g.fillText(k.label, x + 20, 134);
        g.fillStyle = "#ffffff";
        g.font = "700 30px Inter, sans-serif";
        g.fillText(k.val, x + 20, 178);
        g.fillStyle = k.color;
        g.font = "600 13px Inter, sans-serif";
        g.fillText(k.delta, x + 178, 178);
      });

      // Main chart panel
      g.fillStyle = "#13192b";
      roundRect(g, 256, 238, 808, 286, 16);
      g.fill();
      g.strokeStyle = "rgba(255,255,255,0.08)";
      g.stroke();

      g.fillStyle = "#e2e8f0";
      g.font = "600 15px Inter, sans-serif";
      g.fillText("Net Revenue Velocity (USD)", 280, 272);

      // Grid lines
      g.strokeStyle = "rgba(255,255,255,0.05)";
      for (let i = 0; i < 4; i++) {
        const y = 310 + i * 50;
        g.beginPath();
        g.moveTo(280, y);
        g.lineTo(1036, y);
        g.stroke();
      }

      // Smooth growth curve
      const pts = [455, 442, 430, 438, 412, 398, 385, 392, 360, 344, 326, 304];
      const stepX = 740 / (pts.length - 1);
      const areaGrad = g.createLinearGradient(0, 290, 0, 495);
      areaGrad.addColorStop(0, "rgba(99,102,241,0.42)");
      areaGrad.addColorStop(1, "rgba(99,102,241,0.0)");

      g.beginPath();
      g.moveTo(284, 490);
      pts.forEach((y, i) => g.lineTo(284 + i * stepX, y));
      g.lineTo(284 + (pts.length - 1) * stepX, 490);
      g.closePath();
      g.fillStyle = areaGrad;
      g.fill();

      g.beginPath();
      pts.forEach((y, i) => {
        const x = 284 + i * stepX;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      });
      g.strokeStyle = "#818cf8";
      g.lineWidth = 3.5;
      g.stroke();

      // Sensitive API key row (great demo for Privacy Blur!)
      g.fillStyle = "#13192b";
      roundRect(g, 256, 544, 808, 102, 14);
      g.fill();
      g.strokeStyle = "rgba(255,255,255,0.08)";
      g.stroke();
      g.fillStyle = "#94a3b8";
      g.font = "600 12px Inter, sans-serif";
      g.fillText("LIVE PRODUCTION WEBHOOK SECRET (TRY PRIVACY BLUR TOOL ABOVE)", 280, 576);
      g.fillStyle = "#22d3ee";
      g.font = "600 16px monospace";
      g.fillText("demo_tok_94a8f0c2e7b14d9f8831a6e9 • billing@acme-cloud.io", 280, 612);
    } else if (kind === "code") {
      g.fillStyle = "#0d1117";
      g.fillRect(0, 0, c.width, c.height);
      const lines = [
        ["#10b981", "$ ", "#e2e8f0", "npx framecraft export ./releases/*.png --preset linear-glow --scale 4k"],
        ["#64748b", "", "#94a3b8", "  ✓ Loaded 5 release screenshots (100% local pipeline)"],
        ["#64748b", "", "#94a3b8", "  ✓ Applied Glass Bezel + Ambient Spotlight + Privacy Blur"],
        ["#22d3ee", "  → ", "#f8fafc", "dist/slide-01-hero.png        3840×2160  (412 KB)"],
        ["#22d3ee", "  → ", "#f8fafc", "dist/slide-02-analytics.png   3840×2160  (388 KB)"],
        ["#22d3ee", "  → ", "#f8fafc", "dist/slide-03-og-card.png     2400×1260  (219 KB)"],
        ["#64748b", "", "#64748b", ""],
        ["#c084fc", "export ", "#e2e8f0", "const renderShot = (canvas, opts) => {"],
        ["#94a3b8", "  const ", "#38bdf8", "ctx = canvas.getContext('2d', { alpha: true });"],
        ["#94a3b8", "  const ", "#fbbf24", "privacy = '100% on-device • zero cloud uploads';"],
        ["#94a3b8", "  return ", "#34d399", "composeStudioFrame(ctx, { ...opts, retina: 4 });"],
        ["#e2e8f0", "};", "", ""],
        ["#10b981", "✓ Done in 184ms ", "#94a3b8", "— Ready for Product Hunt, Docs & Show HN"]
      ];
      g.font = "500 20px ui-monospace, SFMono-Regular, Menlo, monospace";
      lines.forEach((l, i) => {
        const y = 66 + i * 44;
        g.fillStyle = l[0];
        g.fillText(l[1], 44, y);
        const w = g.measureText(l[1]).width;
        g.fillStyle = l[2];
        g.fillText(l[3], 44 + w, y);
      });
    } else {
      const grad = g.createLinearGradient(0, 0, 0, c.height);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(1, "#1e1b4b");
      g.fillStyle = grad;
      g.fillRect(0, 0, c.width, c.height);

      g.fillStyle = "#94a3b8";
      g.font = "600 14px Inter, sans-serif";
      g.fillText("9:41", 32, 38);
      g.fillStyle = "#fff";
      g.font = "700 26px Inter, sans-serif";
      g.fillText("Focus Wallet", 32, 102);

      g.fillStyle = "rgba(255,255,255,0.08)";
      roundRect(g, 28, 128, 374, 152, 22);
      g.fill();
      g.fillStyle = "#cbd5e1";
      g.font = "500 14px Inter, sans-serif";
      g.fillText("Available Balance", 52, 168);
      g.fillStyle = "#ffffff";
      g.font = "800 40px Inter, sans-serif";
      g.fillText("$12,840.50", 52, 222);
      g.fillStyle = "#34d399";
      g.font = "600 14px Inter, sans-serif";
      g.fillText("▲ +14.2% this month", 52, 256);

      const txs = [
        ["Stripe Payout", "+$1,240.00", "#34d399"],
        ["Payhip Direct Sale", "+$15.00", "#34d399"],
        ["Cloudflare Domain", "-$10.44", "#f87171"],
        ["Pro License Pack", "+$15.00", "#34d399"]
      ];
      txs.forEach((t, i) => {
        const y = 318 + i * 86;
        g.fillStyle = "rgba(15,23,42,0.7)";
        roundRect(g, 28, y, 374, 70, 16);
        g.fill();
        g.fillStyle = "#f8fafc";
        g.font = "600 16px Inter, sans-serif";
        g.fillText(t[0], 48, y + 41);
        g.fillStyle = t[2];
        g.font = "700 16px Inter, sans-serif";
        g.fillText(t[1], 294, y + 41);
      });
    }
    return c;
  }

  const SAMPLE_CACHE = {
    saas: buildSampleImage("saas"),
    code: buildSampleImage("code"),
    mobile: buildSampleImage("mobile")
  };

  function currentSlide() {
    return slides[activeSlideIdx];
  }

  function currentImageSource(slide) {
    return slide.image || SAMPLE_CACHE[slide.sampleKey || "saas"];
  }

  function roundRect(c, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  }

  function computeCanvasSize(slide, img) {
    const pad = slide.padding;
    const chromeH = slide.frame === "macos-dark" || slide.frame === "macos-light" ? 38
      : slide.frame === "browser" ? 46
      : slide.frame === "iphone" ? 34
      : 0;
    const textBlockH = (slide.badge || slide.headline || slide.subhead) ? 116 : 0;

    if (slide.ratio === "16:9") return { w: 1280, h: 720, chromeH, textBlockH };
    if (slide.ratio === "og") return { w: 1200, h: 630, chromeH, textBlockH };
    if (slide.ratio === "ph") return { w: 1270, h: 760, chromeH, textBlockH };
    if (slide.ratio === "1:1") return { w: 1080, h: 1080, chromeH, textBlockH };
    if (slide.ratio === "4:5") return { w: 1080, h: 1350, chromeH, textBlockH };

    const maxBaseW = 1160;
    const ratio = Math.min(1, maxBaseW / img.width);
    const iw = Math.round(img.width * ratio);
    const ih = Math.round(img.height * ratio);
    const framePad = slide.frame === "glass" ? 20 : slide.frame === "iphone" ? 28 : 0;
    return {
      w: Math.max(640, iw + pad * 2 + framePad * 2),
      h: Math.max(420, ih + chromeH + pad * 2 + framePad * 2 + textBlockH),
      chromeH,
      textBlockH
    };
  }

  function renderSlideToCanvas(slide, targetCanvas, exportMultiplier = 1) {
    const img = currentImageSource(slide);
    const dims = computeCanvasSize(slide, img);
    const W = dims.w;
    const H = dims.h;

    targetCanvas.width = Math.round(W * exportMultiplier);
    targetCanvas.height = Math.round(H * exportMultiplier);

    const c = targetCanvas.getContext("2d");
    c.save();
    c.scale(exportMultiplier, exportMultiplier);
    c.clearRect(0, 0, W, H);

    // 1. Background
    const bgDef = BACKGROUNDS.find(b => b.id === slide.bgId) || BACKGROUNDS[0];
    if (slide.customColor) {
      c.fillStyle = slide.customColor;
      c.fillRect(0, 0, W, H);
    } else if (!bgDef.transparent) {
      const rad = (bgDef.angle || 135) * Math.PI / 180;
      const cx = W / 2;
      const cy = H / 2;
      const len = Math.hypot(W, H) / 2;
      const grad = c.createLinearGradient(
        cx - Math.cos(rad) * len,
        cy - Math.sin(rad) * len,
        cx + Math.cos(rad) * len,
        cy + Math.sin(rad) * len
      );
      bgDef.stops.forEach((col, i) => grad.addColorStop(i / (bgDef.stops.length - 1), col));
      c.fillStyle = grad;
      c.fillRect(0, 0, W, H);
    }

    // Spotlight
    if (slide.spotlight && !bgDef.transparent) {
      const sp = c.createRadialGradient(W * 0.5, H * 0.25, 20, W * 0.5, H * 0.35, Math.max(W, H) * 0.72);
      sp.addColorStop(0, "rgba(255,255,255,0.22)");
      sp.addColorStop(0.5, "rgba(255,255,255,0.03)");
      sp.addColorStop(1, "rgba(0,0,0,0.25)");
      c.fillStyle = sp;
      c.fillRect(0, 0, W, H);
    }

    // Film grain noise
    if (slide.noise && !bgDef.transparent) {
      const pat = c.createPattern(noiseCanvas, "repeat");
      if (pat) {
        c.fillStyle = pat;
        c.fillRect(0, 0, W, H);
      }
    }

    // 2. Optional Headline Banner
    const hasText = Boolean(slide.badge || slide.headline || slide.subhead);
    const textAreaH = hasText ? 116 : 0;
    const isLightBg = bgDef.id === "slate-frost" || bgDef.id === "arc-rose";
    const textColorMain = isLightBg ? "#0f172a" : "#ffffff";
    const textColorSub = isLightBg ? "rgba(15,23,42,0.72)" : "rgba(255,255,255,0.82)";

    if (hasText) {
      const baseY = slide.textPos === "top" ? 36 : H - textAreaH + 14;
      c.save();
      c.textAlign = "center";
      let cursorY = baseY;
      if (slide.badge) {
        c.font = "700 12px Inter, sans-serif";
        const bw = c.measureText(slide.badge.toUpperCase()).width + 24;
        c.fillStyle = isLightBg ? "rgba(15,23,42,0.1)" : "rgba(255,255,255,0.16)";
        roundRect(c, W / 2 - bw / 2, cursorY - 14, bw, 24, 999);
        c.fill();
        c.fillStyle = textColorMain;
        c.fillText(slide.badge.toUpperCase(), W / 2, cursorY + 2);
        cursorY += 34;
      }
      if (slide.headline) {
        c.fillStyle = textColorMain;
        c.font = "800 34px Inter, sans-serif";
        c.fillText(slide.headline, W / 2, cursorY + 12);
        cursorY += 34;
      }
      if (slide.subhead) {
        c.fillStyle = textColorSub;
        c.font = "500 16px Inter, sans-serif";
        c.fillText(slide.subhead, W / 2, cursorY + 12);
      }
      c.restore();
    }

    // 3. Calculate Screenshot Frame Box
    const pad = slide.padding;
    const topOffset = hasText && slide.textPos === "top" ? textAreaH : 0;
    const bottomOffset = hasText && slide.textPos === "bottom" ? textAreaH : 0;
    const availW = Math.max(200, W - pad * 2);
    const availH = Math.max(160, H - pad * 2 - topOffset - bottomOffset);

    const bezel = slide.frame === "glass" ? 16 : slide.frame === "iphone" ? 16 : 0;
    const chromeH = dims.chromeH;

    const scaleFactor = (slide.scale || 100) / 100;
    const fitScale = Math.min(
      (availW - bezel * 2) / img.width,
      (availH - bezel * 2 - chromeH) / img.height
    ) * scaleFactor;

    const drawW = Math.round(img.width * fitScale);
    const drawH = Math.round(img.height * fitScale);
    const boxW = drawW + bezel * 2;
    const boxH = drawH + chromeH + bezel * 2;
    const boxX = Math.round((W - boxW) / 2);
    const boxY = Math.round(topOffset + pad + (availH - boxH) / 2);

    // Save frame metrics on slide for annotation coordinate mapping
    slide._metrics = {
      W, H,
      imgX: boxX + bezel,
      imgY: boxY + bezel + chromeH,
      imgW: drawW,
      imgH: drawH
    };

    // 4. Draw Framed Window with Shadow & Tilt
    c.save();
    if (slide.tilt !== 0) {
      const cx = boxX + boxW / 2;
      const cy = boxY + boxH / 2;
      c.translate(cx, cy);
      c.rotate((slide.tilt * Math.PI) / 180);
      c.transform(1, slide.tilt * 0.004, -slide.tilt * 0.006, 1, 0, 0);
      c.translate(-cx, -cy);
    }

    const r = slide.radius;
    const shadowStrength = (slide.shadow || 0) / 100;
    if (shadowStrength > 0) {
      c.save();
      c.shadowColor = `rgba(0, 0, 0, ${(0.58 * shadowStrength).toFixed(2)})`;
      c.shadowBlur = Math.round(68 * shadowStrength);
      c.shadowOffsetY = Math.round(28 * shadowStrength);
      c.fillStyle = "#0b0d14";
      roundRect(c, boxX, boxY, boxW, boxH, r);
      c.fill();
      c.restore();
    }

    // Outer frame surface
    if (slide.frame === "glass") {
      c.fillStyle = "rgba(255,255,255,0.16)";
      roundRect(c, boxX, boxY, boxW, boxH, r + 6);
      c.fill();
      c.strokeStyle = "rgba(255,255,255,0.34)";
      c.lineWidth = 1.5;
      c.stroke();
    } else if (slide.frame === "iphone") {
      c.fillStyle = "#090a0f";
      roundRect(c, boxX, boxY, boxW, boxH, Math.max(r, 34));
      c.fill();
      c.strokeStyle = "rgba(255,255,255,0.22)";
      c.lineWidth = 2.5;
      c.stroke();
      // Dynamic island
      c.fillStyle = "#000000";
      roundRect(c, boxX + boxW / 2 - 42, boxY + 11, 84, 18, 9);
      c.fill();
    }

    // Inner clipped window
    const innerX = boxX + bezel;
    const innerY = boxY + bezel;
    const innerW = drawW;
    const innerH = drawH + chromeH;
    const innerR = slide.frame === "iphone" ? Math.max(18, r) : r;

    c.save();
    roundRect(c, innerX, innerY, innerW, innerH, innerR);
    c.clip();

    // Window chrome
    if (slide.frame === "macos-dark" || slide.frame === "macos-light" || slide.frame === "browser") {
      const darkChrome = slide.frame !== "macos-light";
      c.fillStyle = darkChrome ? "#181b26" : "#eceff4";
      c.fillRect(innerX, innerY, innerW, chromeH);

      // Traffic lights
      const dots = ["#ff5f57", "#febc2e", "#28c840"];
      dots.forEach((col, i) => {
        c.beginPath();
        c.arc(innerX + 20 + i * 20, innerY + chromeH / 2, 6, 0, Math.PI * 2);
        c.fillStyle = col;
        c.fill();
      });

      if (slide.frame === "browser") {
        const barW = Math.min(420, innerW - 180);
        const barX = innerX + (innerW - barW) / 2;
        c.fillStyle = "rgba(255,255,255,0.08)";
        roundRect(c, barX, innerY + 10, barW, 26, 7);
        c.fill();
        c.fillStyle = "#94a3b8";
        c.font = "500 12px Inter, sans-serif";
        c.textAlign = "center";
        c.fillText("🔒 " + (slide.browserUrl || "yourapp.com"), barX + barW / 2, innerY + 27);
        c.textAlign = "left";
      }

      c.fillStyle = darkChrome ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)";
      c.fillRect(innerX, innerY + chromeH - 1, innerW, 1);
    }

    // Draw actual screenshot
    c.drawImage(img, innerX, innerY + chromeH, drawW, drawH);

    // 5. Render Annotations (mapped cleanly inside screenshot coordinates)
    const allAnnos = dragStart && dragCurrent && (activeTool === "blur" || activeTool === "box")
      ? [...slide.annotations, { type: activeTool, x1: dragStart.x, y1: dragStart.y, x2: dragCurrent.x, y2: dragCurrent.y }]
      : slide.annotations;

    let stepCounter = 0;
    allAnnos.forEach((a) => {
      if (a.type === "blur") {
        const rx = innerX + Math.min(a.x1, a.x2) * drawW;
        const ry = innerY + chromeH + Math.min(a.y1, a.y2) * drawH;
        const rw = Math.abs(a.x2 - a.x1) * drawW;
        const rh = Math.abs(a.y2 - a.y1) * drawH;
        if (rw > 4 && rh > 4) {
          // Pixelated redaction block (100% irreversible in exported PNG)
          const pxSize = Math.max(8, Math.round(Math.min(rw, rh) / 3));
          const sx = Math.max(0, Math.min(a.x1, a.x2) * img.width);
          const sy = Math.max(0, Math.min(a.y1, a.y2) * img.height);
          const sw = Math.max(1, Math.abs(a.x2 - a.x1) * img.width);
          const sh = Math.max(1, Math.abs(a.y2 - a.y1) * img.height);

          const tmp = document.createElement("canvas");
          tmp.width = Math.max(4, Math.round(rw / pxSize));
          tmp.height = Math.max(4, Math.round(rh / pxSize));
          const tctx = tmp.getContext("2d");
          tctx.drawImage(img, sx, sy, sw, sh, 0, 0, tmp.width, tmp.height);

          c.save();
          roundRect(c, rx, ry, rw, rh, 6);
          c.clip();
          c.imageSmoothingEnabled = false;
          c.drawImage(tmp, 0, 0, tmp.width, tmp.height, rx, ry, rw, rh);
          c.fillStyle = "rgba(15,23,42,0.22)";
          c.fillRect(rx, ry, rw, rh);
          c.restore();
          c.imageSmoothingEnabled = true;
        }
      } else if (a.type === "box") {
        const rx = innerX + Math.min(a.x1, a.x2) * drawW;
        const ry = innerY + chromeH + Math.min(a.y1, a.y2) * drawH;
        const rw = Math.abs(a.x2 - a.x1) * drawW;
        const rh = Math.abs(a.y2 - a.y1) * drawH;
        if (rw > 4 && rh > 4) {
          c.save();
          c.strokeStyle = "#22d3ee";
          c.lineWidth = 3;
          c.shadowColor = "rgba(34,211,238,0.65)";
          c.shadowBlur = 12;
          roundRect(c, rx, ry, rw, rh, 8);
          c.stroke();
          c.restore();
        }
      } else if (a.type === "step") {
        stepCounter += 1;
        const px = innerX + a.x1 * drawW;
        const py = innerY + chromeH + a.y1 * drawH;
        c.save();
        c.shadowColor = "rgba(0,0,0,0.45)";
        c.shadowBlur = 10;
        c.beginPath();
        c.arc(px, py, 16, 0, Math.PI * 2);
        c.fillStyle = "#6366f1";
        c.fill();
        c.lineWidth = 2.5;
        c.strokeStyle = "#ffffff";
        c.stroke();
        c.fillStyle = "#ffffff";
        c.font = "800 14px Inter, sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(String(stepCounter), px, py + 1);
        c.restore();
      }
    });

    c.restore(); // end inner clip

    // Subtle crisp inner highlight border
    c.strokeStyle = "rgba(255,255,255,0.14)";
    c.lineWidth = 1;
    roundRect(c, innerX, innerY, innerW, innerH, innerR);
    c.stroke();
    c.restore(); // end tilt/window

    // 6. Subtle Free-Edition Corner Badge (hidden in Pro)
    const showWatermark = !isProUnlocked() || slide.watermark;
    if (showWatermark && !isProUnlocked()) {
      c.save();
      const label = previewingProFeature ? "FrameCraft Pro Preview" : "Made with FrameCraft";
      c.font = "600 12px Inter, sans-serif";
      const lw = c.measureText(label).width + 20;
      const bx = W - lw - 16;
      const by = H - 36;
      c.fillStyle = "rgba(9, 10, 15, 0.56)";
      roundRect(c, bx, by, lw, 24, 999);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.84)";
      c.fillText(label, bx + 10, by + 16);
      c.restore();
    }

    c.restore();
    return { W, H };
  }

  function render() {
    const slide = currentSlide();
    const { W, H } = renderSlideToCanvas(slide, canvas, 1);
    const scaleMult = Number(document.getElementById("exportScale").value) || 2;
    document.getElementById("canvasMeta").textContent =
      `Canvas ${W} × ${H} px • Export ${W * scaleMult} × ${H * scaleMult} px • 100% Local`;
  }

  // UI Builders & Sync
  function buildPresetButtons() {
    const grid = document.getElementById("presetGrid");
    grid.innerHTML = "";
    const unlocked = isProUnlocked();
    PRESETS.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn" + (p.pro && !unlocked ? " locked" : "");
      btn.textContent = p.label;
      btn.addEventListener("click", () => {
        const s = currentSlide();
        Object.assign(s, p.patch, { customColor: null });
        previewingProFeature = Boolean(p.pro && !unlocked);
        syncControlsFromSlide();
        render();
        if (p.pro && !unlocked) {
          showToast(`Previewing Pro preset "${p.label}" — unlock lifetime Pro ($15) to export clean.`);
        }
      });
      grid.appendChild(btn);
    });
  }

  function buildBgSwatches() {
    const grid = document.getElementById("bgSwatches");
    grid.innerHTML = "";
    const unlocked = isProUnlocked();
    const s = currentSlide();
    BACKGROUNDS.forEach((bg) => {
      const el = document.createElement("button");
      el.type = "button";
      el.title = bg.name + (bg.pro && !unlocked ? " (Pro)" : "");
      el.className = "swatch" + (s.bgId === bg.id && !s.customColor ? " active" : "") + (bg.pro && !unlocked ? " locked" : "");
      el.style.background = bg.css;
      el.addEventListener("click", () => {
        s.bgId = bg.id;
        s.customColor = null;
        previewingProFeature = Boolean(bg.pro && !unlocked);
        buildBgSwatches();
        render();
      });
      grid.appendChild(el);
    });
  }

  function renderSlideStrip() {
    const strip = document.getElementById("slideStrip");
    strip.querySelectorAll(".slide-pill").forEach(n => n.remove());
    const addBtn = document.getElementById("addSlideBtn");
    slides.forEach((sl, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "slide-pill" + (idx === activeSlideIdx ? " active" : "");
      b.textContent = sl.name;
      b.addEventListener("click", () => {
        activeSlideIdx = idx;
        syncControlsFromSlide();
        renderSlideStrip();
        render();
      });
      strip.insertBefore(b, addBtn);
    });
  }

  function syncControlsFromSlide() {
    const s = currentSlide();
    document.querySelectorAll("#frameGrid .chip-btn").forEach(b => b.classList.toggle("active", b.dataset.frame === s.frame));
    document.querySelectorAll("#ratioGrid .chip-btn").forEach(b => b.classList.toggle("active", b.dataset.ratio === s.ratio));
    document.querySelectorAll("[data-sample]").forEach(b => b.classList.toggle("active", !s.image && b.dataset.sample === s.sampleKey));
    document.querySelectorAll("[data-textpos]").forEach(b => b.classList.toggle("active", b.dataset.textpos === s.textPos));

    document.getElementById("browserUrlWrap").style.display = s.frame === "browser" ? "block" : "none";
    document.getElementById("browserUrlInput").value = s.browserUrl;
    document.getElementById("rangePadding").value = s.padding;
    document.getElementById("valPadding").textContent = `${s.padding}px`;
    document.getElementById("rangeRadius").value = s.radius;
    document.getElementById("valRadius").textContent = `${s.radius}px`;
    document.getElementById("rangeShadow").value = s.shadow;
    document.getElementById("valShadow").textContent = `${s.shadow}%`;
    document.getElementById("rangeTilt").value = s.tilt;
    document.getElementById("valTilt").textContent = `${s.tilt}°`;
    document.getElementById("rangeScale").value = s.scale;
    document.getElementById("valScale").textContent = `${s.scale}%`;
    document.getElementById("noiseToggle").checked = s.noise;
    document.getElementById("spotlightToggle").checked = s.spotlight;
    document.getElementById("badgeTextInput").value = s.badge || "";
    document.getElementById("headlineInput").value = s.headline || "";
    document.getElementById("subheadInput").value = s.subhead || "";
    document.getElementById("watermarkToggle").checked = !isProUnlocked() ? true : s.watermark;
    buildBgSwatches();
  }

  function updateProUI() {
    const unlocked = isProUnlocked();
    const badge = document.getElementById("editionBadge");
    const topBtn = document.getElementById("topProBtn");
    const unlockBtn = document.getElementById("openUnlockBtn");

    if (unlocked) {
      badge.textContent = CFG.preUnlockedPro ? "Pro Offline Edition • Unlocked" : "Pro Lifetime • Unlocked";
      topBtn.style.display = "none";
      unlockBtn.style.display = "none";
      previewingProFeature = false;
    }
    buildPresetButtons();
    buildBgSwatches();
    render();
  }

  // Image loading (Upload / Drop / Paste)
  function loadFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const s = currentSlide();
        s.image = img;
        s.annotations = [];
        syncControlsFromSlide();
        render();
        showToast(`Loaded screenshot (${img.width}×${img.height}) locally.`);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  // Modal helpers
  function openProModal(reason) {
    const modal = document.getElementById("proModal");
    if (reason) document.getElementById("proModalReason").textContent = reason;
    const checkoutBtn = document.getElementById("checkoutLinkBtn");
    const pendingNote = document.getElementById("checkoutPendingNote");
    if (CFG.proCheckoutReady && CFG.proCheckoutUrl && !CFG.proCheckoutUrl.includes("PENDING_SETUP")) {
      checkoutBtn.href = CFG.proCheckoutUrl;
      checkoutBtn.style.display = "inline-flex";
      pendingNote.style.display = "none";
    } else {
      checkoutBtn.style.display = "none";
      pendingNote.style.display = "block";
    }
    modal.classList.add("open");
  }

  function closeProModal() {
    document.getElementById("proModal").classList.remove("open");
  }

  // Canvas pointer coordinates mapped to screenshot normalized [0..1]
  function getNormalizedPoint(e) {
    const s = currentSlide();
    const m = s._metrics;
    if (!m) return null;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * m.W;
    const cy = ((e.clientY - rect.top) / rect.height) * m.H;
    const nx = Math.max(0, Math.min(1, (cx - m.imgX) / m.imgW));
    const ny = Math.max(0, Math.min(1, (cy - m.imgY) / m.imgH));
    return { x: nx, y: ny };
  }

  // Event Wiring
  function bindEvents() {
    const dz = document.getElementById("dropzone");
    const fi = document.getElementById("fileInput");

    dz.addEventListener("click", () => fi.click());
    dz.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") fi.click(); });
    fi.addEventListener("change", (e) => { if (e.target.files[0]) loadFile(e.target.files[0]); });
    dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
    dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
    dz.addEventListener("drop", (e) => {
      e.preventDefault();
      dz.classList.remove("dragover");
      if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
    });

    window.addEventListener("paste", (e) => {
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          loadFile(item.getAsFile());
          break;
        }
      }
    });

    document.querySelectorAll("[data-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = currentSlide();
        s.image = null;
        s.sampleKey = btn.dataset.sample;
        s.annotations = [];
        syncControlsFromSlide();
        render();
      });
    });

    document.querySelectorAll("#frameGrid .chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentSlide().frame = btn.dataset.frame;
        syncControlsFromSlide();
        render();
      });
    });

    document.querySelectorAll("#ratioGrid .chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentSlide().ratio = btn.dataset.ratio;
        syncControlsFromSlide();
        render();
      });
    });

    document.getElementById("browserUrlInput").addEventListener("input", (e) => {
      currentSlide().browserUrl = e.target.value;
      render();
    });

    document.getElementById("customColorInput").addEventListener("input", (e) => {
      currentSlide().customColor = e.target.value;
      buildBgSwatches();
      render();
    });

    const ranges = [
      ["rangePadding", "padding", "valPadding", "px"],
      ["rangeRadius", "radius", "valRadius", "px"],
      ["rangeShadow", "shadow", "valShadow", "%"],
      ["rangeTilt", "tilt", "valTilt", "°"],
      ["rangeScale", "scale", "valScale", "%"]
    ];
    ranges.forEach(([id, prop, valId, unit]) => {
      document.getElementById(id).addEventListener("input", (e) => {
        const v = Number(e.target.value);
        currentSlide()[prop] = v;
        document.getElementById(valId).textContent = `${v}${unit}`;
        render();
      });
    });

    document.getElementById("noiseToggle").addEventListener("change", (e) => { currentSlide().noise = e.target.checked; render(); });
    document.getElementById("spotlightToggle").addEventListener("change", (e) => { currentSlide().spotlight = e.target.checked; render(); });
    document.getElementById("badgeTextInput").addEventListener("input", (e) => { currentSlide().badge = e.target.value; render(); });
    document.getElementById("headlineInput").addEventListener("input", (e) => { currentSlide().headline = e.target.value; render(); });
    document.getElementById("subheadInput").addEventListener("input", (e) => { currentSlide().subhead = e.target.value; render(); });

    document.querySelectorAll("[data-textpos]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentSlide().textPos = btn.dataset.textpos;
        syncControlsFromSlide();
        render();
      });
    });

    document.getElementById("watermarkToggle").addEventListener("change", (e) => {
      if (!isProUnlocked() && !e.target.checked) {
        e.target.checked = true;
        openProModal("Removing the corner badge is included in the $15 Lifetime Pro Pack — pay once, export clean forever.");
        return;
      }
      currentSlide().watermark = e.target.checked;
      render();
    });

    // Annotation tools
    document.querySelectorAll("[data-tool]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTool = btn.dataset.tool;
        document.querySelectorAll("[data-tool]").forEach(b => b.classList.toggle("active", b === btn));
        canvas.style.cursor = activeTool === "none" ? "default" : "crosshair";
      });
    });

    canvas.addEventListener("pointerdown", (e) => {
      if (activeTool === "none") return;
      const pt = getNormalizedPoint(e);
      if (!pt) return;
      if (activeTool === "step") {
        currentSlide().annotations.push({ type: "step", x1: pt.x, y1: pt.y });
        render();
        return;
      }
      dragStart = pt;
      dragCurrent = pt;
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!dragStart) return;
      dragCurrent = getNormalizedPoint(e);
      render();
    });

    window.addEventListener("pointerup", () => {
      if (!dragStart || !dragCurrent) return;
      if (Math.hypot(dragCurrent.x - dragStart.x, dragCurrent.y - dragStart.y) > 0.015) {
        currentSlide().annotations.push({
          type: activeTool,
          x1: dragStart.x,
          y1: dragStart.y,
          x2: dragCurrent.x,
          y2: dragCurrent.y
        });
      }
      dragStart = null;
      dragCurrent = null;
      render();
    });

    document.getElementById("undoAnnoBtn").addEventListener("click", () => {
      currentSlide().annotations.pop();
      render();
    });

    document.getElementById("clearAnnoBtn").addEventListener("click", () => {
      currentSlide().annotations = [];
      render();
    });

    // Slides
    document.getElementById("addSlideBtn").addEventListener("click", () => {
      const next = createDefaultSlide(slides.length);
      slides.push(next);
      activeSlideIdx = slides.length - 1;
      syncControlsFromSlide();
      renderSlideStrip();
      render();
      showToast(`Added ${next.name}`);
    });

    // Export scale guard for 3x 4K
    document.getElementById("exportScale").addEventListener("change", (e) => {
      if (Number(e.target.value) >= 3 && !isProUnlocked()) {
        e.target.value = "2";
        openProModal("3x / 4K Ultra-HD export is included in FrameCraft Pro ($15 one-time).");
      }
      render();
    });

    // Single export
    document.getElementById("downloadBtn").addEventListener("click", () => {
      const scale = Number(document.getElementById("exportScale").value) || 2;
      if (scale >= 3 && !isProUnlocked()) {
        openProModal("Unlock 4K Retina exports with FrameCraft Pro ($15 one-time).");
        return;
      }
      const fmt = document.getElementById("exportFormat").value;
      const mime = fmt === "jpeg" ? "image/jpeg" : fmt === "webp" ? "image/webp" : "image/png";
      const out = document.createElement("canvas");
      renderSlideToCanvas(currentSlide(), out, scale);
      const link = document.createElement("a");
      link.download = `framecraft-slide-${activeSlideIdx + 1}-${scale}x.${fmt}`;
      link.href = out.toDataURL(mime, 0.95);
      link.click();
      showToast(`Exported ${out.width}×${out.height} ${fmt.toUpperCase()} locally!`);
    });

    // Copy to clipboard
    document.getElementById("copyBtn").addEventListener("click", async () => {
      const scale = Number(document.getElementById("exportScale").value) || 2;
      const out = document.createElement("canvas");
      renderSlideToCanvas(currentSlide(), out, Math.min(scale, isProUnlocked() ? 3 : 2));
      try {
        const blob = await new Promise(res => out.toBlob(res, "image/png"));
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        showToast("Copied PNG directly to clipboard!");
      } catch {
        showToast("Clipboard blocked by browser — use Export Image instead.");
      }
    });

    // Batch deck export (Pro)
    document.getElementById("exportDeckBtn").addEventListener("click", () => {
      if (!isProUnlocked()) {
        openProModal("Batch multi-slide export is included in FrameCraft Pro ($15 one-time) — build and export entire Product Hunt / Changelog decks in one click.");
        return;
      }
      const scale = Number(document.getElementById("exportScale").value) || 2;
      const fmt = document.getElementById("exportFormat").value;
      const mime = fmt === "jpeg" ? "image/jpeg" : fmt === "webp" ? "image/webp" : "image/png";
      slides.forEach((sl, idx) => {
        setTimeout(() => {
          const out = document.createElement("canvas");
          renderSlideToCanvas(sl, out, scale);
          const link = document.createElement("a");
          link.download = `framecraft-deck-slide-${idx + 1}-${scale}x.${fmt}`;
          link.href = out.toDataURL(mime, 0.95);
          link.click();
        }, idx * 240);
      });
      showToast(`Exporting ${slides.length} slides at ${scale}x...`);
    });

    // Modal triggers
    document.getElementById("topProBtn").addEventListener("click", () => openProModal());
    document.getElementById("pricingProBtn").addEventListener("click", () => openProModal());
    document.getElementById("openUnlockBtn").addEventListener("click", () => openProModal("Enter the License Key from your Payhip Pro Pack download to unlock all Pro features right here."));
    document.getElementById("closeModalBtn").addEventListener("click", closeProModal);
    document.getElementById("proModal").addEventListener("click", (e) => { if (e.target.id === "proModal") closeProModal(); });

    document.getElementById("activateKeyBtn").addEventListener("click", () => {
      const raw = document.getElementById("licenseKeyInput").value.trim().toUpperCase();
      if (VALID_KEYS.has(raw)) {
        try { localStorage.setItem(STORAGE_KEY, "true"); } catch {}
        closeProModal();
        updateProUI();
        showToast("🎉 FrameCraft Pro unlocked! Zero watermark, 4K & all presets active.");
      } else {
        showToast("Invalid license key. Check your README-PRO.txt file.");
      }
    });
  }

  // Boot
  bindEvents();
  syncControlsFromSlide();
  renderSlideStrip();
  updateProUI();
})();

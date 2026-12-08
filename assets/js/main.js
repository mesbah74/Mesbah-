(function () {
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  if (document.body.dataset.page === "home") {
    if (window.location.hash) {
      try {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch {}
    }
    window.scrollTo(0, 0);
    window.addEventListener("load", () => window.scrollTo(0, 0), { once: true });
  }

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const base = document.body.dataset.base || ".";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     1. Populate Shared Brand, Bio, Research Interests, Contact & Socials
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-brand-copyright]").forEach((el) => {
    el.textContent = data.brand.copyright;
  });

  document.querySelectorAll("[data-avatar-initials]").forEach((el) => {
    el.textContent = data.brand.avatarInitials;
  });

  if (data.brand.avatarImage) {
    const imgSrc = `${base}/${data.brand.avatarImage}`;
    const altText = escapeHtml(data.brand.fullName || "Profile Portrait");

    const heroPortraitImg = document.getElementById("heroPortraitImg");
    if (heroPortraitImg) {
      heroPortraitImg.src = imgSrc;
      heroPortraitImg.alt = data.brand.fullName || "Profile Portrait";
    } else {
      const heroPortraitWrap = document.getElementById("heroPortraitWrap");
      if (heroPortraitWrap) {
        heroPortraitWrap.innerHTML = `<img src="${escapeHtml(imgSrc)}" alt="${altText}" />`;
      }
    }

    const aboutPortraitBox = document.getElementById("aboutPortraitBox");
    if (aboutPortraitBox) {
      aboutPortraitBox.innerHTML = `<img src="${escapeHtml(imgSrc)}" alt="${altText}" />`;
    }

    document.querySelectorAll("[data-avatar-box]").forEach((box) => {
      box.innerHTML = `<img src="${escapeHtml(imgSrc)}" alt="${altText}" />`;
    });
  }

  document.querySelectorAll("[data-version]").forEach((el) => {
    el.textContent = data.brand.version;
  });

  document.querySelectorAll("[data-marquee-text]").forEach((el) => {
    el.textContent = data.brand.marqueeText;
  });

  const locBadge = document.querySelector("[data-location-badge]");
  if (locBadge) {
    locBadge.innerHTML = escapeHtml(data.brand.locationBadge).replace(/\n/g, "<br />");
  }

  const roleLines = document.querySelector("[data-role-lines]");
  if (roleLines) {
    roleLines.innerHTML = data.brand.roleLines.map(escapeHtml).join("<br />");
  }

  const introLead = document.querySelector("[data-intro-lead]");
  if (introLead) introLead.textContent = data.home.introLead;

  const introBio = document.querySelector("[data-intro-bio]");
  if (introBio) introBio.textContent = data.home.introBio;

  const interestWrap = document.getElementById("researchInterestPills");
  if (interestWrap && Array.isArray(data.researchInterests)) {
    interestWrap.innerHTML = data.researchInterests
      .map((item) => `<span class="interest-pill">${escapeHtml(item)}</span>`)
      .join("");
  }

  const eduBadge = document.getElementById("educationQuickCard");
  if (eduBadge && data.education) {
    eduBadge.innerHTML = `
      <span class="eyebrow">Education</span>
      <p><strong>${escapeHtml(data.education.degree)}</strong></p>
      <p class="work-row-meta">${escapeHtml(data.education.university)}</p>
    `;
  }

  // Socials
  const socialLinksHtml = (data.contactPage.socials || [])
    .map(
      (s) =>
        `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
          s.label
        )}</a>`
    )
    .join("");

  document.querySelectorAll("[data-socials]").forEach((el) => {
    el.innerHTML = socialLinksHtml;
  });

  // Footer contact pills
  const footerPills = document.getElementById("footerContactPills");
  if (footerPills) {
    const pills = [];
    if (data.contactPage.email) {
      pills.push(
        `<a href="mailto:${escapeHtml(data.contactPage.email)}" class="pill-btn magnetic"><span class="btn-fill"></span><span class="btn-text">${escapeHtml(
          data.contactPage.email
        )}</span></a>`
      );
    }
    if (data.contactPage.phone) {
      pills.push(
        `<a href="tel:${escapeHtml(data.contactPage.phone)}" class="pill-btn magnetic"><span class="btn-fill"></span><span class="btn-text">${escapeHtml(
          data.contactPage.phone
        )}</span></a>`
      );
    }
    footerPills.innerHTML = pills.join("");
  }

  /* ------------------------------------------------------------------------
     2. Interactive 3D Live ML Knowledge Graph (Home)
     ------------------------------------------------------------------------ */
  const graphCanvas = document.getElementById("knowledgeGraphCanvas");
  const graphStage = document.getElementById("knowledgeGraphStage");
  const graphScale = document.getElementById("knowledgeGraphScale");
  if (graphCanvas && data.knowledgeGraph) {
    const leftIds = ["education", "research", "experience"];
    const rightIds = ["projects", "skills", "contact"];
    const nodeMap = new Map(data.knowledgeGraph.nodes.map((n) => [n.id, n]));

    const BRANCH_COLORS = {
      education: "#455ce9",
      research: "#6366f1",
      experience: "#0d9488",
      activities: "#c5962b",
      projects: "#c5962b",
      skills: "#0d9488",
      contact: "#455ce9"
    };

    const renderNode = (node) => {
      const targetRel = node.target || "#top";
      const targetHref = targetRel.startsWith("#") ? targetRel : `${base}/${targetRel}`;
      const rows = (node.fields || [])
        .map((f) => {
          const icon =
            f.kind === "pk"
              ? '<span class="dot-pk">◆</span>'
              : f.kind === "fk"
              ? '<span class="dot-fk">◇</span>'
              : "<span>·</span>";
          return `<div class="schema-row"><span class="schema-key">${icon}${escapeHtml(
            f.key
          )}</span><span class="schema-val">${escapeHtml(f.val)}</span></div>`;
        })
        .join("");
      const accent = BRANCH_COLORS[node.id] || "#455ce9";
      return `
        <a href="${escapeHtml(targetHref)}" class="schema-node schema-node-${escapeHtml(
        node.id
      )}" style="--branch-color:${accent};" data-node-id="${escapeHtml(
        node.id
      )}" data-node-title="${escapeHtml(node.title)}" data-cpp-type="${escapeHtml(
        node.cppType || "Section"
      )}" data-target-route="${escapeHtml(targetRel)}" data-links="person">
          <div class="schema-node-head"><span>${escapeHtml(node.title)}</span><span>↗</span></div>
          <div class="schema-node-body">${rows}</div>
        </a>
      `;
    };

    const renderCenterPortraitHub = (center) => {
      const portraitSrc = escapeHtml(data.brand.avatarImage || "assets/img/mesbah.png");
      const allTargets = data.knowledgeGraph.nodes.map((n) => n.id).join(",");
      return `
        <a href="#top" class="graph-portrait-hub" data-node-id="person" data-node-title="${escapeHtml(
        center.title || "mesbah_bhuiyan"
      )}" data-cpp-type="${escapeHtml(center.cppType || "Profile")}" data-target-route="#top" data-links="${escapeHtml(
        allTargets
      )}" aria-label="Profile — Mesbah Uddin Bhuiyan">
          <svg class="hub-orbital-svg" viewBox="0 0 260 260" aria-hidden="true">
            <circle cx="130" cy="130" r="118" class="hub-ring-base" />
            <circle cx="130" cy="130" r="118" class="hub-ring-arc hub-arc-indigo" />
            <circle cx="130" cy="130" r="118" class="hub-ring-arc hub-arc-gold" />
            <circle cx="130" cy="130" r="118" class="hub-ring-arc hub-arc-teal" />
          </svg>
          <span class="hub-avatar-circle">
            <img src="${portraitSrc}" alt="${escapeHtml(data.brand.fullName || "Mesbah Uddin Bhuiyan")}" />
          </span>
          <span class="hub-name-pill">${escapeHtml(center.title || "mesbah_bhuiyan")} <span aria-hidden="true">↗</span></span>
        </a>
      `;
    };

    const leftHtml = leftIds.map((id) => nodeMap.get(id)).filter(Boolean).map((n) => renderNode(n)).join("");
    const centerExtra = nodeMap.get("activities");
    const centerHtml =
      renderCenterPortraitHub(data.knowledgeGraph.center) +
      (centerExtra ? renderNode(centerExtra) : "");
    const rightHtml = rightIds.map((id) => nodeMap.get(id)).filter(Boolean).map((n) => renderNode(n)).join("");

    graphCanvas.innerHTML = `
      <canvas class="graph-bg-particles" id="graphBgParticles" aria-hidden="true"></canvas>
      <svg class="graph-svg" id="knowledgeGraphSvg" aria-hidden="true"></svg>
      <div class="graph-col graph-col-left">${leftHtml}</div>
      <div class="graph-col graph-col-center">${centerHtml}</div>
      <div class="graph-col graph-col-right">${rightHtml}</div>
    `;

    const svg = document.getElementById("knowledgeGraphSvg");
    const bgCanvas = document.getElementById("graphBgParticles");

    // Compute un-transformed local layout coordinates relative to graphCanvas
    const getLocalBox = (el) => {
      let x = 0;
      let y = 0;
      let cur = el;
      while (cur && cur !== graphCanvas) {
        x += cur.offsetLeft;
        y += cur.offsetTop;
        cur = cur.offsetParent;
      }
      return { x, y, w: el.offsetWidth, h: el.offsetHeight };
    };

    let pulseTracks = [];
    const drawEdges = () => {
      if (!svg) return;
      const centerEl = graphCanvas.querySelector('[data-node-id="person"]');
      if (!centerEl) return;

      const cBox = getLocalBox(centerEl);
      const hubCx = cBox.x + cBox.w / 2;
      const hubCy = cBox.y + cBox.h / 2;
      const ringRadius = Math.min(cBox.w, cBox.h) * (118 / 260);

      const branchNodes = Array.from(graphCanvas.querySelectorAll(".schema-node[data-node-id]"));
      const pathsHtml = [];
      const dotsHtml = [];
      const pulsesHtml = [];

      branchNodes.forEach((nodeEl, idx) => {
        const nid = nodeEl.dataset.nodeId;
        const b = getLocalBox(nodeEl);
        const color = BRANCH_COLORS[nid] || "#455ce9";
        const edgeKey = `person--${nid}`;

        let tx;
        let ty;
        let d;
        let sx;
        let sy;

        if (nid === "activities") {
          tx = b.x + b.w / 2;
          ty = b.y;
          sx = hubCx;
          sy = hubCy + ringRadius;
          d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${tx.toFixed(1)} ${ty.toFixed(1)}`;
        } else {
          const isLeft = b.x + b.w / 2 < hubCx;
          tx = isLeft ? b.x + b.w : b.x;
          ty = b.y + b.h / 2;
          const theta = Math.atan2(ty - hubCy, tx - hubCx);
          sx = hubCx + ringRadius * Math.cos(theta);
          sy = hubCy + ringRadius * Math.sin(theta);

          // Step radially outward from ring dot, then angled bend horizontally into box
          const radialStep = 22;
          const rx = sx + radialStep * Math.cos(theta);
          const ry = sy + radialStep * Math.sin(theta);
          const dir = isLeft ? -1 : 1;
          const elbowX = rx + dir * Math.min(Math.abs(tx - rx) * 0.5, Math.abs(ty - ry) * 0.55 + 16);
          d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${elbowX.toFixed(1)} ${ty.toFixed(1)} L ${tx.toFixed(1)} ${ty.toFixed(1)}`;
        }

        pathsHtml.push(
          `<path class="graph-edge" style="stroke:${color};" data-edge="${edgeKey}" data-node-ref="${nid}" data-path-idx="${idx}" d="${d}" />`
        );
        dotsHtml.push(
          `<circle class="graph-ring-dot" style="fill:${color};" data-edge="${edgeKey}" cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="4.2" />`
        );
        pulsesHtml.push(
          `<circle class="graph-pulse" style="fill:${color};" data-edge="${edgeKey}" data-pulse-idx="${idx}" r="3.4" cx="0" cy="0" />`
        );
      });

      svg.innerHTML = pathsHtml.join("") + dotsHtml.join("") + pulsesHtml.join("");

      pulseTracks = Array.from(svg.querySelectorAll(".graph-edge")).map((pathEl, idx) => {
        const pulseEl = svg.querySelector(`[data-pulse-idx="${idx}"]`);
        return {
          pathEl,
          pulseEl,
          length: pathEl.getTotalLength(),
          offset: (idx * 0.23) % 1,
          speed: 0.19 + (idx % 3) * 0.04
        };
      });
    };

    const fitGraphToViewport = () => {
      if (!graphStage || !graphScale) return;
      const baseWidth = 960;
      const avail = graphStage.clientWidth;
      if (avail > 0 && avail < baseWidth) {
        const scale = avail / baseWidth;
        graphScale.style.width = `${baseWidth}px`;
        graphScale.style.transform = `scale(${scale.toFixed(4)})`;
        drawEdges();
        graphStage.style.height = `${Math.ceil(graphCanvas.offsetHeight * scale)}px`;
      } else {
        graphScale.style.width = "100%";
        graphScale.style.transform = "";
        graphStage.style.height = "";
        drawEdges();
      }
    };

    fitGraphToViewport();
    requestAnimationFrame(fitGraphToViewport);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitGraphToViewport);
    }
    window.addEventListener("resize", fitGraphToViewport);

    // Hover & Touch cross-highlighting
    const nodes = graphCanvas.querySelectorAll("[data-node-id]");
    let activeNodeId = null;
    let lastTouchTs = 0;

    const highlightNode = (node) => {
      if (!node) return;
      const id = node.dataset.nodeId;
      activeNodeId = id;
      const linked = new Set((node.dataset.links || "").split(",").filter(Boolean));
      linked.add(id);
      nodes.forEach((other) => {
        const oid = other.dataset.nodeId;
        other.classList.toggle("is-linked", linked.has(oid));
        other.classList.toggle("is-selected", oid === id);
        other.classList.toggle("is-dim", !linked.has(oid));
      });
      svg.querySelectorAll(".graph-edge, .graph-pulse, .graph-ring-dot").forEach((el) => {
        const parts = (el.dataset.edge || "").split("--");
        const active = parts.includes(id);
        el.classList.toggle("is-active", active);
        el.classList.toggle("is-dim", !active);
      });
    };

    const clearHighlight = () => {
      activeNodeId = null;
      nodes.forEach((other) => other.classList.remove("is-linked", "is-selected", "is-dim"));
      svg.querySelectorAll(".graph-edge, .graph-pulse, .graph-ring-dot").forEach((el) => el.classList.remove("is-active", "is-dim"));
    };

    let isNavigatingCpp = false;
    const runCppTransition = (node) => {
      if (isNavigatingCpp) return;
      isNavigatingCpp = true;

      const href = node.getAttribute("href") || "./";
      const nodeTitle = node.dataset.nodeTitle || "section";
      const cppType = node.dataset.cppType || "Section";
      const routeLabel = node.dataset.targetRoute || href;

      const existing = document.getElementById("cppTransitionOverlay");
      if (existing) existing.remove();

      const overlay = document.createElement("div");
      overlay.id = "cppTransitionOverlay";
      overlay.className = "cpp-transition-overlay";
      overlay.innerHTML = `
        <div class="cpp-terminal" role="dialog" aria-label="Jumping to section via C++">
          <div class="cpp-terminal-bar">
            <div class="cpp-dots"><span></span><span></span><span></span></div>
            <span>scroll_${escapeHtml(nodeTitle)}.cpp — C++20</span>
            <span>g++ -O3</span>
          </div>
          <div class="cpp-code-body">
            <div class="cpp-line"><span class="cpp-kw">#include</span> <span class="cpp-inc">&lt;mesbah/portfolio.hpp&gt;</span></div>
            <div class="cpp-line"><span class="cpp-kw">auto</span> target = <span class="cpp-fn">graph::locate</span>&lt;<span class="cpp-type">${escapeHtml(cppType)}</span>&gt;(<span class="cpp-str">"${escapeHtml(nodeTitle)}"</span>);</div>
            <div class="cpp-line">std::cout &lt;&lt; <span class="cpp-str">"Scrolling -&gt; ${escapeHtml(routeLabel)}"</span> &lt;&lt; std::endl;</div>
            <div class="cpp-line"><span class="cpp-kw">return</span> target.<span class="cpp-fn">scroll_focus</span>(); <span class="cpp-cm">// 0.06ms [OK]</span></div>
          </div>
          <div class="cpp-progress-wrap">
            <div class="cpp-progress-meta">
              <span id="cppExecStatus">Compiling section jump...</span>
              <span>exit 0</span>
            </div>
            <div class="cpp-progress-track"><div class="cpp-progress-fill"></div></div>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      requestAnimationFrame(() => {
        overlay.classList.add("is-active");
      });

      const lines = overlay.querySelectorAll(".cpp-line");
      lines.forEach((line, i) => {
        setTimeout(() => line.classList.add("is-shown"), 45 + i * 105);
      });

      const statusEl = overlay.querySelector("#cppExecStatus");
      setTimeout(() => {
        if (statusEl) statusEl.textContent = `Jumped -> ${routeLabel} [OK]`;
      }, 430);

      setTimeout(() => {
        overlay.classList.remove("is-active");
        setTimeout(() => overlay.remove(), 260);
        isNavigatingCpp = false;

        if (href.startsWith("#")) {
          const targetEl = document.querySelector(href);
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
            targetEl.classList.add("section-cpp-focus");
            setTimeout(() => targetEl.classList.remove("section-cpp-focus"), 1900);
            try {
              history.replaceState(null, "", href);
            } catch {}
            return;
          }
        }
        window.location.href = href;
      }, 640);
    };

    window.addEventListener("pageshow", () => {
      isNavigatingCpp = false;
      const existing = document.getElementById("cppTransitionOverlay");
      if (existing) existing.remove();
    });

    nodes.forEach((node) => {
      node.addEventListener("mouseenter", () => {
        if (Date.now() - lastTouchTs < 600) return;
        highlightNode(node);
      });

      node.addEventListener("mouseleave", () => {
        if (Date.now() - lastTouchTs < 600) return;
        clearHighlight();
      });

      node.addEventListener("click", (e) => {
        e.preventDefault();
        const isTouchMode =
          Date.now() - lastTouchTs < 1000 || window.matchMedia("(hover: none), (pointer: coarse)").matches;
        const id = node.dataset.nodeId;
        if (isTouchMode && activeNodeId !== id) {
          highlightNode(node);
          return;
        }
        runCppTransition(node);
      });
    });

    // Live 3D Particle Field + 3D Tilt + Animated Signal Pulses
    const ctx = bgCanvas ? bgCanvas.getContext("2d") : null;
    const pts = Array.from({ length: 42 }, (_, i) => ({
      x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
      y: (Math.sin(i * 78.233) * 19341.231) % 1,
      z: (i / 42) * 2 - 1,
      vx: ((i % 5) - 2) * 0.00035,
      vy: (((i + 2) % 5) - 2) * 0.00035,
      vz: ((i % 3) - 1) * 0.0012
    })).map((p) => ({ ...p, x: Math.abs(p.x), y: Math.abs(p.y) }));

    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;
    let isPointerInside = false;

    const applyStageTilt = (clientX, clientY) => {
      if (!graphStage) return;
      const rect = graphStage.getBoundingClientRect();
      const nx = (clientX - rect.left) / rect.width - 0.5;
      const ny = (clientY - rect.top) / rect.height - 0.5;
      const scale = window.innerWidth < 960 ? 0.85 : 1;
      targetRy = nx * 8 * scale;
      targetRx = -ny * 6 * scale;
    };

    if (graphStage) {
      graphStage.addEventListener("mousemove", (e) => {
        if (Date.now() - lastTouchTs < 600) return;
        isPointerInside = true;
        applyStageTilt(e.clientX, e.clientY);
      });
      graphStage.addEventListener("mouseleave", () => {
        isPointerInside = false;
      });
      graphStage.addEventListener(
        "touchstart",
        (e) => {
          lastTouchTs = Date.now();
          if (e.touches && e.touches[0]) {
            isPointerInside = true;
            applyStageTilt(e.touches[0].clientX, e.touches[0].clientY);
            const hit = document.elementFromPoint(e.touches[0].clientX, e.touches[0].clientY);
            const tappedNode = hit ? hit.closest("[data-node-id]") : null;
            if (!tappedNode) clearHighlight();
          }
        },
        { passive: true }
      );
      graphStage.addEventListener(
        "touchmove",
        (e) => {
          lastTouchTs = Date.now();
          if (e.touches && e.touches[0]) {
            isPointerInside = true;
            applyStageTilt(e.touches[0].clientX, e.touches[0].clientY);
            const hit = document.elementFromPoint(e.touches[0].clientX, e.touches[0].clientY);
            const hoveredNode = hit ? hit.closest("[data-node-id]") : null;
            if (hoveredNode) highlightNode(hoveredNode);
          }
        },
        { passive: true }
      );
      graphStage.addEventListener(
        "touchend",
        () => {
          lastTouchTs = Date.now();
          setTimeout(() => {
            isPointerInside = false;
          }, 900);
        },
        { passive: true }
      );

      document.addEventListener(
        "touchstart",
        (e) => {
          if (activeNodeId && !graphStage.contains(e.target)) {
            clearHighlight();
          }
        },
        { passive: true }
      );
    }

    let lastTime = performance.now();
    const animateGraph = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;

      // Gentle live 3D float when idle, cursor-driven 3D tilt when hovering
      if (!isPointerInside) {
        const amp = window.innerWidth < 960 ? 0.65 : 1;
        targetRx = Math.sin(t * 0.7) * 2.2 * amp;
        targetRy = Math.cos(t * 0.55) * 3.0 * amp;
      }

      curRx += (targetRx - curRx) * 0.08;
      curRy += (targetRy - curRy) * 0.08;
      graphCanvas.style.transform = `rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;

      // Animate signal pulses along SVG edges
      pulseTracks.forEach((track) => {
        if (!track.pulseEl || !track.length) return;
        const boost = activeNodeId && (track.pathEl.dataset.edge || "").split("--").includes(activeNodeId) ? 1.8 : 1;
        track.offset = (track.offset + dt * track.speed * boost) % 1;
        const pt = track.pathEl.getPointAtLength(track.offset * track.length);
        track.pulseEl.setAttribute("cx", pt.x.toFixed(1));
        track.pulseEl.setAttribute("cy", pt.y.toFixed(1));
      });

      // Animate 3D background neural lattice
      if (ctx && bgCanvas) {
        const w = (bgCanvas.width = graphCanvas.clientWidth);
        const h = (bgCanvas.height = graphCanvas.clientHeight);
        ctx.clearRect(0, 0, w, h);

        const projected = pts.map((p) => {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
          p.z += p.vz;
          if (p.z > 1 || p.z < -1) p.vz *= -1;
          const depth = 1 / (1.8 - p.z * 0.55);
          const px = (p.x - 0.5) * w * depth + w / 2 + curRy * 3.5 * p.z;
          const py = (p.y - 0.5) * h * depth + h / 2 - curRx * 3.5 * p.z;
          return { x: px, y: py, depth, z: p.z };
        });

        for (let i = 0; i < projected.length; i++) {
          for (let j = i + 1; j < projected.length; j++) {
            const dx = projected[i].x - projected[j].x;
            const dy = projected[i].y - projected[j].y;
            const dist = Math.hypot(dx, dy);
            if (dist < 145) {
              const isDarkTheme = document.documentElement.getAttribute("data-theme") !== "light";
              const alpha = (1 - dist / 145) * (isDarkTheme ? 0.24 : 0.16);
              ctx.strokeStyle = isDarkTheme
                ? `rgba(123, 143, 255, ${alpha.toFixed(3)})`
                : `rgba(69, 92, 233, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(projected[i].x, projected[i].y);
              ctx.lineTo(projected[j].x, projected[j].y);
              ctx.stroke();
            }
          }
        }

        const isDarkNode = document.documentElement.getAttribute("data-theme") !== "light";
        projected.forEach((p, idx) => {
          const r = 1.6 + p.depth * 1.4;
          ctx.fillStyle =
            idx % 4 === 0
              ? isDarkNode
                ? "rgba(234, 184, 92, 0.62)"
                : "rgba(197, 150, 43, 0.45)"
              : isDarkNode
              ? "rgba(123, 143, 255, 0.5)"
              : "rgba(69, 92, 233, 0.35)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      requestAnimationFrame(animateGraph);
    };

    requestAnimationFrame(animateGraph);
  }

  /* ------------------------------------------------------------------------
     3. Home Recent Work & /work Page Filtering + List/Grid Toggle
     ------------------------------------------------------------------------ */
  const floatingPreview = document.getElementById("floatingPreview");
  const floatingPreviewVisual = document.getElementById("floatingPreviewVisual");
  const floatingPreviewTag = document.getElementById("floatingPreviewTag");

  function attachFloatingPreview(container) {
    if (!container || !floatingPreview) return;
    const rows = container.querySelectorAll("[data-preview-title]");
    rows.forEach((row) => {
      row.addEventListener("mouseenter", () => {
        if (floatingPreviewVisual) {
          floatingPreviewVisual.style.background = row.dataset.previewAccent || "#1c1d20";
        }
        if (floatingPreviewTag) {
          floatingPreviewTag.textContent = row.dataset.previewTitle || "Project";
        }
        floatingPreview.classList.add("is-active");
      });
      row.addEventListener("mouseleave", () => {
        floatingPreview.classList.remove("is-active");
      });
    });
  }

  if (floatingPreview) {
    window.addEventListener("mousemove", (e) => {
      floatingPreview.style.left = `${e.clientX}px`;
      floatingPreview.style.top = `${e.clientY}px`;
    });
  }

  const homeRecentWork = document.getElementById("homeRecentWork");
  const totalWorkCount = document.getElementById("totalWorkCount");
  if (totalWorkCount) totalWorkCount.textContent = String(data.projects.length);

  if (homeRecentWork) {
    const recent = data.projects.slice(0, data.home.recentWorkCount || 4);
    homeRecentWork.innerHTML = recent
      .map(
        (p) => `
      <a href="${escapeHtml(p.link || "#")}" class="work-row" data-preview-title="${escapeHtml(
          p.title
        )}" data-preview-accent="${escapeHtml(p.accent || "#1c1d20")}">
        <h4 class="work-row-title">${escapeHtml(p.title)}</h4>
        <span class="work-row-meta">${escapeHtml(p.services)}</span>
      </a>`
      )
      .join("");
    attachFloatingPreview(homeRecentWork);
  }

  // Projects Showcase (GitHub Repos, Auto-Advancing Screenshot Carousel, Filters & Lightbox)
  const projectYearSelect = document.getElementById("projectYearSelect");
  const projectSortBtn = document.getElementById("projectSortBtn");
  const projectSortLabel = document.getElementById("projectSortLabel");
  const projectLangFilters = document.getElementById("projectLangFilters");
  const projectsFeaturedBlock = document.getElementById("projectsFeaturedBlock");
  const projectsSubhead = document.getElementById("projectsSubhead");
  const projectsFeaturedGrid = document.getElementById("projectsFeaturedGrid");
  const projectsMoreBlock = document.getElementById("projectsMoreBlock");
  const projectsMoreGrid = document.getElementById("projectsMoreGrid");
  const projectsPagination = document.getElementById("projectsPagination");

  const projectLightbox = document.getElementById("projectLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxLabel = document.getElementById("lightboxLabel");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");
  const lightboxPrevBtn = document.getElementById("lightboxPrevBtn");
  const lightboxNextBtn = document.getElementById("lightboxNextBtn");

  if (projectsFeaturedGrid && projectLangFilters) {
    const allProjects = Array.isArray(data.projects) ? data.projects : [];
    let activeLang = "All";
    let activeYear = "All";
    let sortMode = "featured"; // "featured" | "newest" | "oldest"
    let moreLimit = 4;
    let activeCarouselTimers = [];

    let lightboxState = { slides: [], index: 0, title: "" };

    const updateLightboxView = () => {
      if (!projectLightbox || !lightboxImg || !lightboxState.slides.length) return;
      const total = lightboxState.slides.length;
      const idx = ((lightboxState.index % total) + total) % total;
      lightboxState.index = idx;
      const item = lightboxState.slides[idx];
      lightboxImg.src = item.src;
      lightboxImg.alt = `${lightboxState.title} — ${item.label || `Screenshot ${idx + 1}`}`;
      if (lightboxLabel) lightboxLabel.textContent = item.label || lightboxState.title;
      if (lightboxCounter) lightboxCounter.textContent = `${idx + 1} / ${total}`;
    };

    const openProjectLightbox = (slides, startIndex, title) => {
      if (!projectLightbox || !slides || !slides.length) return;
      lightboxState = { slides, index: startIndex || 0, title: title || "Project" };
      updateLightboxView();
      projectLightbox.classList.add("is-open");
      projectLightbox.setAttribute("aria-hidden", "false");
    };

    const closeProjectLightbox = () => {
      if (!projectLightbox) return;
      projectLightbox.classList.remove("is-open");
      projectLightbox.setAttribute("aria-hidden", "true");
    };

    if (projectLightbox) {
      if (lightboxCloseBtn) lightboxCloseBtn.addEventListener("click", closeProjectLightbox);
      if (lightboxPrevBtn) {
        lightboxPrevBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          lightboxState.index -= 1;
          updateLightboxView();
        });
      }
      if (lightboxNextBtn) {
        lightboxNextBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          lightboxState.index += 1;
          updateLightboxView();
        });
      }
      projectLightbox.addEventListener("click", (e) => {
        if (e.target === projectLightbox) closeProjectLightbox();
      });
      document.addEventListener("keydown", (e) => {
        if (!projectLightbox.classList.contains("is-open")) return;
        if (e.key === "Escape") closeProjectLightbox();
        if (e.key === "ArrowLeft") {
          lightboxState.index -= 1;
          updateLightboxView();
        }
        if (e.key === "ArrowRight") {
          lightboxState.index += 1;
          updateLightboxView();
        }
      });
    }

    const checkSvg =
      '<svg class="project-check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
    const githubSvg =
      '<svg class="project-btn-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1.16-.02-2.1-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.8 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>';
    const starSvg =
      '<svg class="project-star-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

    const buildProjectCardHtml = (p, isDetailed) => {
      const slides = Array.isArray(p.screenshots) ? p.screenshots : [];
      const langs = Array.isArray(p.languages) ? p.languages : [];
      const topics = Array.isArray(p.topics) ? p.topics : [];
      const features = Array.isArray(p.features) ? p.features : [];
      const firstSlide = slides[0];

      const carouselHtml = slides.length
        ? `
        <div class="project-carousel" data-carousel-id="${escapeHtml(p.id)}" role="region" aria-roledescription="carousel" aria-label="${escapeHtml(p.title)} screenshots">
          ${p.featured && isDetailed ? '<span class="project-featured-badge">Featured</span>' : ""}
          <span class="project-counter" data-counter>1 / ${slides.length}</span>
          <div class="project-slide-stage" data-zoom-trigger role="button" tabindex="0" aria-label="View ${escapeHtml(p.title)} screenshot 1 of ${slides.length} full screen">
            <img class="project-slide-bg" data-bg-img src="${escapeHtml(firstSlide.src)}" alt="" aria-hidden="true" />
            <img class="project-slide-fg" data-fg-img src="${escapeHtml(firstSlide.src)}" alt="${escapeHtml(p.title)} — ${escapeHtml(firstSlide.label || "Screenshot 1")}" loading="lazy" />
          </div>
          <div class="project-scrim" aria-hidden="true"></div>
          ${
            slides.length > 1
              ? `
            <button type="button" class="project-arrow is-prev" data-prev aria-label="Previous screenshot">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <button type="button" class="project-arrow is-next" data-next aria-label="Next screenshot">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
            <div class="project-dots" role="group" aria-label="Choose screenshot">
              ${slides
                .map(
                  (s, idx) =>
                    `<button type="button" class="project-dot ${idx === 0 ? "is-active" : ""}" data-dot="${idx}" aria-label="Go to screenshot ${idx + 1}: ${escapeHtml(s.label || "")}" ${idx === 0 ? 'aria-current="true"' : ""}></button>`
                )
                .join("")}
            </div>`
              : ""
          }
        </div>`
        : "";

      const langsHtml = langs.length
        ? `<div class="project-langs">${langs.map((l) => `<span class="project-lang-pill">${escapeHtml(l)}</span>`).join("")}</div>`
        : "";

      const overviewText = p.overview || p.summary || "";
      const bodyHtml = isDetailed
        ? `
          ${overviewText ? `<div class="project-block"><h4 class="project-label-cap">Overview</h4><p class="project-overview">${escapeHtml(overviewText)}</p></div>` : ""}
          ${
            features.length
              ? `<div class="project-block"><h4 class="project-label-cap">Key Features</h4><ul class="project-features">${features
                  .map((f) => `<li>${checkSvg}<span>${escapeHtml(f)}</span></li>`)
                  .join("")}</ul></div>`
              : ""
          }`
        : overviewText
        ? `<p class="project-overview is-compact">${escapeHtml(overviewText)}</p>`
        : "";

      const topicsHtml = topics.length
        ? `<div class="project-topics">${topics.slice(0, 6).map((t) => `<span class="project-topic-pill">${escapeHtml(t)}</span>`).join("")}</div>`
        : "";

      const starsHtml =
        typeof p.stars === "number" && p.stars > 0
          ? `<span class="project-stars">${starSvg}<span>${p.stars}</span></span>`
          : "";

      const liveBtnHtml = p.liveUrl
        ? `<a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer" class="project-btn is-primary">Live demo ↗</a>`
        : "";

      const githubBtnHtml = p.githubUrl
        ? `<a href="${escapeHtml(p.githubUrl)}" target="_blank" rel="noopener noreferrer" class="project-btn is-github">${githubSvg}<span>GitHub</span></a>`
        : "";

      return `
        <article class="project-card" data-project-id="${escapeHtml(p.id)}">
          ${carouselHtml}
          <div class="project-card-body">
            <div class="project-head">
              <h3 class="project-title">${escapeHtml(p.title)}</h3>
              ${langsHtml}
            </div>
            ${bodyHtml}
            ${topicsHtml}
            <div class="project-meta-row">
              <span>Updated ${escapeHtml(p.updated || p.year || "")}</span>
              ${starsHtml}
            </div>
            <div class="project-actions">
              ${liveBtnHtml}
              ${githubBtnHtml}
            </div>
          </div>
        </article>`;
    };

    const bindCarousels = (containerEl) => {
      if (!containerEl) return;
      containerEl.querySelectorAll(".project-carousel").forEach((carousel) => {
        const pid = carousel.dataset.carouselId;
        const proj = allProjects.find((item) => item.id === pid);
        const slides = proj && Array.isArray(proj.screenshots) ? proj.screenshots : [];
        if (!slides.length) return;

        let currentIdx = 0;
        let isHovered = false;
        let touchStartX = null;

        const fgImg = carousel.querySelector("[data-fg-img]");
        const bgImg = carousel.querySelector("[data-bg-img]");
        const counter = carousel.querySelector("[data-counter]");
        const stage = carousel.querySelector("[data-zoom-trigger]");
        const dots = carousel.querySelectorAll("[data-dot]");

        const goToSlide = (nextIdx) => {
          currentIdx = ((nextIdx % slides.length) + slides.length) % slides.length;
          const slide = slides[currentIdx];
          if (fgImg) {
            fgImg.src = slide.src;
            fgImg.alt = `${proj.title} — ${slide.label || `Screenshot ${currentIdx + 1}`}`;
          }
          if (bgImg) bgImg.src = slide.src;
          if (counter) counter.textContent = `${currentIdx + 1} / ${slides.length}`;
          if (stage) {
            stage.setAttribute(
              "aria-label",
              `View ${proj.title} screenshot ${currentIdx + 1} of ${slides.length} full screen`
            );
          }
          dots.forEach((dot, idx) => {
            const active = idx === currentIdx;
            dot.classList.toggle("is-active", active);
            if (active) dot.setAttribute("aria-current", "true");
            else dot.removeAttribute("aria-current");
          });
        };

        const prevBtn = carousel.querySelector("[data-prev]");
        const nextBtn = carousel.querySelector("[data-next]");
        if (prevBtn) {
          prevBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            goToSlide(currentIdx - 1);
          });
        }
        if (nextBtn) {
          nextBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            goToSlide(currentIdx + 1);
          });
        }
        dots.forEach((dot) => {
          dot.addEventListener("click", (e) => {
            e.stopPropagation();
            goToSlide(Number(dot.dataset.dot || 0));
          });
        });

        if (stage) {
          stage.addEventListener("click", () => openProjectLightbox(slides, currentIdx, proj.title));
          stage.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openProjectLightbox(slides, currentIdx, proj.title);
            }
          });
          stage.addEventListener(
            "touchstart",
            (e) => {
              if (e.touches && e.touches.length === 1) touchStartX = e.touches[0].clientX;
            },
            { passive: true }
          );
          stage.addEventListener(
            "touchend",
            (e) => {
              if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
              const diff = e.changedTouches[0].clientX - touchStartX;
              touchStartX = null;
              if (Math.abs(diff) > 38) goToSlide(diff < 0 ? currentIdx + 1 : currentIdx - 1);
            },
            { passive: true }
          );
        }

        carousel.addEventListener("mouseenter", () => {
          isHovered = true;
        });
        carousel.addEventListener("mouseleave", () => {
          isHovered = false;
        });

        if (slides.length > 1) {
          const timer = setInterval(() => {
            if (
              isHovered ||
              (projectLightbox && projectLightbox.classList.contains("is-open"))
            ) {
              return;
            }
            goToSlide(currentIdx + 1);
          }, 4200);
          activeCarouselTimers.push(timer);
        }
      });
    };

    const populateProjectControls = () => {
      const langSet = new Set();
      const yearCounts = {};
      allProjects.forEach((p) => {
        (p.languages || []).forEach((l) => langSet.add(l));
        if (p.year) yearCounts[p.year] = (yearCounts[p.year] || 0) + 1;
      });
      const langs = ["All", ...Array.from(langSet).sort()];
      projectLangFilters.innerHTML = langs
        .map(
          (l) =>
            `<button type="button" class="proj-lang-pill ${l === activeLang ? "is-active" : ""}" data-proj-lang="${escapeHtml(l)}">${escapeHtml(l)}</button>`
        )
        .join("");

      if (projectYearSelect) {
        const years = Object.keys(yearCounts).sort((a, b) => Number(b) - Number(a));
        projectYearSelect.innerHTML = [
          `<option value="All">Year: All years</option>`,
          ...years.map((y) => `<option value="${escapeHtml(y)}">${escapeHtml(y)} (${yearCounts[y]})</option>`)
        ].join("");
        projectYearSelect.value = activeYear;
      }
    };

    const renderProjectsShowcase = () => {
      activeCarouselTimers.forEach((t) => clearInterval(t));
      activeCarouselTimers = [];

      let filtered = allProjects.filter((p) => {
        const matchesLang = activeLang === "All" || (p.languages || []).includes(activeLang);
        const matchesYear = activeYear === "All" || String(p.year) === String(activeYear);
        return matchesLang && matchesYear;
      });

      if (sortMode === "newest") {
        filtered = [...filtered].sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
      } else if (sortMode === "oldest") {
        filtered = [...filtered].sort((a, b) => Number(a.year || 0) - Number(b.year || 0));
      }

      if (!filtered.length) {
        if (projectsSubhead) projectsSubhead.classList.add("is-hidden");
        projectsFeaturedGrid.classList.remove("is-single");
        projectsFeaturedGrid.innerHTML = `<p class="projects-empty">No projects match this filter yet.</p>`;
        if (projectsMoreBlock) projectsMoreBlock.classList.add("is-hidden");
        if (projectsPagination) projectsPagination.classList.add("is-hidden");
        return;
      }

      if (sortMode === "featured") {
        const featuredList = filtered.filter((p) => p.featured);
        const nonFeaturedList = filtered.filter((p) => !p.featured);
        const topList = featuredList.length ? featuredList : filtered;
        const extraList = featuredList.length ? nonFeaturedList : [];

        if (projectsSubhead) {
          projectsSubhead.textContent = "Featured";
          projectsSubhead.classList.toggle("is-hidden", !featuredList.length);
        }
        projectsFeaturedGrid.classList.toggle("is-single", topList.length === 1);
        projectsFeaturedGrid.innerHTML = topList.map((p) => buildProjectCardHtml(p, true)).join("");
        bindCarousels(projectsFeaturedGrid);

        if (projectsMoreBlock && projectsMoreGrid) {
          if (extraList.length) {
            projectsMoreBlock.classList.remove("is-hidden");
            const visibleExtras = extraList.slice(0, moreLimit);
            projectsMoreGrid.classList.toggle("is-single", visibleExtras.length === 1);
            projectsMoreGrid.innerHTML = visibleExtras.map((p) => buildProjectCardHtml(p, false)).join("");
            bindCarousels(projectsMoreGrid);

            if (projectsPagination) {
              projectsPagination.classList.remove("is-hidden");
              const remaining = Math.max(0, extraList.length - visibleExtras.length);
              projectsPagination.innerHTML = `
                ${remaining > 0 ? `<button type="button" class="project-btn is-github" id="projShowMoreBtn">Show ${Math.min(4, remaining)} more projects</button>` : ""}
                ${moreLimit > 4 ? `<button type="button" class="project-btn is-github" id="projShowLessBtn">Show less</button>` : ""}
              `;
            }
          } else {
            projectsMoreBlock.classList.add("is-hidden");
            projectsMoreGrid.innerHTML = "";
            if (projectsPagination) projectsPagination.classList.add("is-hidden");
          }
        }
      } else {
        if (projectsSubhead) projectsSubhead.classList.add("is-hidden");
        if (projectsMoreBlock) projectsMoreBlock.classList.add("is-hidden");
        if (projectsPagination) projectsPagination.classList.add("is-hidden");
        projectsFeaturedGrid.classList.toggle("is-single", filtered.length === 1);
        projectsFeaturedGrid.innerHTML = filtered.map((p) => buildProjectCardHtml(p, Boolean(p.featured))).join("");
        bindCarousels(projectsFeaturedGrid);
      }
    };

    projectLangFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-proj-lang]");
      if (!btn) return;
      activeLang = btn.dataset.projLang || "All";
      projectLangFilters.querySelectorAll(".proj-lang-pill").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      renderProjectsShowcase();
    });

    if (projectYearSelect) {
      projectYearSelect.addEventListener("change", () => {
        activeYear = projectYearSelect.value || "All";
        renderProjectsShowcase();
      });
    }

    if (projectSortBtn) {
      projectSortBtn.addEventListener("click", () => {
        const order = ["featured", "newest", "oldest"];
        const labels = { featured: "Featured", newest: "Newest", oldest: "Oldest" };
        sortMode = order[(order.indexOf(sortMode) + 1) % order.length];
        if (projectSortLabel) projectSortLabel.textContent = labels[sortMode];
        renderProjectsShowcase();
      });
    }

    if (projectsPagination) {
      projectsPagination.addEventListener("click", (e) => {
        if (e.target.closest("#projShowMoreBtn")) {
          moreLimit += 4;
          renderProjectsShowcase();
        } else if (e.target.closest("#projShowLessBtn")) {
          moreLimit = 4;
          renderProjectsShowcase();
        }
      });
    }

    populateProjectControls();
    renderProjectsShowcase();
  }

  /* ------------------------------------------------------------------------
     5. About Page Dynamic Population
     ------------------------------------------------------------------------ */
  const aboutHeadline = document.querySelector("[data-about-headline]");
  if (aboutHeadline && data.aboutPage) aboutHeadline.textContent = data.aboutPage.headline;

  const aboutBioWrap = document.getElementById("aboutBioParagraphs");
  if (aboutBioWrap && data.aboutPage) {
    const interestsHtml = Array.isArray(data.researchInterests)
      ? `<div class="interest-pills">${data.researchInterests
          .map((item) => `<span class="interest-pill">${escapeHtml(item)}</span>`)
          .join("")}</div>`
      : "";
    aboutBioWrap.innerHTML =
      data.aboutPage.bioParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("") + interestsHtml;
  }

  const servicesGrid = document.getElementById("aboutServicesGrid");
  if (servicesGrid && data.aboutPage) {
    servicesGrid.innerHTML = data.aboutPage.services
      .map(
        (s) => `
      <div class="service-card">
        <span class="service-index">${escapeHtml(s.number)}</span>
        <h4>${escapeHtml(s.title)}</h4>
        <p>${escapeHtml(s.description)}</p>
      </div>`
      )
      .join("");
  }

  const papersGrid = document.getElementById("researchPapersGrid");
  if (papersGrid && data.aboutPage && Array.isArray(data.aboutPage.publications)) {
    const STAGES = ["Drafting", "Submitted", "Accepted", "Published"];
    const flaskIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v5.2l-4.9 8.5A2 2 0 0 0 6.8 20h10.4a2 2 0 0 0 1.7-3.3L14 8.2V3"/><path d="M7.5 14.5h9"/></svg>`;

    papersGrid.innerHTML = data.aboutPage.publications
      .map((paper) => {
        const rawStatus = (paper.status || "Drafting").trim();
        const norm = rawStatus.toLowerCase();
        const stageIdx = Math.max(
          0,
          STAGES.findIndex((st) => st.toLowerCase() === norm)
        );
        const stageClass = `stage-${STAGES[stageIdx].toLowerCase()}`;

        const barsHtml = STAGES.map((st, idx) => {
          const stateCls = idx < stageIdx ? "is-done" : idx === stageIdx ? "is-current" : "";
          return `
            <div class="paper-step ${stateCls}">
              <span class="paper-step-bar"></span>
              <span class="paper-step-label">${escapeHtml(st)}</span>
            </div>`;
        }).join("");

        return `
      <article class="paper-card ${stageClass}">
        <div class="paper-card-top">
          <span class="paper-icon-ring" aria-hidden="true">${flaskIcon}</span>
          <div class="paper-venue-wrap">
            <h4 class="paper-venue">${escapeHtml(paper.venue || "Upcoming Venue")}</h4>
            <p class="paper-meta-line">
              <span>${escapeHtml(paper.kind || "Research paper")}</span>
              <span class="paper-meta-dot" aria-hidden="true">·</span>
              <span class="paper-status-text">${escapeHtml(rawStatus)}</span>
            </p>
          </div>
        </div>

        <h5 class="paper-title">${escapeHtml(paper.title)}</h5>
        ${paper.authors ? `<p class="paper-authors-inline">${escapeHtml(paper.authors)}</p>` : ""}

        <div class="paper-stepper" role="progressbar" aria-label="Publication status: ${escapeHtml(
          rawStatus
        )}" aria-valuemin="1" aria-valuemax="4" aria-valuenow="${stageIdx + 1}">
          ${barsHtml}
        </div>

        ${
          paper.venueDetail || paper.link
            ? `<div class="paper-card-foot">
          ${paper.venueDetail ? `<p class="paper-authors">${escapeHtml(paper.venueDetail)}</p>` : ""}
          ${
            paper.link
              ? `<a href="${escapeHtml(paper.link)}" target="_blank" rel="noopener noreferrer" class="paper-link-chip">${escapeHtml(
                  paper.linkLabel || "View Paper"
                )} <span aria-hidden="true">↗</span></a>`
              : ""
          }
        </div>`
            : ""
        }
      </article>`;
      })
      .join("");
  }

  const expList = document.getElementById("aboutExperienceList");
  if (expList && data.aboutPage) {
    expList.innerHTML = data.aboutPage.experience
      .map(
        (item) => `
      <div class="experience-item">
        <div class="experience-period">${escapeHtml(item.period)}</div>
        <div>
          <h4>${escapeHtml(item.role)}</h4>
          <p class="work-row-meta" style="margin-bottom:0.5rem;">${escapeHtml(item.organization)}</p>
          <p class="work-row-meta">${escapeHtml(item.details)}</p>
        </div>
      </div>`
      )
      .join("");
  }

  const eduCard = document.getElementById("aboutEducationCard");
  if (eduCard && data.education) {
    const schoolCardsHtml = Array.isArray(data.education.schoolHistory)
      ? `<div class="education-sub-grid">
          ${data.education.schoolHistory
            .map(
              (item) => `
            <div class="education-sub-card">
              <div class="education-sub-head">
                <span class="edu-level-badge">${escapeHtml(item.level)}</span>
                <span class="edu-pill edu-pill-subtle">Group: ${escapeHtml(item.group)}</span>
              </div>
              <h5>${escapeHtml(item.degree)}</h5>
              <p class="work-row-meta">${escapeHtml(item.institution)}</p>
            </div>`
            )
            .join("")}
        </div>`
      : "";

    eduCard.innerHTML = `
      <div class="education-primary-card">
        <div>
          <h4>${escapeHtml(data.education.degree)}</h4>
          <p class="work-row-meta" style="margin-top:0.4rem;">${escapeHtml(data.education.university)}</p>
          <p class="work-row-meta" style="margin-top:0.25rem;">Department: ${escapeHtml(data.education.department)}</p>
        </div>
        <div class="education-meta-pills">
          <span class="edu-pill">${escapeHtml(data.education.shortUniversity)}</span>
          <span class="edu-pill">${escapeHtml(data.education.status)}</span>
          <span class="edu-pill">${escapeHtml(data.education.location)}</span>
        </div>
      </div>
      ${schoolCardsHtml}
    `;
  }

  const skillsGrid = document.getElementById("aboutSkillsGrid");
  if (skillsGrid && data.aboutPage && Array.isArray(data.aboutPage.skills)) {
    const svg = (body, extra = "") =>
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" ${extra}>${body}</svg>`;
    const badgeSvg = (label) =>
      `<svg viewBox="0 0 24 24" fill="none"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" stroke-width="1.75"/><text x="12" y="15.2" text-anchor="middle" fill="currentColor" font-family="ui-monospace,SFMono-Regular,Menlo,sans-serif" font-size="${
        label.length >= 3 ? "7.4" : label.length === 2 ? "9.2" : "11"
      }" font-weight="700">${label}</text></svg>`;

    const CAT_ICONS = {
      Languages: svg(`<polyline points="8 7 3 12 8 17"/><polyline points="16 7 21 12 16 17"/><line x1="14" y1="5" x2="10" y2="19"/>`),
      "AI & Machine Learning": svg(`<path d="M9.5 3a3.5 3.5 0 0 0-3.3 4.7A3.5 3.5 0 0 0 4 11a3.5 3.5 0 0 0 2.2 3.2A3.5 3.5 0 0 0 9.5 19h1V3h-1Z"/><path d="M14.5 3a3.5 3.5 0 0 1 3.3 4.7A3.5 3.5 0 0 1 20 11a3.5 3.5 0 0 1-2.2 3.2A3.5 3.5 0 0 1 14.5 19h-1V3h1Z"/>`),
      Frontend: svg(`<rect x="3" y="4" width="18" height="16" rx="3"/><line x1="3" y1="9" x2="21" y2="9"/><circle cx="7" cy="6.5" r="0.6" fill="currentColor"/><circle cx="10" cy="6.5" r="0.6" fill="currentColor"/>`),
      Backend: svg(`<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><circle cx="7" cy="7" r="0.8" fill="currentColor"/><circle cx="7" cy="17" r="0.8" fill="currentColor"/>`),
      Database: svg(`<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v6.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V5.5"/><path d="M4.5 12v6.5c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V12"/>`),
      "Desktop & Graphics": svg(`<path d="M12 2.5 20.5 7.5v9L12 21.5 3.5 16.5v-9L12 2.5Z"/><polyline points="3.5 7.5 12 12.5 20.5 7.5"/><line x1="12" y1="12.5" x2="12" y2="21.5"/>`),
      Concepts: svg(`<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8 7.5 10.8 15.6M16 7.5 13.2 15.6M8.5 6h7"/>`),
      Tools: svg(`<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5 5 0 0 1-6.9 6.9l-6.6 6.6a2 2 0 1 1-2.8-2.8l6.6-6.6a5 5 0 0 1 6.9-6.9l-3.3 2.9Z"/>`)
    };

    const ITEM_ICONS = {
      Python: svg(`<path d="M12 3c-2.8 0-4 1.1-4 3v2h5v1H6.5C4.5 9 3 10.5 3 13s1.5 4 3.5 4H8v-2.2c0-1.5 1.2-2.8 2.8-2.8h4.2c1.2 0 2-0.8 2-2V6c0-1.9-1.8-3-5-3Z"/><path d="M12 21c2.8 0 4-1.1 4-3v-2h-5v-1h6.5c2 0 3.5-1.5 3.5-4s-1.5-4-3.5-4H16v2.2c0 1.5-1.2 2.8-2.8 2.8H9c-1.2 0-2 0.8-2 2v4c0 1.9 1.8 3 5 3Z"/>`),
      C: badgeSvg("C"),
      "C++": badgeSvg("C++"),
      Java: svg(`<path d="M5 12h11v4a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-4Z"/><path d="M16 13h2a2 2 0 0 1 0 4h-2"/><path d="M8 8c0-1.5 2-2 2-3.5M12 8c0-1.5 2-2 2-3.5"/>`),
      "C#": badgeSvg("C#"),
      JavaScript: badgeSvg("JS"),
      PHP: badgeSvg("php"),
      R: badgeSvg("R"),
      HTML5: badgeSvg("H5"),
      CSS3: badgeSvg("CSS"),
      Bootstrap: badgeSvg("B"),
      Flask: svg(`<path d="M9 3h6M10 3v5.5L5 17a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8.5V3"/><path d="M7.5 15h9"/>`),
      Streamlit: svg(`<path d="M3 16c3-3 6-3 9 0s6 3 9 0"/><path d="M5 10l4-4 3 3 4-4 3 3"/>`),
      "Java Swing": svg(`<rect x="3" y="4" width="18" height="16" rx="2.5"/><line x1="3" y1="9" x2="21" y2="9"/><rect x="6" y="12" width="5" height="5" rx="1"/>`),
      OpenGL: svg(`<path d="M12 3 20 7.5v9L12 21 4 16.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>`),
      "Computer Graphics": svg(`<polygon points="12 3 21 19 3 19"/><circle cx="12" cy="3" r="1.5" fill="currentColor"/><circle cx="3" cy="19" r="1.5" fill="currentColor"/><circle cx="21" cy="19" r="1.5" fill="currentColor"/>`),
      MySQL: svg(`<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6"/><path d="M5 12v6c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-6"/>`),
      PostgreSQL: svg(`<path d="M6 10c0-3.8 2.7-6.5 6-6.5s6 2.7 6 6.5c0 4-1.5 7-4 8.5V21h-4v-2.5C7.5 17 6 14 6 10Z"/><circle cx="9.8" cy="10" r="1" fill="currentColor"/><circle cx="14.2" cy="10" r="1" fill="currentColor"/>`),
      "SQL Server": svg(`<rect x="4" y="4" width="16" height="5" rx="1.5"/><rect x="4" y="10.5" width="16" height="5" rx="1.5"/><path d="M7 18.5h10"/>`),
      SQLite: svg(`<ellipse cx="12" cy="6" rx="6.5" ry="2.5"/><path d="M5.5 6v11c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V6"/><path d="m10 13 2 2 3.5-4"/>`),
      "Machine Learning": svg(`<circle cx="6" cy="17" r="2"/><circle cx="12" cy="7" r="2"/><circle cx="18" cy="14" r="2"/><path d="M7.4 15.4 10.6 8.8M13.5 8.5 16.5 12.5"/>`),
      "Deep Learning": svg(`<circle cx="5" cy="7" r="1.8"/><circle cx="5" cy="17" r="1.8"/><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/><circle cx="19" cy="12" r="1.8"/><path d="M6.8 7 10.2 5M6.8 7 10.2 12M6.8 17 10.2 12M6.8 17 10.2 19M13.8 5 17.4 10.6M13.8 12h3.4M13.8 19 17.4 13.4"/>`),
      "Computer Vision": svg(`<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.8"/>`),
      "Federated Learning": svg(`<circle cx="12" cy="12" r="2.6"/><circle cx="12" cy="4" r="1.8"/><circle cx="19" cy="16" r="1.8"/><circle cx="5" cy="16" r="1.8"/><path d="M12 5.8v3.6M14.3 13.3l3 1.8M9.7 13.3l-3 1.8"/>`),
      "Graph Neural Networks": svg(`<circle cx="5" cy="12" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6.5 10.5 10.5 6.5M13.5 6.5 17.5 10.5M17.5 13.5 13.5 17.5M10.5 17.5 6.5 13.5M7 12h10"/>`),
      TensorFlow: svg(`<path d="M12 3 4 7.5v4l4.5-2.5v9L12 20V3Z"/><path d="m12 3 8 4.5v4l-4.5-2.5V13l-3.5 2"/>`),
      PyTorch: svg(`<path d="M12 3a8 8 0 1 0 7.4 5"/><circle cx="16.5" cy="5.5" r="1.3" fill="currentColor"/><path d="M12 7v4"/>`),
      Keras: badgeSvg("K"),
      "Scikit-learn": svg(`<path d="M4 17c4-8 10-8 16-2"/><circle cx="8" cy="11" r="1.6"/><circle cx="16" cy="13" r="1.6"/>`),
      OpenCV: svg(`<circle cx="12" cy="7" r="3.2"/><circle cx="7" cy="16" r="3.2"/><circle cx="17" cy="16" r="3.2"/>`),
      OOP: svg(`<rect x="3" y="4" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="12.5" width="7.5" height="7.5" rx="1.5"/><path d="M10.5 7.8H17v4.7"/>`),
      DSA: svg(`<circle cx="12" cy="5" r="2.2"/><circle cx="6.5" cy="13" r="2.2"/><circle cx="17.5" cy="13" r="2.2"/><circle cx="12" cy="19.5" r="2"/><path d="M10.5 6.7 8 11.2M13.5 6.7 16 11.2M8 14.8l2.5 3.2"/>`),
      "Problem Solving": svg(`<path d="M9 18h6M10 21h4M9.5 15a5.5 5.5 0 1 1 5 0v2h-5v-2Z"/>`),
      "Data Structures": svg(`<rect x="9" y="3" width="6" height="4" rx="1"/><rect x="3" y="15" width="6" height="4" rx="1"/><rect x="15" y="15" width="6" height="4" rx="1"/><path d="M12 7v4M6 15v-4h12v4"/>`),
      Algorithms: svg(`<polyline points="4 17 9 11 14 14 20 6"/><polyline points="15 6 20 6 20 11"/>`),
      "Neural Networks": svg(`<circle cx="6" cy="8" r="2"/><circle cx="6" cy="16" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="18" cy="16" r="2"/><path d="M8 8h8M8 16h8M8 8l8 8M8 16l8-8"/>`),
      "VS Code": svg(`<path d="m17 3 4 2.5v13L17 21 5 11.5l12-8.5Z"/><path d="m5 15.5 4-3.5-4-3.5"/>`),
      Git: svg(`<circle cx="6" cy="6" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="9" r="2.2"/><path d="M6 8.2v7.6M8.2 16c4 0 7-2 9.8-5"/>`),
      GitHub: svg(`<path d="M12 3a9 9 0 0 0-2.8 17.5c.4.1.6-.2.6-.4v-1.7c-2.5.5-3-1.1-3-1.1-.4-1-1-1.3-1-1.3-.8-.5.1-.5.1-.5.9.1 1.4.9 1.4.9.8 1.4 2.1 1 2.6.8.1-.6.3-1 .6-1.2-2-.2-4.1-1-4.1-4.5 0-1 .4-1.8 1-2.5-.1-.2-.4-1.2.1-2.4 0 0 .8-.3 2.5.9a8.6 8.6 0 0 1 4.6 0c1.7-1.2 2.5-.9 2.5-.9.5 1.2.2 2.2.1 2.4.6.7 1 1.5 1 2.5 0 3.5-2.1 4.3-4.1 4.5.3.3.6.8.6 1.7v2.5c0 .2.2.5.6.4A9 9 0 0 0 12 3Z"/>`),
      Anaconda: svg(`<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.5"/>`),
      "Jupyter Notebook": svg(`<ellipse cx="12" cy="12" rx="8" ry="4" transform="rotate(-18 12 12)"/><circle cx="17" cy="6" r="1.4" fill="currentColor"/><circle cx="7" cy="18" r="1.4" fill="currentColor"/>`),
      XAMPP: svg(`<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.5 8.5 7 7M15.5 8.5l-7 7"/>`),
      Vercel: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4 21 19H3L12 4Z"/></svg>`,
      "Google Colab": svg(`<circle cx="8.5" cy="12" r="4.2"/><circle cx="15.5" cy="12" r="4.2"/>`),
      Kaggle: badgeSvg("k"),
      RStudio: badgeSvg("RS"),
      LaTeX: svg(`<path d="M5 5h9l5 5v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><path d="M8 14h8M8 10h4"/>`),
      MATLAB: svg(`<path d="M3 15c3-2 4-8 7-8s3 9 6 9 3-4 5-6"/>`),
      NumPy: svg(`<path d="M12 3 20 7.5v9L12 21 4 16.5v-9L12 3Z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>`),
      Pandas: svg(`<line x1="7" y1="4" x2="7" y2="20"/><line x1="12" y1="7" x2="12" y2="17"/><line x1="17" y1="4" x2="17" y2="20"/>`),
      Matplotlib: svg(`<path d="M4 19V5M4 19h16"/><polyline points="7 15 11 10 15 13 19 7"/>`),
      "Arduino IDE": svg(`<path d="M8.5 15a3 3 0 1 1 0-6c2 0 5 6 7 6a3 3 0 1 0 0-6c-2 0-5 6-7 6Z"/>`),
      Proteus: svg(`<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>`),
      "Cisco Packet Tracer": svg(`<rect x="4" y="6" width="16" height="12" rx="3"/><path d="m8 10 4-2 4 2M8 14l4 2 4-2"/>`),
      Multisim: svg(`<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M6 12c1.5-4 3-4 4.5 0s3 4 4.5 0 2-3 3 0"/>`)
    };

    const defaultItemIcon = CAT_ICONS.Languages;

    const renderTags = (items) =>
      (items || [])
        .map((t) => {
          const icon = ITEM_ICONS[t] || defaultItemIcon;
          return `<span class="skill-tag"><span class="skill-tag-icon" aria-hidden="true">${icon}</span><span>${escapeHtml(
            t
          )}</span></span>`;
        })
        .join("");

    const renderHead = (cat) => {
      const catIcon = CAT_ICONS[cat] || CAT_ICONS.Languages;
      return `
        <div class="skill-card-head">
          <span class="skill-cat-icon" aria-hidden="true">${catIcon}</span>
          <h4>${escapeHtml(cat)}</h4>
        </div>`;
    };

    skillsGrid.innerHTML = data.aboutPage.skills
      .map((group) => {
        if (Array.isArray(group.subgroups)) {
          return `
      <div class="skill-card skill-card-full">
        ${renderHead(group.category)}
        <div class="skill-subgroups">
          ${group.subgroups
            .map(
              (sub) => `
            <div class="skill-subgroup">
              <h5 class="skill-sub-title">${escapeHtml(sub.title)}</h5>
              <div class="skill-tags">${renderTags(sub.items)}</div>
            </div>`
            )
            .join("")}
        </div>
      </div>`;
        }

        const cls = ["skill-card"];
        if (group.span === 2) cls.push("skill-card-wide");
        if (group.featured) cls.push("skill-card-featured");

        return `
      <div class="${cls.join(" ")}">
        ${renderHead(group.category)}
        <div class="skill-tags">${renderTags(group.items)}</div>
      </div>`;
      })
      .join("");
  }

  const activitiesGrid = document.getElementById("aboutActivitiesGrid");
  if (activitiesGrid && data.aboutPage && Array.isArray(data.aboutPage.activitiesAndAwards)) {
    activitiesGrid.innerHTML = data.aboutPage.activitiesAndAwards
      .map((item) => {
        const typeLabel = escapeHtml(item.type || "Activity");
        const isAward = typeLabel.toLowerCase().includes("award") || typeLabel.toLowerCase().includes("honor");
        return `
      <article class="activity-card${isAward ? " is-award" : ""}">
        <div class="activity-card-head">
          <span class="activity-badge${isAward ? " is-award" : ""}">${typeLabel}</span>
          ${item.year ? `<span class="activity-year">${escapeHtml(item.year)}</span>` : ""}
        </div>
        <h4>${escapeHtml(item.title)}</h4>
        ${item.organization ? `<p class="activity-org">${escapeHtml(item.organization)}</p>` : ""}
        ${item.details ? `<p class="activity-details">${escapeHtml(item.details)}</p>` : ""}
        ${
          item.link
            ? `<a href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer" class="activity-link-btn">${escapeHtml(
                item.linkLabel || "View Details"
              )} <span aria-hidden="true">↗</span></a>`
            : ""
        }
      </article>`;
      })
      .join("");
  }

  // Highlight arrived anchor section on subpages (home always starts at Overview)
  const focusHashSection = () => {
    if (document.body.dataset.page === "home") return;
    const hash = window.location.hash;
    if (!hash) return;
    const target = document.querySelector(hash);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    target.classList.add("section-cpp-focus");
    setTimeout(() => target.classList.remove("section-cpp-focus"), 1900);
  };
  focusHashSection();
  window.addEventListener("hashchange", focusHashSection);

  /* ------------------------------------------------------------------------
     6. Contact Page Dynamic Population
     ------------------------------------------------------------------------ */
  const contactLinks = document.getElementById("contactDetailLinks");
  if (contactLinks && data.contactPage) {
    const items = [];
    if (data.contactPage.email) {
      items.push(`<p><a href="mailto:${escapeHtml(data.contactPage.email)}">${escapeHtml(data.contactPage.email)}</a></p>`);
    }
    if (data.contactPage.phone) {
      items.push(`<p><a href="tel:${escapeHtml(data.contactPage.phone)}">${escapeHtml(data.contactPage.phone)}</a></p>`);
    }
    contactLinks.innerHTML = items.join("");
  }

  const contactLoc = document.querySelector("[data-contact-location]");
  if (contactLoc && data.contactPage) contactLoc.textContent = data.contactPage.location;

  const directEmailLink = document.getElementById("directEmailLink");
  if (directEmailLink && data.contactPage && data.contactPage.email) {
    directEmailLink.href = `mailto:${data.contactPage.email}`;
    directEmailLink.textContent = data.contactPage.email;
  }

  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn && data.contactPage && data.contactPage.email) {
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(data.contactPage.email);
        copyEmailBtn.textContent = "Copied ✓";
      } catch {
        copyEmailBtn.textContent = data.contactPage.email;
      }
      setTimeout(() => {
        copyEmailBtn.textContent = "Copy Email";
      }, 1800);
    });
  }

  const socialIcons = {
    linkedin:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>',
    researchgate:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.586 0c-.818 0-1.508.19-2.073.565-.563.377-.97.936-1.213 1.68a3.193 3.193 0 0 0-.112.437 8.365 8.365 0 0 0-.078.53 9 9 0 0 0-.05.727c-.01.282-.013.621-.013 1.016a31.121 31.121 0 0 0 .014 1.017 9 9 0 0 0 .05.727 7.946 7.946 0 0 0 .077.53h-.005a3.334 3.334 0 0 0 .113.438c.245.743.65 1.303 1.214 1.68.565.376 1.256.564 2.075.564.8 0 1.536-.213 2.105-.603.57-.39.94-.916 1.175-1.65.076-.235.135-.558.177-.93a10.9 10.9 0 0 0 .043-1.207v-.82c0-.095-.047-.142-.14-.142h-3.064c-.094 0-.14.047-.14.141v.956c0 .094.046.14.14.14h1.666c.056 0 .084.03.084.086 0 .36 0 .62-.036.865-.038.244-.1.447-.147.606-.108.385-.348.664-.638.876-.29.212-.738.35-1.227.35-.545 0-.901-.15-1.21-.353-.306-.203-.517-.454-.67-.915a3.136 3.136 0 0 1-.147-.762 17.366 17.366 0 0 1-.034-.656c-.01-.26-.014-.572-.014-.939a26.401 26.401 0 0 1 .014-.938 15.821 15.821 0 0 1 .035-.656 3.19 3.19 0 0 1 .148-.76 1.89 1.89 0 0 1 .742-1.01c.344-.244.593-.352 1.137-.352.508 0 .815.096 1.144.303.33.207.528.492.764.925.047.094.111.118.198.07l1.044-.43c.075-.048.09-.115.042-.199a3.549 3.549 0 0 0-.466-.742 3 3 0 0 0-.679-.607 3.313 3.313 0 0 0-.903-.41A4.068 4.068 0 0 0 19.586 0zM8.217 5.836c-1.69 0-3.036.086-4.297.086-1.146 0-2.291 0-3.007-.029v.831l1.088.2c.744.144 1.174.488 1.174 2.264v11.288c0 1.777-.43 2.12-1.174 2.263l-1.088.2v.832c.773-.029 2.12-.086 3.465-.086 1.29 0 2.951.057 3.667.086v-.831l-1.49-.2c-.773-.115-1.174-.487-1.174-2.264v-4.784c.688.057 1.29.057 2.206.057 1.748 3.123 3.41 5.472 4.355 6.56.86 1.032 2.177 1.691 3.839 1.691.487 0 1.003-.086 1.318-.23v-.744c-1.031 0-2.063-.716-2.808-1.518-1.26-1.376-2.95-3.582-4.355-6.074 2.32-.545 4.04-2.722 4.04-4.9 0-3.208-2.492-4.698-5.758-4.698zm-.515 1.29c2.406 0 3.839 1.26 3.839 3.552 0 2.263-1.547 3.782-4.097 3.782-.974 0-1.404-.03-2.063-.086v-7.19c.66-.059 1.547-.059 2.32-.059z"/></svg>',
    github:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>',
    facebook:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z"/></svg>'
  };

  const socialCardsWrap = document.getElementById("contactSocialCards");
  if (socialCardsWrap && data.contactPage && Array.isArray(data.contactPage.socials)) {
    socialCardsWrap.innerHTML = data.contactPage.socials
      .map((s) => {
        const iconSvg = socialIcons[s.id] || socialIcons.github;
        return `
        <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="social-profile-card" data-platform="${escapeHtml(
          s.id || "github"
        )}">
          <div class="social-card-left">
            <span class="social-icon-box" aria-hidden="true">${iconSvg}</span>
            <div class="social-card-meta">
              <span class="social-card-platform">${escapeHtml(s.label)}</span>
              <span class="social-card-handle">${escapeHtml(s.handle || "")} · ${escapeHtml(s.subtitle || "")}</span>
            </div>
          </div>
          <span class="social-card-arrow" aria-hidden="true">↗</span>
        </a>`;
      })
      .join("");
  }

  const contactSectionEl = document.getElementById("contact");
  const contactCursorGlow = document.getElementById("contactCursorGlow");
  if (contactSectionEl && contactCursorGlow) {
    contactSectionEl.addEventListener("mousemove", (e) => {
      const rect = contactSectionEl.getBoundingClientRect();
      const xPct = ((e.clientX - rect.left) / rect.width) * 100;
      const yPct = ((e.clientY - rect.top) / rect.height) * 100;
      contactCursorGlow.style.setProperty("--cx", `${xPct.toFixed(1)}%`);
      contactCursorGlow.style.setProperty("--cy", `${yPct.toFixed(1)}%`);
    });
  }

  const contactForm = document.getElementById("contactForm");
  const contactStatus = document.getElementById("contactFormStatus");
  if (contactForm && contactStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("contactName")?.value || "").trim();
      const email = (document.getElementById("contactEmail")?.value || "").trim();
      const message = (document.getElementById("contactMessage")?.value || "").trim();
      if (!name || !email || !message) {
        contactStatus.textContent = "Please fill in your name, email, and message.";
        return;
      }
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      window.location.href = `mailto:${data.contactPage.email}?subject=${subject}&body=${body}`;
      contactStatus.textContent = "Opening your email client to send the message...";
    });
  }

  /* ------------------------------------------------------------------------
     7. Drawer, Scroll Hamburger, Magnetic Buttons & Live Local Time
     ------------------------------------------------------------------------ */
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navDrawer = document.getElementById("navDrawer");
  const navDrawerBackdrop = document.getElementById("navDrawerBackdrop");
  const mobileMenuTrigger = document.getElementById("mobileMenuTrigger");

  const toggleDrawer = (force) => {
    if (!navDrawer || !hamburgerBtn) return;
    const isOpen = typeof force === "boolean" ? force : !navDrawer.classList.contains("is-open");
    navDrawer.classList.toggle("is-open", isOpen);
    hamburgerBtn.classList.toggle("is-open", isOpen);
    hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
    navDrawer.setAttribute("aria-hidden", String(!isOpen));
    if (isOpen) hamburgerBtn.classList.add("is-visible");
  };

  if (hamburgerBtn) hamburgerBtn.addEventListener("click", () => toggleDrawer());
  if (navDrawerBackdrop) navDrawerBackdrop.addEventListener("click", () => toggleDrawer(false));
  if (mobileMenuTrigger) mobileMenuTrigger.addEventListener("click", () => toggleDrawer(true));
  document.querySelectorAll("#drawerSectionLinks a").forEach((a) => {
    a.addEventListener("click", () => toggleDrawer(false));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navDrawer && navDrawer.classList.contains("is-open")) {
      toggleDrawer(false);
    }
  });

  /* ------------------------------------------------------------------------
     7b. Live Top Section Tracker (Scroll Spy)
     ------------------------------------------------------------------------ */
  const trackerPills = Array.from(document.querySelectorAll("[data-track-section]"));
  const drawerNavLinks = Array.from(document.querySelectorAll("[data-drawer-section]"));
  const trackerScrollBox = document.getElementById("trackerPillsScroll");
  const activeSectionLabel = document.getElementById("activeSectionLabel");
  const trackSections = Array.from(document.querySelectorAll(".trackable-section"));

  if (trackerPills.length && trackSections.length) {
    let currentTrackedId = "";

    const setActiveTracked = (id) => {
      if (!id || id === currentTrackedId) return;
      currentTrackedId = id;
      let labelText = id;
      trackerPills.forEach((pill) => {
        const match = pill.dataset.trackSection === id;
        pill.classList.toggle("is-active", match);
        if (match) {
          labelText = pill.textContent.trim();
          if (trackerScrollBox) {
            const targetLeft = pill.offsetLeft - trackerScrollBox.clientWidth / 2 + pill.offsetWidth / 2;
            trackerScrollBox.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
          }
        }
      });
      drawerNavLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.drawerSection === id);
      });
      if (activeSectionLabel) activeSectionLabel.textContent = labelText;
    };

    const updateTrackedOnScroll = () => {
      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      if (scrollBottom >= docHeight - 60) {
        setActiveTracked(trackSections[trackSections.length - 1].id);
        return;
      }

      const probeY = 150;
      let activeId = trackSections[0].id;
      for (const sec of trackSections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY) {
          activeId = sec.id;
        }
      }
      setActiveTracked(activeId);
    };

    updateTrackedOnScroll();
    window.addEventListener("scroll", updateTrackedOnScroll, { passive: true });
    window.addEventListener("resize", updateTrackedOnScroll);
  }

  window.addEventListener("scroll", () => {
    if (!hamburgerBtn || !navDrawer) return;
    const show = window.scrollY > 140 || navDrawer.classList.contains("is-open");
    hamburgerBtn.classList.toggle("is-visible", show);
  });

  // Subtle magnetic pull on desktop
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      if (window.innerWidth < 960) return;
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });

  // Live local time
  const timeEl = document.getElementById("localTimeDisplay");
  const updateTime = () => {
    if (!timeEl) return;
    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("en-US", {
        timeZone: data.brand.timezone || "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      }).format(now);
      timeEl.textContent = `${formatted} ${data.brand.timezoneLabel || ""}`.trim();
    } catch {
      timeEl.textContent = new Date().toLocaleTimeString();
    }
  };
  updateTime();
  setInterval(updateTime, 30000);

  /* ------------------------------------------------------------------------
     8a. Hero Portrait 3D Cube Assembly Effect (From Right Side)
     ------------------------------------------------------------------------ */
  const heroPortraitWrapEl = document.getElementById("heroPortraitWrap");
  const heroPortraitImgEl = document.getElementById("heroPortraitImg");
  const portraitCubeCanvas = document.getElementById("portraitCubeCanvas");
  const replayCubeBtn = document.getElementById("replayCubeBtn");
  let cubeAnimRaf = 0;

  const startPortraitCubeAssembly = () => {
    if (!heroPortraitWrapEl || !heroPortraitImgEl || !portraitCubeCanvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const run = () => {
      if (!heroPortraitImgEl.naturalWidth || !heroPortraitImgEl.naturalHeight) return;
      if (cubeAnimRaf) cancelAnimationFrame(cubeAnimRaf);

      const W = heroPortraitWrapEl.clientWidth;
      const H = heroPortraitWrapEl.clientHeight;
      if (!W || !H) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const canvasW = Math.round(W * 1.65);
      portraitCubeCanvas.width = Math.round(canvasW * dpr);
      portraitCubeCanvas.height = Math.round(H * dpr);

      const ctx = portraitCubeCanvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Exact object-fit: contain; object-position: center bottom layout math
      const iw = heroPortraitImgEl.naturalWidth;
      const ih = heroPortraitImgEl.naturalHeight;
      const fitScale = Math.min(W / iw, H / ih);
      const drawW = iw * fitScale;
      const drawH = ih * fitScale;
      const offX = (W - drawW) * 0.5;
      const offY = H - drawH;

      const COLS = 20;
      const ROWS = 24;
      const cellW = drawW / COLS;
      const cellH = drawH / ROWS;
      const cubes = [];

      // Sample alpha channel per grid cell so transparent background cubes are skipped
      let cellAlphaGrid = null;
      try {
        const probeCanvas = document.createElement("canvas");
        probeCanvas.width = COLS;
        probeCanvas.height = ROWS;
        const pCtx = probeCanvas.getContext("2d");
        if (pCtx) {
          pCtx.drawImage(heroPortraitImgEl, 0, 0, COLS, ROWS);
          cellAlphaGrid = pCtx.getImageData(0, 0, COLS, ROWS).data;
        }
      } catch (_err) {
        cellAlphaGrid = null;
      }

      for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS; r++) {
          if (cellAlphaGrid) {
            const alphaVal = cellAlphaGrid[(r * COLS + c) * 4 + 3];
            if (alphaVal < 28) continue;
          }

          const seed = Math.sin((c + 1) * 19.3 + (r + 1) * 47.7) * 43758.5453;
          const rand = seed - Math.floor(seed);
          const seed2 = Math.sin((c + 3) * 11.7 + (r + 5) * 29.1) * 19341.231;
          const rand2 = seed2 - Math.floor(seed2);

          const dx = offX + c * cellW;
          const dy = offY + r * cellH;
          const sx = (c / COLS) * iw;
          const sy = (r / ROWS) * ih;
          const sw = iw / COLS;
          const sh = ih / ROWS;

          // Tiny micro-cubes stream slowly from the right side to form the portrait
          const startX = W * 1.12 + rand * (W * 0.5);
          const startY = dy + (rand2 - 0.5) * (H * 0.5);
          const startRot = (rand - 0.5) * 2.2;
          const delay = c * 75 + Math.abs(r - ROWS / 2) * 26 + rand2 * 110;
          const duration = 1150 + rand * 420;

          cubes.push({ sx, sy, sw, sh, dx, dy, startX, startY, startRot, delay, duration });
        }
      }

      heroPortraitWrapEl.classList.add("is-assembling");
      const startTime = performance.now();

      const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

      const frame = (now) => {
        const elapsed = now - startTime;
        ctx.clearRect(0, 0, canvasW, H);
        let allDone = true;

        for (let i = 0; i < cubes.length; i++) {
          const b = cubes[i];
          const local = elapsed - b.delay;
          if (local <= 0) {
            allDone = false;
            continue;
          }

          const rawT = Math.min(local / b.duration, 1);
          if (rawT < 1) allDone = false;
          const t = easeOutCubic(rawT);

          const x = b.startX + (b.dx - b.startX) * t;
          const y = b.startY + (b.dy - b.startY) * t;
          const scale = 0.28 + 0.72 * t;
          const rot = b.startRot * (1 - t);
          const alpha = Math.min(rawT * 2.2, 1);
          const depth = (1 - t) * 7;

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(x + cellW / 2, y + cellH / 2);
          ctx.rotate(rot);
          ctx.scale(scale, scale);

          // 3D cube bevel / extrusion face while flying in
          if (rawT < 0.98) {
            ctx.fillStyle = "rgba(69, 92, 233, 0.26)";
            ctx.fillRect(-cellW / 2 + depth, -cellH / 2 + depth, cellW + 0.8, cellH + 0.8);
            ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
            ctx.fillRect(-cellW / 2 + depth * 0.5, -cellH / 2 + depth * 0.5, cellW + 0.8, cellH + 0.8);
          }

          ctx.drawImage(
            heroPortraitImgEl,
            b.sx,
            b.sy,
            b.sw,
            b.sh,
            -cellW / 2,
            -cellH / 2,
            cellW + 0.8,
            cellH + 0.8
          );

          if (rawT < 0.96) {
            ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
            ctx.lineWidth = 0.9;
            ctx.strokeRect(-cellW / 2, -cellH / 2, cellW, cellH);
          }
          ctx.restore();
        }

        if (!allDone) {
          cubeAnimRaf = requestAnimationFrame(frame);
        } else {
          heroPortraitWrapEl.classList.remove("is-assembling");
        }
      };

      cubeAnimRaf = requestAnimationFrame(frame);
    };

    if (heroPortraitImgEl.complete && heroPortraitImgEl.naturalWidth > 0) {
      run();
    } else {
      heroPortraitImgEl.addEventListener("load", run, { once: true });
    }
  };

  if (replayCubeBtn) {
    replayCubeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      startPortraitCubeAssembly();
    });
  }

  /* ------------------------------------------------------------------------
     8. Multi-Language Preloader Curtain (Dennis Snellenberg Effect)
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById("preloader");
  const preloaderWord = document.getElementById("preloaderWord");
  if (preloader && preloaderWord) {
    const greetings = [
      "Hello",
      "হ্যালো",
      "Bonjour",
      "Hola",
      "Ciao",
      "Olá",
      "こんにちは",
      "Hallo",
      "স্বাগতম"
    ];

    const finishPreloader = () => {
      if (preloader.classList.contains("is-leaving")) return;
      preloader.classList.add("is-leaving");
      document.body.classList.remove("is-preloading");
      setTimeout(startPortraitCubeAssembly, 420);
      setTimeout(() => {
        preloader.classList.add("is-done");
      }, 900);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (heroPortraitWrapEl) heroPortraitWrapEl.classList.remove("is-assembling");
      finishPreloader();
    } else {
      let idx = 0;
      const stepNext = () => {
        idx += 1;
        if (idx < greetings.length) {
          preloaderWord.textContent = greetings[idx];
          const delay = idx === greetings.length - 1 ? 260 : 135;
          setTimeout(stepNext, delay);
        } else {
          finishPreloader();
        }
      };

      setTimeout(stepNext, 420);
      preloader.addEventListener("click", finishPreloader);
    }
  }

  /* ------------------------------------------------------------------------
     9. Hero Portrait Card 3D Spatial Tilt & Specular Sheen
     ------------------------------------------------------------------------ */
  const portraitStage = document.getElementById("heroPortraitStage");
  const portraitCard = document.getElementById("heroPortraitCard");
  if (portraitStage && portraitCard) {
    let pTargetRx = 0;
    let pTargetRy = 0;
    let pCurRx = 0;
    let pCurRy = 0;
    let pHover = false;

    const applyPortraitTilt = (clientX, clientY) => {
      const rect = portraitCard.getBoundingClientRect();
      const nx = (clientX - rect.left) / rect.width;
      const ny = (clientY - rect.top) / rect.height;
      const factor = window.innerWidth < 960 ? 0.75 : 1;
      pTargetRy = (nx - 0.5) * 14 * factor;
      pTargetRx = -(ny - 0.5) * 12 * factor;
    };

    portraitStage.addEventListener("mousemove", (e) => {
      pHover = true;
      applyPortraitTilt(e.clientX, e.clientY);
    });

    portraitStage.addEventListener("mouseleave", () => {
      pHover = false;
    });

    portraitStage.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches && e.touches[0]) {
          pHover = true;
          portraitCard.classList.add("is-touching");
          applyPortraitTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: true }
    );

    portraitStage.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches && e.touches[0]) {
          pHover = true;
          applyPortraitTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: true }
    );

    portraitStage.addEventListener(
      "touchend",
      () => {
        setTimeout(() => {
          pHover = false;
          portraitCard.classList.remove("is-touching");
        }, 700);
      },
      { passive: true }
    );

    const animatePortrait = (now) => {
      const t = now * 0.001;
      if (!pHover) {
        const amp = window.innerWidth < 960 ? 0.7 : 1;
        pTargetRx = Math.sin(t * 1.1) * 2.4 * amp;
        pTargetRy = Math.cos(t * 0.85) * 3.2 * amp;
      }
      pCurRx += (pTargetRx - pCurRx) * 0.09;
      pCurRy += (pTargetRy - pCurRy) * 0.09;
      portraitCard.style.transform = `rotateX(${pCurRx.toFixed(2)}deg) rotateY(${pCurRy.toFixed(2)}deg)`;
      requestAnimationFrame(animatePortrait);
    };

    requestAnimationFrame(animatePortrait);
  }

  /* ------------------------------------------------------------------------
     10. Download CV Card Interactive Float & Feedback
     ------------------------------------------------------------------------ */
  const cvCard = document.getElementById("cvDownloadCard");
  const cvAction = document.getElementById("cvDownloadAction");
  if (cvCard && cvAction) {
    const labelEl = cvAction.querySelector(".cv-action-label");
    cvCard.addEventListener(
      "touchstart",
      () => {
        cvCard.classList.add("is-floating");
      },
      { passive: true }
    );
    cvCard.addEventListener(
      "touchend",
      () => {
        setTimeout(() => cvCard.classList.remove("is-floating"), 800);
      },
      { passive: true }
    );
    cvCard.addEventListener("click", () => {
      if (!labelEl) return;
      const prev = labelEl.textContent;
      labelEl.textContent = "Downloading ✓";
      setTimeout(() => {
        labelEl.textContent = prev || "Download";
      }, 1800);
    });
  }

  /* ------------------------------------------------------------------------
     11. Global Subtle Cursor Ambient Light Across Entire Website
     ------------------------------------------------------------------------ */
  const globalGlow = document.getElementById("globalCursorGlow");
  if (globalGlow && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let gxTarget = window.innerWidth * 0.5;
    let gyTarget = window.innerHeight * 0.35;
    let gxCur = gxTarget;
    let gyCur = gyTarget;
    let glowActive = false;

    const showGlowAt = (x, y) => {
      gxTarget = x;
      gyTarget = y;
      if (!glowActive) {
        glowActive = true;
        globalGlow.classList.add("is-visible");
      }
    };

    window.addEventListener("mousemove", (e) => showGlowAt(e.clientX, e.clientY), { passive: true });
    window.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches && e.touches[0]) showGlowAt(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );
    document.addEventListener("mouseleave", () => {
      glowActive = false;
      globalGlow.classList.remove("is-visible");
    });

    const tickGlobalGlow = () => {
      gxCur += (gxTarget - gxCur) * 0.14;
      gyCur += (gyTarget - gyCur) * 0.14;
      globalGlow.style.setProperty("--gx", `${gxCur.toFixed(1)}px`);
      globalGlow.style.setProperty("--gy", `${gyCur.toFixed(1)}px`);
      requestAnimationFrame(tickGlobalGlow);
    };
    requestAnimationFrame(tickGlobalGlow);
  }

  /* ------------------------------------------------------------------------
     12. Hero Typewriter Role Loop (Type & Erase with Cursor)
     ------------------------------------------------------------------------ */
  const heroTypedEl = document.getElementById("heroTypedWord");
  const typedRoles = (data.brand && Array.isArray(data.brand.typedRoles) && data.brand.typedRoles.length)
    ? data.brand.typedRoles
    : ["AI", "Machine Learning", "Computer Vision", "Development"];

  if (heroTypedEl && typedRoles.length) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      heroTypedEl.textContent = typedRoles.join(" · ");
    } else {
      let roleIdx = 0;
      let charIdx = typedRoles[0].length;
      let isDeleting = false;

      const stepTypewriter = () => {
        const currentWord = typedRoles[roleIdx];
        if (!isDeleting) {
          if (charIdx < currentWord.length) {
            charIdx += 1;
            heroTypedEl.textContent = currentWord.slice(0, charIdx);
            setTimeout(stepTypewriter, 85);
          } else {
            isDeleting = true;
            setTimeout(stepTypewriter, 1300);
          }
        } else {
          if (charIdx > 0) {
            charIdx -= 1;
            heroTypedEl.textContent = currentWord.slice(0, charIdx);
            setTimeout(stepTypewriter, 45);
          } else {
            isDeleting = false;
            roleIdx = (roleIdx + 1) % typedRoles.length;
            setTimeout(stepTypewriter, 260);
          }
        }
      };

      setTimeout(() => {
        isDeleting = true;
        stepTypewriter();
      }, 1500);
    }
  }

  /* ------------------------------------------------------------------------
     13. Dark / Light Mode Switcher with Circular Bloom Reveal Effect
     ------------------------------------------------------------------------ */
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-toggle]"));
  const getActiveTheme = () =>
    document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";

  const syncThemeButtons = (theme) => {
    const nextAction = theme === "dark" ? "Light Mode" : "Dark Mode";
    const ariaText = `Switch to ${nextAction}`;
    themeButtons.forEach((btn) => {
      btn.setAttribute("aria-label", ariaText);
      const labelEl = btn.querySelector(".theme-toggle-label");
      if (labelEl) labelEl.textContent = nextAction;
    });
  };

  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch (_err) {
      // ignore storage errors
    }
    syncThemeButtons(theme);
  };

  const spawnThemeRipple = (x, y, nextTheme) => {
    const ring = document.createElement("span");
    ring.className = `theme-ripple-ring is-${nextTheme}`;
    const maxR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    ring.style.setProperty("--ripple-size", `${Math.ceil(maxR * 2)}px`);
    document.body.appendChild(ring);
    requestAnimationFrame(() => ring.classList.add("is-expanding"));
    setTimeout(() => ring.remove(), 760);
  };

  syncThemeButtons(getActiveTheme());

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const current = getActiveTheme();
      const next = current === "dark" ? "light" : "dark";

      const rect = btn.getBoundingClientRect();
      const x = e.clientX || rect.left + rect.width / 2;
      const y = e.clientY || rect.top + rect.height / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      btn.classList.remove("is-spinning");
      void btn.offsetWidth;
      btn.classList.add("is-spinning");
      setTimeout(() => btn.classList.remove("is-spinning"), 580);

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      spawnThemeRipple(x, y, next);

      if (!prefersReduced && typeof document.startViewTransition === "function") {
        const transition = document.startViewTransition(() => {
          applyTheme(next);
        });
        transition.ready.then(() => {
          document.documentElement.animate(
            {
              clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`]
            },
            {
              duration: 640,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)"
            }
          );
        });
      } else {
        document.documentElement.classList.add("is-theme-fading");
        applyTheme(next);
        setTimeout(() => document.documentElement.classList.remove("is-theme-fading"), 450);
      }
    });
  });

  /* ------------------------------------------------------------------------
     14. Smart Local Portfolio Assistant Bot (Strictly Grounded in PORTFOLIO_DATA)
     ------------------------------------------------------------------------ */
  const botRoot = document.getElementById("portfolioBot");
  const botFab = document.getElementById("portfolioBotFab");
  const botPanel = document.getElementById("portfolioBotPanel");
  const botMessages = document.getElementById("botMessages");
  const botForm = document.getElementById("botForm");
  const botInput = document.getElementById("botInput");
  const botCloseBtn = document.getElementById("botCloseBtn");
  const botResetBtn = document.getElementById("botResetBtn");
  const botQuickChips = document.getElementById("botQuickChips");
  const botProactiveToast = document.getElementById("botProactiveToast");
  const botToastTrigger = document.getElementById("botToastTrigger");
  const botToastClose = document.getElementById("botToastClose");

  if (botRoot && botFab && botPanel && botMessages && botForm && botInput) {
    let toastDismissed = false;
    let toastAutoHideTimer = null;
    const hideProactiveToast = (permanent = true) => {
      if (toastAutoHideTimer) {
        clearTimeout(toastAutoHideTimer);
        toastAutoHideTimer = null;
      }
      if (permanent) toastDismissed = true;
      if (botProactiveToast) {
        botProactiveToast.classList.remove("is-visible");
        botProactiveToast.setAttribute("aria-hidden", "true");
      }
    };

    const showProactiveToast = () => {
      if (!botProactiveToast || toastDismissed || botRoot.classList.contains("is-open")) return;
      botProactiveToast.classList.add("is-visible");
      botProactiveToast.setAttribute("aria-hidden", "false");
      if (toastAutoHideTimer) clearTimeout(toastAutoHideTimer);
      toastAutoHideTimer = setTimeout(() => hideProactiveToast(true), 5500);
    };

    const toggleBot = (forceOpen) => {
      const nextOpen =
        typeof forceOpen === "boolean" ? forceOpen : !botRoot.classList.contains("is-open");
      botRoot.classList.toggle("is-open", nextOpen);
      botFab.setAttribute("aria-expanded", String(nextOpen));
      botPanel.setAttribute("aria-hidden", String(!nextOpen));
      if (nextOpen) {
        hideProactiveToast(true);
        setTimeout(() => botInput.focus(), 140);
      }
    };

    const appendBotMessage = (sender, htmlBody, actions = []) => {
      const msg = document.createElement("div");
      msg.className = `bot-msg ${sender === "user" ? "is-user" : "is-bot"}`;
      const actionHtml =
        Array.isArray(actions) && actions.length
          ? `<div class="bot-msg-actions">${actions
              .map((act) => {
                if (act.download) {
                  return `<a href="${escapeHtml(act.href)}" download="${escapeHtml(
                    act.download
                  )}" class="bot-action-btn">${escapeHtml(act.label)} ↓</a>`;
                }
                if (act.external) {
                  return `<a href="${escapeHtml(
                    act.href
                  )}" target="_blank" rel="noopener noreferrer" class="bot-action-btn">${escapeHtml(
                    act.label
                  )} ↗</a>`;
                }
                return `<button type="button" class="bot-action-btn" data-bot-jump="${escapeHtml(
                  act.href
                )}">${escapeHtml(act.label)} ↗</button>`;
              })
              .join("")}</div>`
          : "";
      msg.innerHTML = `<div class="bot-bubble">${htmlBody}${actionHtml}</div>`;
      botMessages.appendChild(msg);
      botMessages.scrollTop = botMessages.scrollHeight;
    };

    const answerPortfolioQuestion = (rawQuery) => {
      const q = (rawQuery || "").trim().toLowerCase();
      if (!q) return null;

      const hasAny = (words) =>
        words.some((w) => {
          const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i").test(q);
        });
      const publications = (data.aboutPage && data.aboutPage.publications) || [];
      const activities = (data.aboutPage && data.aboutPage.activitiesAndAwards) || [];
      const skillsList = (data.aboutPage && data.aboutPage.skills) || [];
      const experienceList = (data.aboutPage && data.aboutPage.experience) || [];
      const projectsList = Array.isArray(data.projects) ? data.projects : [];
      const edu = data.education || {};
      const brand = data.brand || {};
      const contact = data.contactPage || {};

      // 1. Specific Paper Match
      const matchedPaper = publications.find((p) => {
        const hay = `${p.title} ${p.venue} ${p.authors || ""} ${p.venueDetail || ""}`.toLowerCase();
        const tokens = ["sevfusion", "trimodnet", "potatohynet", "trustlens", "iccit", "icrest", "icctass", "lemon", "potato", "modulation", "sustainable media", "diagnosis"];
        return tokens.some((tok) => q.includes(tok) && hay.includes(tok));
      });
      if (matchedPaper) {
        const actions = [{ label: "View in Research", href: "#research" }];
        if (matchedPaper.link) {
          actions.push({ label: matchedPaper.linkLabel || "Read Feature", href: matchedPaper.link, external: true });
        }
        return {
          html: `<p><strong>${escapeHtml(matchedPaper.title)}</strong></p>
            <p><strong>Venue:</strong> ${escapeHtml(matchedPaper.venue)}<br/>
            <strong>Author Role:</strong> ${escapeHtml(matchedPaper.authors || "Mesbah Uddin Bhuiyan")}<br/>
            <strong>Status:</strong> ${escapeHtml(matchedPaper.status)}</p>
            ${matchedPaper.venueDetail ? `<p>${escapeHtml(matchedPaper.venueDetail)}</p>` : ""}`,
          actions
        };
      }

      // 2. Specific Award / Activity Match
      const matchedActivity = activities.find((a) => {
        const hay = `${a.title} ${a.organization} ${a.details}`.toLowerCase();
        const tokens = ["prompt battle", "dev fest", "daffodil", "cisco", "it essentials", "seminar", "transparency"];
        return tokens.some((tok) => q.includes(tok) && hay.includes(tok));
      });
      if (matchedActivity) {
        const actions = [{ label: "View Activities & Awards", href: "#activities" }];
        if (matchedActivity.link) {
          actions.push({ label: matchedActivity.linkLabel || "Details", href: matchedActivity.link, external: true });
        }
        return {
          html: `<p><strong>${escapeHtml(matchedActivity.title)}</strong> (${escapeHtml(matchedActivity.year)})</p>
            <p><strong>Organization:</strong> ${escapeHtml(matchedActivity.organization)}</p>
            <p>${escapeHtml(matchedActivity.details)}</p>`,
          actions
        };
      }

      // 2.5 Specific Project Match
      const matchedProject = projectsList.find((p) => {
        const hay = `${p.title} ${p.services || ""} ${(p.topics || []).join(" ")}`.toLowerCase();
        const tokens = [
          "online quiz",
          "exam platform",
          "feddg",
          "gatnet",
          "buytrust",
          "it firm",
          "itfirm",
          "loginsphere",
          "pneumonia detection",
          "aleaf",
          "stenet",
          "apple leaf",
          "swin-t",
          "city scenario",
          "opengl",
          "geogebra",
          "rainy city",
          "pc calculator",
          "calculator",
          "winforms",
          "poultypro",
          "poultrypro",
          "poultry",
          "billing",
          "invoice"
        ];
        return (q.includes(p.title.toLowerCase()) || tokens.some((tok) => q.includes(tok) && hay.includes(tok)));
      });
      if (matchedProject) {
        const stack =
          matchedProject.languages && matchedProject.languages.length
            ? matchedProject.languages.join(", ")
            : matchedProject.services || "System Design";
        const actions = [{ label: "View in Projects", href: "#projects" }];
        if (matchedProject.githubUrl) {
          actions.push({ label: "View GitHub Repo", href: matchedProject.githubUrl, external: true });
        }
        return {
          html: `<p><strong>${escapeHtml(matchedProject.title)}</strong></p>
            <p><strong>Stack:</strong> ${escapeHtml(stack)} · <strong>Updated:</strong> ${escapeHtml(
              matchedProject.updated || matchedProject.year || "2026"
            )}</p>
            <p>${escapeHtml(matchedProject.overview || matchedProject.summary || "")}</p>`,
          actions
        };
      }

      // 3. Unlisted Personal Info Guardrail (e.g., CGPA, phone, age)
      if (hasAny(["cgpa", "gpa", "grade", "marks", "result", "phone", "mobile", "whatsapp", "age", "birth", "salary", "gf", "married"])) {
        return {
          html: `<p>Sorry, that specific personal detail (like CGPA/grades or phone number) is not listed on this portfolio.</p>
            <p>You can see Mesbah&apos;s academic institutions (<strong>${escapeHtml(edu.shortUniversity || "AIUB")}</strong>, HSC &amp; SSC) or reach out directly via email at <strong>${escapeHtml(contact.email || "ratulmesbah@gmail.com")}</strong>.</p>`,
          actions: [
            { label: "Education", href: "#education" },
            { label: "Contact", href: "#contact" }
          ]
        };
      }

      // 4. University / Education / HSC / SSC
      if (hasAny(["university", "versity", "varsity", "uni", "aiub", "college", "school", "hsc", "ssc", "laboratory", "feni", "pilot", "study", "studying", "education", "degree", "dept", "department", "poro", "porashona", "kothay poro"])) {
        const schoolsHtml = Array.isArray(edu.schoolHistory)
          ? edu.schoolHistory
              .map((s) => `<li><strong>${escapeHtml(s.level)}:</strong> ${escapeHtml(s.institution)} (${escapeHtml(s.group)})</li>`)
              .join("")
          : "";
        return {
          html: `<p>Mesbah studies at <strong>${escapeHtml(edu.university)}</strong>:</p>
            <ul>
              <li><strong>Degree:</strong> ${escapeHtml(edu.degree)}</li>
              <li><strong>Status:</strong> ${escapeHtml(edu.status)} · ${escapeHtml(edu.location)}</li>
              ${schoolsHtml}
            </ul>`,
          actions: [{ label: "Go to Education", href: "#education" }]
        };
      }

      // 5. Research & Publications
      if (hasAny(["research", "paper", "publication", "published", "accepted", "author", "1st", "3rd", "4th", "conference", "journal", "gnn", "federated", "computer vision", "deep learning", "interests"])) {
        const paperBullets = publications
          .map(
            (p) =>
              `<li><strong>${escapeHtml(p.venue)}</strong> (${escapeHtml(p.status)}): ${escapeHtml(p.title)} — <em>${escapeHtml(p.authors || "")}</em></li>`
          )
          .join("");
        return {
          html: `<p>Mesbah focuses on <strong>${escapeHtml((data.researchInterests || []).join(", "))}</strong> and currently lists <strong>${publications.length} research works</strong>:</p>
            <ul>${paperBullets}</ul>`,
          actions: [{ label: "Go to Research", href: "#research" }]
        };
      }

      // 6. Specific Skill or General Skills & Tools
      const allSkillFlat = [];
      skillsList.forEach((grp) => {
        if (Array.isArray(grp.items)) {
          grp.items.forEach((it) => allSkillFlat.push({ cat: grp.category, item: it }));
        }
        if (Array.isArray(grp.subgroups)) {
          grp.subgroups.forEach((sub) => {
            (sub.items || []).forEach((it) => allSkillFlat.push({ cat: `${grp.category} · ${sub.title}`, item: it }));
          });
        }
      });
      const matchedSkills = allSkillFlat.filter((entry) => {
        const low = entry.item.toLowerCase();
        return low.length >= 2 && (q.includes(low) || (low === "c++" && q.includes("cpp")));
      });
      if (matchedSkills.length) {
        const uniqueItems = Array.from(new Set(matchedSkills.map((m) => `<strong>${escapeHtml(m.item)}</strong> (${escapeHtml(m.cat)})`)));
        return {
          html: `<p>Yes! Mesbah&apos;s Skills &amp; Tools stack includes ${uniqueItems.slice(0, 6).join(", ")}.</p>`,
          actions: [{ label: "Explore All Skills", href: "#skills" }]
        };
      }
      if (hasAny(["skill", "skills", "tool", "tools", "tech", "stack", "language", "programming", "framework", "database", "frontend", "backend", "concepts"])) {
        const summaryLines = skillsList
          .map((grp) => {
            if (Array.isArray(grp.subgroups)) {
              const names = grp.subgroups.map((s) => `${escapeHtml(s.title)}: ${escapeHtml((s.items || []).join(", "))}`).join(" · ");
              return `<li><strong>${escapeHtml(grp.category)}:</strong> ${names}</li>`;
            }
            return `<li><strong>${escapeHtml(grp.category)}:</strong> ${escapeHtml((grp.items || []).join(", "))}</li>`;
          })
          .join("");
        return {
          html: `<p>Here is Mesbah&apos;s technical stack from his portfolio:</p><ul>${summaryLines}</ul>`,
          actions: [{ label: "Go to Skills & Tools", href: "#skills" }]
        };
      }

      // 7. Activities & Awards
      if (hasAny(["award", "awards", "prize", "poster", "honor", "achievement", "achievements", "activity", "activities", "competition", "contest", "certificate", "certification"])) {
        const listHtml = activities
          .map((a) => `<li><strong>${escapeHtml(a.title)}</strong> (${escapeHtml(a.year)}) — ${escapeHtml(a.organization)}</li>`)
          .join("");
        return {
          html: `<p>Mesbah&apos;s featured awards &amp; activities:</p><ul>${listHtml}</ul>`,
          actions: [{ label: "Go to Activities & Awards", href: "#activities" }]
        };
      }

      // 8. Experience
      if (hasAny(["experience", "intern", "internship", "job", "work history", "career", "role"])) {
        const expHtml = experienceList
          .map((e) => `<li><strong>${escapeHtml(e.role)}</strong> at ${escapeHtml(e.organization)} (${escapeHtml(e.period)}): ${escapeHtml(e.details)}</li>`)
          .join("");
        return {
          html: `<ul>${expHtml}</ul>`,
          actions: [{ label: "Go to Experience", href: "#experience" }]
        };
      }

      // 9. Projects
      if (hasAny(["project", "projects", "quiz", "exam", "php", "mysql", "mvc", "feddg", "gatnet", "pneumonia", "grad-cam", "gradcam", "xray", "x-ray", "streamlit", "tensorflow", "buytrust", "ecommerce", "e-commerce", "figma", "uml", "it firm", "itfirm", "java", "swing", "oracle", "jdbc", "loginsphere", "aleaf", "stenet", "pytorch", "swin", "apple", "city", "opengl", "glut", "geogebra", "calculator", "winforms", "poultypro", "poultrypro", "poultry", "billing", "invoice", "work", "app", "experiments"])) {
        const projList = Array.isArray(data.projects) ? data.projects : [];
        if (projList.length) {
          const items = projList
            .map((p) => {
              const stack =
                p.languages && p.languages.length ? p.languages.join(", ") : p.services || "System Design";
              return `<li><strong>${escapeHtml(p.title)}</strong> (${escapeHtml(
                stack
              )} · ${escapeHtml(p.year || "2026")}) — ${escapeHtml(p.summary || p.overview || "")}</li>`;
            })
            .join("");
          const actions = [{ label: "Go to Projects", href: "#projects" }];
          projList.slice(0, 6).forEach((p) => {
            if (p.githubUrl) {
              const shortLabel = p.title.length > 16 ? p.title.split(" ").slice(0, 2).join(" ") : p.title;
              actions.push({ label: shortLabel, href: p.githubUrl, external: true });
            }
          });
          return {
            html: `<p>Here are Mesbah&apos;s featured builds in his <strong>Projects</strong> section:</p><ul>${items}</ul>`,
            actions
          };
        }
        return {
          html: `<p>Mesbah builds <strong>AI, Machine Learning, Deep Learning, Computer Vision</strong> and full-stack web solutions. You can browse his repositories on GitHub (<strong>@mesbah74</strong>).</p>`,
          actions: [
            { label: "Go to Projects", href: "#projects" },
            { label: "GitHub @mesbah74", href: "https://github.com/mesbah74", external: true }
          ]
        };
      }

      // 10. CV / Resume
      if (hasAny(["cv", "resume", "biodata", "download", "pdf"])) {
        return {
          html: `<p>You can download Mesbah Uddin Bhuiyan&apos;s latest <strong>CV (PDF)</strong> directly using the button below.</p>`,
          actions: [
            {
              label: "Download CV",
              href: "./assets/files/CV_Mesbah_Uddin_Bhuiyan.pdf?v=57",
              download: "Mesbah_Uddin_Bhuiyan_CV.pdf"
            }
          ]
        };
      }

      // 11. Contact & Social Links & Location
      if (hasAny(["contact", "email", "mail", "gmail", "reach", "hire", "collaborate", "linkedin", "researchgate", "github", "facebook", "social", "location", "dhaka", "bangladesh", "where", "kothay", "thako", "thaken"])) {
        const socialsLinks = (contact.socials || [])
          .map((s) => `<li><strong>${escapeHtml(s.label)}:</strong> ${escapeHtml(s.handle)}</li>`)
          .join("");
        return {
          html: `<p>You can reach Mesbah directly at <strong>${escapeHtml(contact.email)}</strong> (Location: <strong>${escapeHtml(contact.location)}</strong>).</p>
            <ul>${socialsLinks}</ul>`,
          actions: [
            { label: "Go to Contact Form", href: "#contact" },
            { label: "GitHub", href: "https://github.com/mesbah74", external: true }
          ]
        };
      }

      // 12. Who / Intro / Name
      if (hasAny(["who", "about", "mesbah", "name", "intro", "bio", "profile", "ke ", "parichoy", "tell me about"])) {
        return {
          html: `<p><strong>${escapeHtml(brand.fullName)}</strong> (<strong>@mesbah74</strong>) — ${escapeHtml(
            (brand.roleLines || []).join(" · ")
          )}.</p><p>${escapeHtml((data.home && data.home.introBio) || "")}</p>`,
          actions: [
            { label: "Education", href: "#education" },
            { label: "Research", href: "#research" }
          ]
        };
      }

      // 13. Greetings
      if (hasAny(["hi", "hello", "hey", "salam", "assalamu", "kemon", "hola", "namaste"])) {
        return {
          html: `<p>Hello! Ask me anything about <strong>Mesbah Uddin Bhuiyan&apos;s portfolio</strong> — his university (AIUB), HSC/SSC schools, accepted research papers, skills, awards, CV, or contact links.</p>`,
          actions: []
        };
      }

      // 14. Strict Out-of-Portfolio Guardrail
      return {
        html: `<p>I only answer questions using information from <strong>Mesbah&apos;s portfolio</strong> (University &amp; Education, Research Papers, Skills &amp; Tools, Activities &amp; Awards, Experience, CV, and Contact details).</p>
          <p>Try asking something like <em>&ldquo;Which university?&rdquo;</em>, <em>&ldquo;Accepted papers?&rdquo;</em>, or tap one of the quick topics below.</p>`,
        actions: [{ label: "Contact Mesbah", href: "#contact" }]
      };
    };

    const resetConversation = () => {
      botMessages.innerHTML = "";
      appendBotMessage(
        "bot",
        `<p>Hi! I&apos;m Mesbah&apos;s portfolio assistant. Ask me anything about his <strong>university, research papers, skills, awards,</strong> or <strong>contact details</strong>.</p>`
      );
    };

    const handleQuestionSubmit = (text) => {
      const clean = (text || "").trim();
      if (!clean) return;
      appendBotMessage("user", `<p>${escapeHtml(clean)}</p>`);
      const reply = answerPortfolioQuestion(clean);
      if (reply) {
        setTimeout(() => {
          appendBotMessage("bot", reply.html, reply.actions);
        }, 160);
      }
    };

    resetConversation();

    // Pop a proactive welcome bubble right after the page reveals past the preloader
    const scheduleProactiveGreeting = () => {
      let attempts = 0;
      const timer = setInterval(() => {
        attempts += 1;
        const stillPreloading = document.body.classList.contains("is-preloading");
        if (!stillPreloading || attempts >= 16) {
          clearInterval(timer);
          setTimeout(showProactiveToast, 450);
        }
      }, 220);
    };
    scheduleProactiveGreeting();

    if (botToastTrigger) {
      botToastTrigger.addEventListener("click", () => toggleBot(true));
    }
    if (botToastClose) {
      botToastClose.addEventListener("click", (e) => {
        e.stopPropagation();
        hideProactiveToast(true);
      });
    }

    botFab.addEventListener("click", () => toggleBot());
    if (botCloseBtn) botCloseBtn.addEventListener("click", () => toggleBot(false));
    if (botResetBtn) botResetBtn.addEventListener("click", () => resetConversation());

    botForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = botInput.value;
      botInput.value = "";
      handleQuestionSubmit(val);
    });

    if (botQuickChips) {
      botQuickChips.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-bot-q]");
        if (!chip) return;
        handleQuestionSubmit(chip.dataset.botQ || chip.textContent);
      });
    }

    botMessages.addEventListener("click", (e) => {
      const jumpBtn = e.target.closest("[data-bot-jump]");
      if (!jumpBtn) return;
      const sel = jumpBtn.dataset.botJump;
      const target = sel ? document.querySelector(sel) : null;
      if (target) {
        if (window.innerWidth <= 600) toggleBot(false);
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        target.classList.add("section-cpp-focus");
        setTimeout(() => target.classList.remove("section-cpp-focus"), 1900);
      }
    });

    document.addEventListener("pointerdown", (e) => {
      if (botRoot.classList.contains("is-open") && !botRoot.contains(e.target)) {
        toggleBot(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && botRoot.classList.contains("is-open")) {
        toggleBot(false);
      }
    });
  }
})();

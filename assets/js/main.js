(function () {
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

    const heroPortraitWrap = document.getElementById("heroPortraitWrap");
    if (heroPortraitWrap) {
      heroPortraitWrap.innerHTML = `<img src="${escapeHtml(imgSrc)}" alt="${altText}" />`;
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
     2. Interactive ML Knowledge Graph (Home)
     ------------------------------------------------------------------------ */
  const graphCanvas = document.getElementById("knowledgeGraphCanvas");
  if (graphCanvas && data.knowledgeGraph) {
    const leftIds = ["education", "research", "experience"];
    const rightIds = ["projects", "skills", "contact"];
    const nodeMap = new Map(data.knowledgeGraph.nodes.map((n) => [n.id, n]));

    const renderNode = (node, isCenter) => {
      const targetHref = node.target ? `${base}/${node.target}` : "#";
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
      const cls = isCenter ? "schema-node schema-node-center" : "schema-node";
      return `
        <a href="${targetHref}" class="${cls}" data-node-id="${escapeHtml(
        node.id
      )}" data-links="${escapeHtml((node.linksTo || []).join(","))}">
          <div class="schema-node-head"><span>${escapeHtml(node.title)}</span><span>↗</span></div>
          <div class="schema-node-body">${rows}</div>
        </a>
      `;
    };

    const leftHtml = leftIds.map((id) => nodeMap.get(id)).filter(Boolean).map((n) => renderNode(n, false)).join("");
    const centerHtml = renderNode(
      { ...data.knowledgeGraph.center, target: "about/", linksTo: data.knowledgeGraph.nodes.map((n) => n.id) },
      true
    );
    const rightHtml = rightIds.map((id) => nodeMap.get(id)).filter(Boolean).map((n) => renderNode(n, false)).join("");

    graphCanvas.innerHTML = `
      <svg class="graph-svg" id="knowledgeGraphSvg"></svg>
      <div class="graph-col">${leftHtml}</div>
      <div class="graph-col">${centerHtml}</div>
      <div class="graph-col">${rightHtml}</div>
    `;

    const svg = document.getElementById("knowledgeGraphSvg");
    const drawEdges = () => {
      if (!svg) return;
      const canvasRect = graphCanvas.getBoundingClientRect();
      const centerEl = graphCanvas.querySelector('[data-node-id="person"]');
      if (!centerEl) return;

      const edges = [];
      data.knowledgeGraph.nodes.forEach((n) => {
        (n.linksTo || []).forEach((targetId) => {
          const pair = [n.id, targetId].sort().join("--");
          if (!edges.some((e) => e.pair === pair)) {
            edges.push({ a: n.id, b: targetId, pair });
          }
        });
      });

      svg.innerHTML = edges
        .map((edge) => {
          const elA = graphCanvas.querySelector(`[data-node-id="${edge.a}"]`);
          const elB = graphCanvas.querySelector(`[data-node-id="${edge.b}"]`);
          if (!elA || !elB) return "";
          const rA = elA.getBoundingClientRect();
          const rB = elB.getBoundingClientRect();
          const x1 = rA.left - canvasRect.left + rA.width / 2;
          const y1 = rA.top - canvasRect.top + rA.height / 2;
          const x2 = rB.left - canvasRect.left + rB.width / 2;
          const y2 = rB.top - canvasRect.top + rB.height / 2;
          const cx = (x1 + x2) / 2;
          return `<path class="graph-edge" data-edge="${edge.pair}" d="M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}" />`;
        })
        .join("");
    };

    drawEdges();
    window.addEventListener("resize", drawEdges);

    const nodes = graphCanvas.querySelectorAll("[data-node-id]");
    nodes.forEach((node) => {
      node.addEventListener("mouseenter", () => {
        const id = node.dataset.nodeId;
        const linked = new Set((node.dataset.links || "").split(",").filter(Boolean));
        linked.add(id);
        nodes.forEach((other) => {
          const oid = other.dataset.nodeId;
          other.classList.toggle("is-linked", linked.has(oid));
          other.classList.toggle("is-dim", !linked.has(oid));
        });
        svg.querySelectorAll(".graph-edge").forEach((edgeEl) => {
          const parts = (edgeEl.dataset.edge || "").split("--");
          const active = parts.includes(id);
          edgeEl.classList.toggle("is-active", active);
          edgeEl.classList.toggle("is-dim", !active);
        });
      });

      node.addEventListener("mouseleave", () => {
        nodes.forEach((other) => other.classList.remove("is-linked", "is-dim"));
        svg.querySelectorAll(".graph-edge").forEach((edgeEl) => edgeEl.classList.remove("is-active", "is-dim"));
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Theme Toggle (Light / Dark)
     ------------------------------------------------------------------------ */
  const savedTheme = localStorage.getItem("portfolio_theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);

  const updateThemeButtons = (theme) => {
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.textContent = theme === "dark" ? "☀ Light" : "☾ Dark";
    });
  };
  updateThemeButtons(savedTheme);

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("portfolio_theme", next);
      updateThemeButtons(next);
    });
  });

  /* ------------------------------------------------------------------------
     4. Home Recent Work & /work Page Filtering + List/Grid Toggle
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

  // Work page
  const workHeadline = document.querySelector("[data-work-headline]");
  if (workHeadline && data.workPage) workHeadline.textContent = data.workPage.headline;

  const workFilters = document.getElementById("workFilters");
  const workListRows = document.getElementById("workListRows");
  const workGridTiles = document.getElementById("workGridTiles");
  const workListSection = document.getElementById("workListSection");
  const workGridSection = document.getElementById("workGridSection");
  const rowsViewBtn = document.getElementById("rowsViewBtn");
  const columnsViewBtn = document.getElementById("columnsViewBtn");

  if (workFilters && workListRows && workGridTiles) {
    let activeCategory = "All";

    const renderWorkProjects = () => {
      const filtered =
        activeCategory === "All"
          ? data.projects
          : data.projects.filter((p) => (p.categories || []).includes(activeCategory));

      workListRows.innerHTML = filtered
        .map(
          (p) => `
        <a href="${escapeHtml(p.link || "#")}" class="work-row" data-preview-title="${escapeHtml(
            p.title
          )}" data-preview-accent="${escapeHtml(p.accent || "#1c1d20")}">
          <h4 class="work-row-title">${escapeHtml(p.title)}</h4>
          <span class="work-row-meta">${escapeHtml(p.location)}</span>
          <span class="work-row-meta">${escapeHtml(p.services)}</span>
          <span class="work-row-meta work-row-year">${escapeHtml(p.year)}</span>
        </a>`
        )
        .join("");

      workGridTiles.innerHTML = filtered
        .map(
          (p) => `
        <a href="${escapeHtml(p.link || "#")}" class="work-tile">
          <div class="work-tile-thumb" style="background: ${escapeHtml(p.accent || "#1c1d20")}; color: #fff;">
            <span class="eyebrow">${escapeHtml((p.categories || []).join(" · "))}</span>
            <p style="margin-top:0.5rem;opacity:0.9;">${escapeHtml(p.summary || "")}</p>
          </div>
          <h4 class="work-tile-title">${escapeHtml(p.title)}</h4>
          <div class="work-tile-meta">
            <span>${escapeHtml(p.services)}</span>
            <span>${escapeHtml(p.year)}</span>
          </div>
        </a>`
        )
        .join("");

      attachFloatingPreview(workListRows);
    };

    const categories = data.workPage.categories || ["All"];
    workFilters.innerHTML = categories
      .map((cat) => {
        const count =
          cat === "All"
            ? data.projects.length
            : data.projects.filter((p) => (p.categories || []).includes(cat)).length;
        const activeCls = cat === activeCategory ? "active" : "";
        return `<button class="filter-pill ${activeCls}" data-filter="${escapeHtml(cat)}">${escapeHtml(
          cat
        )}<sup>${count}</sup></button>`;
      })
      .join("");

    workFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter]");
      if (!btn) return;
      activeCategory = btn.dataset.filter;
      workFilters.querySelectorAll(".filter-pill").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      renderWorkProjects();
    });

    if (rowsViewBtn && columnsViewBtn && workListSection && workGridSection) {
      rowsViewBtn.addEventListener("click", () => {
        rowsViewBtn.classList.add("active");
        columnsViewBtn.classList.remove("active");
        workListSection.classList.remove("is-hidden");
        workGridSection.classList.add("is-hidden");
      });
      columnsViewBtn.addEventListener("click", () => {
        columnsViewBtn.classList.add("active");
        rowsViewBtn.classList.remove("active");
        workGridSection.classList.remove("is-hidden");
        workListSection.classList.add("is-hidden");
      });
    }

    renderWorkProjects();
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
})();

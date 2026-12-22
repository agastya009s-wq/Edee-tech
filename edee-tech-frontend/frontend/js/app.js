document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  const tabs = document.querySelectorAll("#industryTabs .tab");
  const items = document.querySelectorAll("#industryGrid .industry-item");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      items.forEach((item) => {
        const match = filter === "all" || item.dataset.category === filter;
        item.style.display = match ? "block" : "none";
      });
    });
  });

  function appendLog(container, cls, text) {
    const line = document.createElement("p");
    line.className = cls;
    line.textContent = text;
    container.appendChild(line);
  }

  const simForm = document.getElementById("simForm");
  const simLog = document.getElementById("simLog");

  if (simForm && simLog) {
    simForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const service = document.getElementById("simService").value;
      const name = document.getElementById("simName").value.trim();
      const slot = document.getElementById("simSlot").value;
      const website = document.getElementById("simTrap").value;

      if (!name) return;

      simLog.innerHTML = "";
      appendLog(simLog, "log-info", `[INPUT] Sending request for ${name} (${service})...`);

      try {
        const res = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, service, slot, website })
        });

        const data = await res.json();

        if (!res.ok) {
          appendLog(simLog, "log-err", `[BLOCKED] ${data.error || "Request rejected."}`);
          return;
        }

        appendLog(simLog, "muted", `[CHECK] Validated slot: ${data.slot}`);
        appendLog(simLog, "log-ok", `[LOCKED] Reference ID: ${data.refId}`);
        appendLog(simLog, "log-ok", "[DONE] Booking stored securely in database.");
      } catch {
        appendLog(simLog, "log-err", "[OFFLINE] Backend server not reachable.");
      }
    });
  }

  const contactForm = document.getElementById("contactForm");
  const contactStatus = document.getElementById("contactStatus");

  if (contactForm && contactStatus) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const message = document.getElementById("contactMsg").value.trim();
      const company_url = document.getElementById("contactTrap").value;

      contactStatus.hidden = false;
      contactStatus.classList.remove("error");
      contactStatus.textContent = "Submitting securely...";

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, message, company_url })
        });

        const data = await res.json();

        if (!res.ok) {
          contactStatus.classList.add("error");
          contactStatus.textContent = data.error || "Could not submit request.";
          return;
        }

        contactStatus.textContent = `Request received (Ref: ${data.ticketId}). We will contact you shortly.`;
        contactForm.reset();
      } catch {
        contactStatus.classList.add("error");
        contactStatus.textContent = "Unable to connect to server. Please try again later.";
      }
    });
  }
});

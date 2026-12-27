// ===== Sample Data =====
const jobs = [
  {
    id: 1,
    title: "Frontend Web Developer",
    company: "NovaTech",
    category: "Web Dev",
    salary: "$1,200 / mo",
    skills: ["HTML", "CSS", "JavaScript", "Responsive UI"]
  },
  {
    id: 2,
    title: "UI/UX Designer",
    company: "BrightStudio",
    category: "UI/UX",
    salary: "$1,000 / mo",
    skills: ["Figma", "Wireframing", "Prototyping", "Design System"]
  },
  {
    id: 3,
    title: "Data Analyst Intern",
    company: "FinPulse",
    category: "Data",
    salary: "$850 / mo",
    skills: ["Excel", "SQL", "Python", "Data Visualization"]
  },
  {
    id: 4,
    title: "Technical Content Writer",
    company: "CloudNine",
    category: "Content",
    salary: "$750 / mo",
    skills: ["Copywriting", "SEO", "Research", "English"]
  }
];

const defaultWorkers = [
  {
    id: 101,
    name: "Nadia Putri",
    email: "nadia.putri@mail.com",
    phone: "0812-8899-1122",
    location: "Jakarta, ID",
    job: "UI/UX Designer — BrightStudio",
    portfolio: "https://dribbble.com/nadiaputri",
    skills: ["Figma", "Prototyping", "User Research", "CSS"],
    bio: "Passionate about crafting clean, accessible interfaces for web and mobile apps."
  },
  {
    id: 102,
    name: "Dimas Saputra",
    email: "dimas.dev@mail.com",
    phone: "0857-4433-2211",
    location: "Bandung, ID",
    job: "Frontend Web Developer — NovaTech",
    portfolio: "https://github.com/dimassaputra",
    skills: ["HTML", "CSS", "JavaScript", "React", "Git"],
    bio: "Frontend builder who loves smooth animations, dark mode UI, and fast performance."
  },
  {
    id: 103,
    name: "Alya Rahma",
    email: "alya.data@mail.com",
    phone: "0821-7766-5544",
    location: "Yogyakarta, ID",
    job: "Data Analyst Intern — FinPulse",
    portfolio: "https://linkedin.com/in/alyarahma",
    skills: ["Python", "SQL", "Excel", "Tableau"],
    bio: "Detail-oriented analyst turning messy spreadsheets into clear business insights."
  },
  {
    id: 104,
    name: "Bima Kusuma",
    email: "bima.writer@mail.com",
    phone: "0813-9900-3344",
    location: "Cirebon, ID",
    job: "Technical Content Writer — CloudNine",
    portfolio: "https://medium.com/@bimakusuma",
    skills: ["SEO", "English", "Copywriting", "Documentation"],
    bio: "Writes engaging, easy-to-follow tutorials and product documentation for tech teams."
  }
];

let workers = JSON.parse(localStorage.getItem("taskflow_workers")) || defaultWorkers;
let activeJobFilter = "All";

// ===== Theme Toggle (Light / Dark) =====
const htmlEl = document.documentElement;
const themeToggle = document.getElementById("themeToggle");

const savedTheme = localStorage.getItem("taskflow_theme") || "light";
htmlEl.setAttribute("data-theme", savedTheme);

themeToggle.addEventListener("click", () => {
  const current = htmlEl.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  htmlEl.setAttribute("data-theme", next);
  localStorage.setItem("taskflow_theme", next);
});

// ===== Render Jobs =====
function renderJobs() {
  const grid = document.getElementById("jobsGrid");
  const filtered = activeJobFilter === "All" ? jobs : jobs.filter(j => j.category === activeJobFilter);

  grid.innerHTML = filtered.map(job => `
    <article class="job-card">
      <div class="job-top">
        <span class="job-tag">${job.category}</span>
        <span class="job-salary">${job.salary}</span>
      </div>
      <h3>${job.title}</h3>
      <p class="job-company">${job.company}</p>
      <div class="skill-tags">
        ${job.skills.map(s => `<span class="skill-tag">${s}</span>`).join("")}
      </div>
      <button class="btn-primary btn-sm" onclick="selectJob('${job.title} — ${job.company}')">Apply for This Job</button>
    </article>
  `).join("");
}

window.selectJob = function(jobLabel) {
  document.getElementById("workerJob").value = jobLabel;
  document.getElementById("register").scrollIntoView({ behavior: "smooth" });
};

document.querySelectorAll("#jobFilters .filter-chip").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#jobFilters .filter-chip").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeJobFilter = btn.dataset.filter;
    renderJobs();
  });
});

// ===== Render Registered Workers (Company View) =====
function renderWorkers(query = "") {
  const grid = document.getElementById("talentsGrid");
  const q = query.trim().toLowerCase();

  const filtered = !q
    ? workers
    : workers.filter(w =>
        w.name.toLowerCase().includes(q) ||
        w.job.toLowerCase().includes(q) ||
        w.skills.some(s => s.toLowerCase().includes(q))
      );

  document.getElementById("statWorkers").textContent = workers.length;

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="color: var(--muted);">No matching workers found for "${query}".</p>`;
    return;
  }

  grid.innerHTML = filtered.map(w => {
    const initials = w.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
    return `
      <article class="talent-card">
        <div class="talent-head">
          <div class="avatar">${initials}</div>
          <div class="talent-meta">
            <h3>${w.name}</h3>
            <span>${w.location}</span>
          </div>
        </div>
        <div class="talent-job">Applying for: ${w.job}</div>
        <p class="talent-bio">${w.bio || "No bio provided."}</p>
        <div class="skill-tags">
          ${w.skills.map(s => `<span class="skill-tag">${s}</span>`).join("")}
        </div>
        <button class="btn-ghost btn-sm" onclick="openWorkerModal(${w.id})">View Personal Data &amp; Skills</button>
      </article>
    `;
  }).join("");
}

document.getElementById("talentSearch").addEventListener("input", (e) => {
  renderWorkers(e.target.value);
});

// ===== Applicant Form Submission =====
document.getElementById("workerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const skillsRaw = document.getElementById("workerSkills").value;
  const skillsArr = skillsRaw.split(",").map(s => s.trim()).filter(Boolean);

  const newWorker = {
    id: Date.now(),
    name: document.getElementById("workerName").value.trim(),
    email: document.getElementById("workerEmail").value.trim(),
    phone: document.getElementById("workerPhone").value.trim(),
    location: document.getElementById("workerLocation").value.trim(),
    job: document.getElementById("workerJob").value,
    portfolio: document.getElementById("workerPortfolio").value.trim(),
    skills: skillsArr.length ? skillsArr : ["General"],
    bio: document.getElementById("workerBio").value.trim()
  };

  workers.unshift(newWorker);
  localStorage.setItem("taskflow_workers", JSON.stringify(workers));

  e.target.reset();
  const successEl = document.getElementById("formSuccess");
  successEl.classList.add("show");
  setTimeout(() => successEl.classList.remove("show"), 5000);

  renderWorkers(document.getElementById("talentSearch").value);
});

// ===== Modal Details for Companies =====
const detailModal = document.getElementById("detailModal");
const modalContent = document.getElementById("modalContent");

window.openWorkerModal = function(id) {
  const w = workers.find(item => item.id === id);
  if (!w) return;

  modalContent.innerHTML = `
    <span class="eyebrow">Applicant Profile</span>
    <h2 style="margin-bottom: 4px;">${w.name}</h2>
    <p style="font-weight: 600; font-size: 0.92rem;">${w.job}</p>
    <div class="detail-list">
      <div><strong>Email:</strong> ${w.email}</div>
      <div><strong>Phone / WA:</strong> ${w.phone}</div>
      <div><strong>Location:</strong> ${w.location}</div>
      ${w.portfolio ? `<div><strong>Portfolio:</strong> <a href="${w.portfolio}" target="_blank" rel="noopener">${w.portfolio}</a></div>` : ""}
    </div>
    <p style="font-size: 0.92rem; color: var(--muted); margin-bottom: 14px;">${w.bio || "No bio provided."}</p>
    <div class="skill-tags">
      ${w.skills.map(s => `<span class="skill-tag">${s}</span>`).join("")}
    </div>
  `;
  detailModal.classList.add("open");
};

document.getElementById("closeModalBtn").addEventListener("click", () => detailModal.classList.remove("open"));
detailModal.addEventListener("click", (e) => {
  if (e.target === detailModal) detailModal.classList.remove("open");
});

// Init
renderJobs();
renderWorkers();

// ===== Interaksi =====
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Spotlight pada kartu mengikuti kursor
document.addEventListener("pointermove", (e) => {
  const card = e.target.closest(".job-card, .talent-card, .preview");
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty("--x", `${e.clientX - r.left}px`);
  card.style.setProperty("--y", `${e.clientY - r.top}px`);
});

// Cursor glow (hanya untuk mouse)
if (!calm && matchMedia("(pointer: fine)").matches) {
  const glow = document.createElement("div");
  glow.className = "cursor-glow";
  document.body.append(glow);
  addEventListener("pointermove", (e) => {
    glow.style.opacity = 1;
    glow.style.translate = `${e.clientX}px ${e.clientY}px`;
  });
  document.documentElement.addEventListener("pointerleave", () => (glow.style.opacity = 0));
}

// Animasi muncul saat scroll
if (!calm && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.filter(e => e.isIntersecting).forEach(({ target }, i) => {
      target.style.setProperty("--d", `${i * 0.09}s`);
      target.classList.replace("rv", "in");
      io.unobserve(target);
    });
  }, { rootMargin: "0px 0px -40px 0px" });

  const reveal = (selector) => document.querySelectorAll(selector).forEach(el => {
    el.classList.add("rv");
    io.observe(el);
  });
  reveal(".hero-content > *, .preview, .section-head, .register-info, .form-card, .job-card, .talent-card");

  // Kartu yang dirender ulang oleh filter atau pendaftar baru
  [["jobsGrid", ".job-card"], ["talentsGrid", ".talent-card"]].forEach(([id, card]) => {
    new MutationObserver(() => {
      if (document.activeElement.id !== "talentSearch") reveal(`#${id} ${card}`);
    }).observe(document.getElementById(id), { childList: true });
  });
}

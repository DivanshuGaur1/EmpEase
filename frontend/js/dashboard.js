/* ===================================================
   DASHBOARD — gradient stat cards (counts per entity)
   =================================================== */

const DASHBOARD_CARDS = [
  { key: "departments", label: "Total Departments", cls: "card-departments", icon: Icons.department },
  { key: "designations", label: "Total Designations", cls: "card-designations", icon: Icons.designation },
  { key: "users", label: "Total Users", cls: "card-users", icon: Icons.users },
  { key: "employees", label: "Total Employees", cls: "card-employees", icon: Icons.employees },
  { key: "evaluators", label: "Total Evaluators", cls: "card-evaluators", icon: Icons.evaluator },
  { key: "tasks", label: "Total Tasks", cls: "card-tasks", icon: Icons.task }
];

function renderDashboard() {
  const content = document.getElementById("page-content");
  content.innerHTML =
    '<div class="stat-grid" id="stat-grid">' +
    DASHBOARD_CARDS.map((c) =>
      '<div class="stat-card ' + c.cls + ' is-loading" id="stat-' + c.key + '">' +
        '<div class="stat-icon">' + c.icon + "</div>" +
        '<div class="stat-value">…</div>' +
        '<div class="stat-label">' + escapeHtml(c.label) + "</div>" +
      "</div>"
    ).join("") +
    "</div>";

  DASHBOARD_CARDS.forEach(async (c) => {
    const card = document.getElementById("stat-" + c.key);
    try {
      const data = await Api.get(CONFIG.ENDPOINTS[c.key]);
      const count = data && typeof data.totalElements === "number"
        ? data.totalElements
        : Api.asList(data).length;
      card.classList.remove("is-loading");
      card.querySelector(".stat-value").textContent = count;
    } catch (err) {
      card.classList.remove("is-loading");
      card.classList.add("is-error");
      card.querySelector(".stat-value").textContent = "—";
      card.querySelector(".stat-label").textContent = c.label + " (unavailable)";
      card.title = err.message;
    }
  });
}

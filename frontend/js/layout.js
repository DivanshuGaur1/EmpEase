/* ===================================================
   LAYOUT — shared sidebar + topbar for admin pages
   =================================================== */

const Icons = {
  dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  department: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 21V7l8-4 8 4v14"/><path d="M9 21v-6h6v6"/><path d="M9 11h.01M15 11h.01M12 7h.01"/></svg>',
  task: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 2v4M16 2v4M8 11h8M8 15h5"/></svg>',
  evaluation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 17.3 6.2 21l1.4-6.5L2.8 9.8l6.6-.6L12 3l2.6 6.2 6.6.6-4.8 4.7 1.4 6.5z"/></svg>',
  designation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="2.5"/><path d="M8 17.5c.7-1.6 2.2-2.5 4-2.5s3.3.9 4 2.5"/></svg>',
  employees: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c.8-3.4 3.3-5.3 6.5-5.3s5.7 1.9 6.5 5.3"/><circle cx="17.5" cy="8.5" r="2.4"/><path d="M16 14.8c2.4.4 4 2.1 4.6 4.6"/></svg>',
  evaluator: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.4"/><path d="M4.5 20c1-3.6 3.6-5.6 7.5-5.6s6.5 2 7.5 5.6"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>'
};

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", href: "dashboard.html", icon: Icons.dashboard },
  { key: "departments", label: "Departments", href: "departments.html", icon: Icons.department },
  { key: "tasks", label: "Tasks", href: "tasks.html", icon: Icons.task },
  { key: "evaluations", label: "Evaluation", href: "evaluations.html", icon: Icons.evaluation },
  { key: "designations", label: "Designation", href: "designations.html", icon: Icons.designation },
  { key: "employees", label: "Employees", href: "employees.html", icon: Icons.employees },
  { key: "evaluators", label: "Evaluator", href: "evaluators.html", icon: Icons.evaluator },
  { key: "users", label: "Users", href: "users.html", icon: Icons.users }
];

function renderLayout(activeKey, pageTitle) {
  const root = document.getElementById("layout-root");
  if (!root) return;

  const navHtml = NAV_ITEMS.map((item) => {
    const activeClass = item.key === activeKey ? "active" : "";
    return (
      '<li class="' + activeClass + '"><a href="' + item.href + '">' +
      item.icon + "<span>" + item.label + "</span></a></li>"
    );
  }).join("");

  const name = Auth.getUserName() || "Admin";
  const email = Auth.getUserEmail() || "";

  root.innerHTML =
    '<aside class="sidebar">' +
      '<div class="sidebar-brand">ADMIN</div>' +
      '<ul class="sidebar-nav">' + navHtml + "</ul>" +
      '<div class="sidebar-footer">' +
        '<ul><li><a href="#" id="logout-link">' + Icons.logout + "<span>Logout</span></a></li></ul>" +
      "</div>" +
    "</aside>" +
    '<div class="main-col">' +
      '<header class="topbar">' +
        "<h1>" + (pageTitle || "Dashboard") + "</h1>" +
        '<div class="topbar-user">' +
          '<div class="u-name">' + escapeHtml(name) + "</div>" +
          '<div class="u-email">' + escapeHtml(email) + "</div>" +
        "</div>" +
      "</header>" +
      '<main class="content" id="page-content"></main>' +
    "</div>";

  const logoutLink = document.getElementById("logout-link");
  if (logoutLink) {
    logoutLink.addEventListener("click", function (e) {
      e.preventDefault();
      Auth.logout("login-admin.html");
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

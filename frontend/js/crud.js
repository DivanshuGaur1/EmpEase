/* ===================================================
   CRUD — generic list + add/edit/delete engine
   ===================================================
   Call initCrudPage({...}) after renderLayout() on any
   entity page (departments.html, employees.html, etc).
   See README.md for the full config shape.
*/

function initCrudPage(config) {
  const {
    key,
    title,
    addLabel,
    idField = "id",
    columns,
    fields
  } = config;

  const endpoint = CONFIG.ENDPOINTS[key];
  const content = document.getElementById("page-content");
  let records = [];
  let editingId = null;

  content.innerHTML =
    '<div class="page-header">' +
      "<h1>" + escapeHtml(title) + "</h1>" +
      '<button class="btn-primary" id="crud-add-btn">+ ' + escapeHtml(addLabel || "Add New") + "</button>" +
    "</div>" +
    '<div class="table-card">' +
      "<table><thead><tr>" +
        columns.map((c) => "<th>" + escapeHtml(c.label) + "</th>").join("") +
        "<th>Actions</th>" +
      "</tr></thead><tbody id=\"crud-tbody\"></tbody></table>" +
    "</div>" +
    '<div class="modal-overlay hidden" id="crud-modal">' +
      '<div class="modal-box">' +
        '<h2 id="crud-modal-title">Add</h2>' +
        '<div class="form-error" id="crud-form-error"></div>' +
        '<form id="crud-form">' +
          '<div id="crud-fields"></div>' +
          '<div class="modal-actions">' +
            '<button type="button" class="btn-secondary" id="crud-cancel-btn">Cancel</button>' +
            '<button type="submit" class="btn-primary">Save</button>' +
          "</div>" +
        "</form>" +
      "</div>" +
    "</div>";

  const tbody = document.getElementById("crud-tbody");
  const modal = document.getElementById("crud-modal");
  const form = document.getElementById("crud-form");
  const fieldsHost = document.getElementById("crud-fields");
  const formError = document.getElementById("crud-form-error");

  document.getElementById("crud-add-btn").addEventListener("click", () => openModal(null));
  document.getElementById("crud-cancel-btn").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  form.addEventListener("submit", handleSubmit);

  function colspan() { return columns.length + 1; }

  async function load() {
    tbody.innerHTML = '<tr><td colspan="' + colspan() + '" class="loading-row">Loading…</td></tr>';
    try {
      const data = await Api.get(endpoint);
      records = Api.asList(data);
      renderRows();
    } catch (err) {
      tbody.innerHTML = '<tr><td colspan="' + colspan() + '" class="error-row">' + escapeHtml(err.message) + "</td></tr>";
    }
  }

  function renderRows() {
    if (!records.length) {
      tbody.innerHTML =
        '<tr><td colspan="' + colspan() + '" class="empty-row">No records yet. Click "' +
        escapeHtml(addLabel || "Add New") + '" to create the first one.</td></tr>';
      return;
    }
    tbody.innerHTML = records.map((r) => {
      const cells = columns.map((c) => "<td>" + escapeHtml(formatCell(r[c.key])) + "</td>").join("");
      return (
        "<tr>" + cells +
        '<td class="actions-cell">' +
          '<button class="btn-icon edit" data-id="' + r[idField] + '">Edit</button>' +
          '<button class="btn-icon delete" data-id="' + r[idField] + '">Delete</button>' +
        "</td></tr>"
      );
    }).join("");

    tbody.querySelectorAll(".edit").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rec = records.find((r) => String(r[idField]) === btn.dataset.id);
        openModal(rec || null);
      });
    });
    tbody.querySelectorAll(".delete").forEach((btn) => {
      btn.addEventListener("click", () => handleDelete(btn.dataset.id));
    });
  }

  function formatCell(value) {
    if (value === null || value === undefined) return "—";
    if (typeof value === "object") return JSON.stringify(value);
    return value;
  }

  function openModal(record) {
    editingId = record ? record[idField] : null;
    document.getElementById("crud-modal-title").textContent = record ? "Edit " + title : "Add " + title;
    formError.classList.remove("visible");
    formError.textContent = "";

    fieldsHost.innerHTML = fields.map((f) => {
      const value = record && record[f.key] !== undefined && record[f.key] !== null ? record[f.key] : "";
      const requiredAttr = f.required ? "required" : "";
      if (f.type === "textarea") {
        return (
          '<div class="field-group"><label>' + escapeHtml(f.label) + "</label>" +
          '<textarea name="' + f.key + '" ' + requiredAttr + ">" + escapeHtml(value) + "</textarea></div>"
        );
      }
      if (f.type === "select") {
        const opts = (f.options || []).map((o) => {
          const optVal = typeof o === "object" ? o.value : o;
          const optLabel = typeof o === "object" ? o.label : o;
          const selected = String(optVal) === String(value) ? "selected" : "";
          return '<option value="' + escapeHtml(optVal) + '" ' + selected + ">" + escapeHtml(optLabel) + "</option>";
        }).join("");
        return (
          '<div class="field-group"><label>' + escapeHtml(f.label) + "</label>" +
          '<select name="' + f.key + '" ' + requiredAttr + ">" +
          '<option value="">Select…</option>' + opts + "</select></div>"
        );
      }
      const type = f.type || "text";
      return (
        '<div class="field-group"><label>' + escapeHtml(f.label) + "</label>" +
        '<input type="' + type + '" name="' + f.key + '" value="' + escapeHtml(value) + '" ' +
        requiredAttr + (f.placeholder ? ' placeholder="' + escapeHtml(f.placeholder) + '"' : "") + "></div>"
      );
    }).join("");

    modal.classList.remove("hidden");
  }

  function closeModal() {
    modal.classList.add("hidden");
    editingId = null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = {};
    fields.forEach((f) => {
      const raw = form.elements[f.key] ? form.elements[f.key].value : "";
      payload[f.key] = f.type === "number" ? (raw === "" ? null : Number(raw)) : raw;
    });

    const submitBtn = form.querySelector("button[type=submit]");
    submitBtn.disabled = true;
    submitBtn.textContent = "Saving…";

    try {
      if (editingId !== null) {
        await Api.put(endpoint + "/" + editingId, payload);
      } else {
        await Api.post(endpoint, payload);
      }
      closeModal();
      await load();
    } catch (err) {
      formError.textContent = err.message;
      formError.classList.add("visible");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Save";
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this record? This can't be undone.")) return;
    try {
      await Api.del(endpoint + "/" + id);
      await load();
    } catch (err) {
      window.alert(err.message);
    }
  }

  load();
  return { reload: load };
}

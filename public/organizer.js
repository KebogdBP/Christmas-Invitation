"use strict";

const byId = (id) => document.getElementById(id);
const form = byId("organizer-form");
const keyInput = byId("organizer-key");
const status = byId("organizer-status");
const login = byId("organizer-login");
const results = byId("organizer-results");
const body = byId("organizer-rows");
const callbacksBody = byId("organizer-callbacks");
const download = byId("organizer-download");
const refresh = byId("organizer-refresh");
const logout = byId("organizer-logout");
const loginButton = form.querySelector("button");
const unknownChildren = byId("organizer-unknown-children");
const filter = byId("organizer-filter");
const editor = byId("organizer-edit");
const editorForm = byId("organizer-edit-form");
const editName = byId("organizer-edit-name");
const editAttendance = byId("organizer-edit-attendance");
const editChildren = byId("organizer-edit-children");
const editPhone = byId("organizer-edit-phone");
const editSave = byId("organizer-edit-save");
const editClose = byId("organizer-edit-close");
const editError = byId("organizer-edit-error");
const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "short", timeStyle: "short", timeZone: "Europe/Moscow",
});
const numberFormatter = new Intl.NumberFormat("ru-RU");
let entries = [];
let organizerKey = "";
let editing = null;

function tableValues(row) {
  return [row.name, row.children ?? "—", dateFormatter.format(new Date(row.updatedAt))];
}

function setStatus(message, isError = false) {
  status.textContent = message;
  status.toggleAttribute("data-error", isError);
}

function setTableVisibility(tableBody, emptyId, items) {
  tableBody.closest(".table-scroll").hidden = items.length === 0;
  byId(emptyId).hidden = items.length > 0;
}

function addEditButton(tr, kind, row) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button button-outline organizer-edit-button";
  button.textContent = "Изменить";
  button.dataset.editId = row.id;
  const entryLabel = row.name || "без имени";
  button.setAttribute("aria-label", `Изменить ${kind === "reply" ? "ответ" : "заявку"}: ${entryLabel}`);
  button.addEventListener("click", () => openEditor(kind, row));
  const cell = tr.insertCell();
  cell.className = "organizer-row-action";
  cell.append(button);
}

function renderReplies() {
  const visible = filter.value === "all" ? entries : entries.filter((row) => row.attendance === filter.value);
  body.replaceChildren(...visible.map((row) => {
    const tr = document.createElement("tr");
    tr.setAttribute("role", "row");
    tr.insertCell().textContent = row.name || "Без имени";
    tr.insertCell().textContent = row.attendance === "yes" ? "Буду" : "Не буду";
    const children = tr.insertCell();
    children.textContent = row.attendance === "yes" ? row.children ?? "—" : "—";
    children.dataset.label = "Детей";
    tr.insertCell().textContent = dateFormatter.format(new Date(row.updatedAt));
    addEditButton(tr, "reply", row);
    return tr;
  }));
  setTableVisibility(body, "organizer-no-guests", visible);
}

function renderDashboard({ rows, callbacks, stats, maxConfigured }) {
  entries = rows;
  const attendees = entries.filter((row) => row.attendance === "yes");
  const children = attendees.reduce((sum, row) => sum + (row.children ?? 0), 0);
  const unknown = attendees.filter((row) => row.children == null).length;
  const metrics = { visitors: stats.visitors, yes: stats.yes, no: stats.no, children };
  for (const [name, value] of Object.entries(metrics)) {
    byId(`organizer-${name}`).textContent = numberFormatter.format(value);
  }
  unknownChildren.textContent = `Без указания числа детей — ${numberFormatter.format(unknown)}`;
  unknownChildren.hidden = unknown === 0;

  renderReplies();

  callbacksBody.replaceChildren(...callbacks.map((row) => {
    const tr = document.createElement("tr");
    tr.setAttribute("role", "row");
    tr.insertCell().textContent = row.name;
    const phoneLink = document.createElement("a");
    phoneLink.href = `tel:${row.phone}`;
    phoneLink.textContent = row.phone;
    tr.insertCell().append(phoneLink);
    tr.insertCell().textContent = dateFormatter.format(new Date(row.createdAt));
    const delivery = tr.insertCell();
    delivery.textContent = row.maxSentAt ? "Отправлено" : maxConfigured ? "В очереди" : "—";
    delivery.dataset.label = "MAX";
    addEditButton(tr, "callback", row);
    return tr;
  }));

  byId("organizer-max-status").textContent = maxConfigured
    ? "Уведомления в MAX подключены."
    : "Бот MAX пока не подключён.";
  setTableVisibility(callbacksBody, "organizer-no-callbacks", callbacks);
  download.hidden = attendees.length === 0;
}

function lockDashboard() {
  organizerKey = "";
  editor.close();
  editorForm.reset();
  editing = null;
  entries = [];
  body.replaceChildren();
  callbacksBody.replaceChildren();
  filter.value = "all";
  results.hidden = true;
  login.hidden = false;
  keyInput.value = "";
  setStatus("");
}

function dashboardRequest(key, changes) {
  const headers = { Authorization: `Bearer ${key}` };
  if (changes) headers["Content-Type"] = "application/json";
  return fetch("/api/organizer", {
    headers,
    method: changes ? "PATCH" : "GET",
    body: changes ? JSON.stringify(changes) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
}

async function loadDashboard(key) {
  if (loginButton.disabled) return;
  if (!key) {
    setStatus("Введите код организатора.", true);
    return;
  }
  const signingIn = login.hidden === false;
  loginButton.disabled = refresh.disabled = logout.disabled = true;
  setStatus("Загружаем данные…");
  try {
    const response = await dashboardRequest(key);
    if (response.status === 401) {
      lockDashboard();
      keyInput.focus();
      setStatus("Код организатора не подошёл.", true);
      return;
    }
    if (!response.ok) throw new Error("Could not load dashboard");
    renderDashboard(await response.json());
    organizerKey = key;
    keyInput.value = "";
    login.hidden = true;
    results.hidden = false;
    setStatus(`Данные обновлены · ${dateFormatter.format(new Date())} МСК`);
    if (signingIn) results.focus();
  } catch {
    setStatus("Не удалось загрузить данные. Попробуйте ещё раз.", true);
  } finally {
    loginButton.disabled = refresh.disabled = logout.disabled = false;
  }
}

function updateEditorFields() {
  const isReply = editing.kind === "reply";
  const showChildren = isReply && editAttendance.value === "yes";
  byId("organizer-edit-attendance-field").hidden = editAttendance.disabled = !isReply;
  byId("organizer-edit-children-field").hidden = editChildren.disabled = !showChildren;
  byId("organizer-edit-phone-field").hidden = editPhone.disabled = isReply;
  editName.required = !isReply || showChildren;
  editPhone.required = !isReply;
}

function openEditor(kind, row) {
  if (!organizerKey || refresh.disabled) return;
  editing = { kind, row };
  byId("organizer-edit-title").textContent = kind === "reply" ? "Изменить ответ" : "Изменить заявку";
  editError.hidden = true;
  editName.value = row.name;
  editAttendance.value = row.attendance ?? "yes";
  editChildren.value = row.attendance === "yes" ? row.children ?? "" : "";
  editPhone.value = row.phone ?? "";
  updateEditorFields();
  editor.showModal();
  editName.focus();
}

function showEditError(message) {
  editError.textContent = message;
  editError.hidden = false;
}

editAttendance.addEventListener("change", updateEditorFields);
editClose.addEventListener("click", () => editor.close());
editor.addEventListener("cancel", (event) => {
  if (editSave.disabled) event.preventDefault();
});
editor.addEventListener("close", () => {
  editorForm.reset();
  editing = null;
});
editorForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!organizerKey || !editing || editSave.disabled) return;
  const { kind, row } = editing;
  const changes = { id: row.id, kind, name: editName.value.trim() };
  if (kind === "reply") {
    changes.attendance = editAttendance.value;
    changes.children = editChildren.disabled || editChildren.value === "" ? null : editChildren.valueAsNumber;
    changes.previousUpdatedAt = row.updatedAt;
  } else {
    changes.phone = editPhone.value.trim();
    changes.previousName = row.name;
    changes.previousPhone = row.phone;
  }
  editSave.disabled = editClose.disabled = true;
  editSave.textContent = "Сохраняем…";
  editError.hidden = true;
  try {
    const response = await dashboardRequest(organizerKey, changes);
    if (response.status === 401) {
      lockDashboard();
      keyInput.focus();
      setStatus("Войдите снова, чтобы сохранить изменения.", true);
      return;
    }
    if (response.status === 409) {
      showEditError("Запись уже изменилась. Закройте окно и обновите данные.");
      return;
    }
    if (response.status === 400) {
      const { error } = await response.json();
      const messages = {
        invalid_name: "Введите имя длиной от 2 до 80 символов.",
        invalid_children: "Укажите число детей от 0 до 100 или оставьте поле пустым.",
        invalid_phone: "Проверьте номер телефона.",
      };
      showEditError(messages[error] ?? "Проверьте данные и попробуйте ещё раз.");
      return;
    }
    if (!response.ok) throw new Error("Could not save the record");
    renderDashboard(await response.json());
    editor.close();
    setStatus("Изменения сохранены.");
    const editAgain = document.querySelector(`[data-edit-id="${CSS.escape(row.id)}"]`);
    (editAgain ?? filter).focus();
  } catch {
    showEditError("Не удалось сохранить изменения. Попробуйте ещё раз.");
  } finally {
    editSave.disabled = editClose.disabled = false;
    editSave.textContent = "Сохранить";
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  loadDashboard(keyInput.value.trim());
});
refresh.addEventListener("click", () => loadDashboard(organizerKey));
filter.addEventListener("change", renderReplies);
logout.addEventListener("click", () => {
  lockDashboard();
  keyInput.focus();
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) lockDashboard();
});

download.addEventListener("click", () => {
  const lines = [["Имя", "Детей", "Обновлено"], ...entries.filter((row) => row.attendance === "yes").map(tableValues)];
  const csv = lines.map((line) => line.map((value) => {
    const text = String(value);
    const cell = /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
    return '"' + cell.replace(/"/g, '""') + '"';
  }).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "rozhdestvo-otvety.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

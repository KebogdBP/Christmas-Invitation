"use strict";

const form = document.querySelector("#organizer-form");
const keyInput = document.querySelector("#organizer-key");
const status = document.querySelector("#organizer-status");
const results = document.querySelector("#organizer-results");
const body = document.querySelector("#organizer-rows");
const callbacksBody = document.querySelector("#organizer-callbacks");
const download = document.querySelector("#organizer-download");
const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "short", timeStyle: "short", timeZone: "Europe/Moscow",
});
let entries = [];

function tableValues(row) {
  return [row.name, row.children ?? "—", dateFormatter.format(new Date(row.updatedAt))];
}

function setTableVisibility(tableBody, emptyId, items) {
  tableBody.closest(".table-scroll").hidden = items.length === 0;
  document.querySelector(emptyId).hidden = items.length > 0;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submit = form.querySelector("button");
  if (submit.disabled) return;
  submit.disabled = true;
  results.hidden = true;
  status.textContent = "Загружаем ответы…";
  try {
    const response = await fetch("/api/organizer", {
      headers: { Authorization: `Bearer ${keyInput.value.trim()}` },
      cache: "no-store",
    });
    if (response.status === 401) {
      status.textContent = "Код организатора не подошёл.";
      return;
    }
    if (!response.ok) throw new Error("Could not load responses");
    const { rows, callbacks = [], stats, maxConfigured } = await response.json();
    entries = rows.filter((row) => row.attendance === "yes");
    keyInput.value = "";
    const children = entries.reduce((sum, row) => sum + (row.children ?? 0), 0);
    const unknown = entries.filter((row) => row.children == null).length;
    const declined = stats?.no ?? rows.length - entries.length;
    status.textContent = `Придут — ${entries.length} · Не придут — ${declined} · Детей к подаркам — ${children}` +
      (unknown ? ` · Без указания числа детей — ${unknown}` : "");
    body.replaceChildren(...entries.map((row) => {
      const tr = document.createElement("tr");
      tableValues(row).forEach((value) => {
        const td = tr.insertCell();
        td.textContent = value;
      });
      return tr;
    }));
    callbacksBody.replaceChildren(...callbacks.map((row) => {
      const tr = document.createElement("tr");
      tr.insertCell().textContent = row.name;
      const phoneLink = document.createElement("a");
      phoneLink.href = `tel:${row.phone}`;
      phoneLink.textContent = row.phone;
      tr.insertCell().append(phoneLink);
      tr.insertCell().textContent = dateFormatter.format(new Date(row.createdAt));
      tr.insertCell().textContent = row.maxSentAt ? "Отправлено" : maxConfigured ? "В очереди" : "—";
      return tr;
    }));
    document.querySelector("#organizer-max-status").textContent = maxConfigured
      ? "Уведомления в MAX подключены."
      : "Бот MAX пока не подключён. Заявки доступны здесь.";
    setTableVisibility(body, "#organizer-no-guests", entries);
    setTableVisibility(callbacksBody, "#organizer-no-callbacks", callbacks);
    download.hidden = entries.length === 0;
    results.hidden = false;
  } catch {
    status.textContent = "Не удалось загрузить список. Попробуйте ещё раз.";
  } finally {
    submit.disabled = false;
  }
});

download.addEventListener("click", () => {
  const lines = [["Имя", "Детей", "Обновлено"], ...entries.map(tableValues)];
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

"use strict";

const form = document.querySelector("#organizer-form");
const keyInput = document.querySelector("#organizer-key");
const status = document.querySelector("#organizer-status");
const results = document.querySelector("#organizer-results");
const body = document.querySelector("#organizer-rows");
const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "short", timeStyle: "short", timeZone: "Europe/Moscow",
});
let entries = [];

function tableValues(row) {
  return [row.name, row.attendance === "yes" ? "Буду" : "Не буду", row.children, dateFormatter.format(new Date(row.updatedAt))];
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
    ({ rows: entries } = await response.json());
    keyInput.value = "";
    const attending = entries.filter((row) => row.attendance === "yes");
    const children = attending.reduce((sum, row) => sum + row.children, 0);
    status.textContent = entries.length
      ? `Придут — ${attending.length} · Не придут — ${entries.length - attending.length} · Детей к подаркам — ${children}`
      : "Ответов пока нет.";
    body.replaceChildren(...entries.map((row) => {
      const tr = document.createElement("tr");
      tableValues(row).forEach((value) => {
        const td = tr.insertCell();
        td.textContent = value;
      });
      return tr;
    }));
    results.hidden = entries.length === 0;
  } catch {
    status.textContent = "Не удалось загрузить список. Попробуйте ещё раз.";
  } finally {
    submit.disabled = false;
  }
});

document.querySelector("#organizer-download").addEventListener("click", () => {
  const lines = [["Имя", "Ответ", "Детей", "Обновлено"], ...entries.map(tableValues)];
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

"use strict";

const clock = document.querySelector("[data-countdown]");
const endTime = Date.parse(clock.dataset.countdown);
const clockUnits = ["days", "hours", "minutes", "seconds"].map((unit) => clock.querySelector(`[data-unit="${unit}"]`));

function updateClock() {
  const remaining = Math.ceil((endTime - Date.now()) / 1000);
  if (remaining <= 0) {
    clock.hidden = true;
    document.querySelector("#countdown-finished").hidden = false;
    return false;
  }
  const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
  values.forEach((value, index) => {
    clockUnits[index].textContent = String(value).padStart(2, "0");
  });
  clock.hidden = false;
  return true;
}

if (updateClock()) {
  const timer = window.setInterval(() => {
    if (!updateClock()) window.clearInterval(timer);
  }, 1000);
}

const questions = [
  {
    prompt: "Что было самым большим счастьем для человека в Эдеме?",
    options: ["Красота сада", "Общение с Создателем", "Возможность дать имена животным"],
    answer: 1,
    detail: "Самым дорогим для человека было общение с Богом.",
  },
  {
    prompt: "О каком дереве Бог предупредил человека?",
    options: ["О дереве жизни", "О маслине", "О дереве познания добра и зла"],
    answer: 2,
    detail: "Бог предупредил, что с этого дерева нельзя есть плоды.",
  },
  {
    prompt: "Кому предстояло победить грех по Божьему обещанию?",
    options: ["Обещанному Потомку", "Самому мудрому царю", "Сильному воину"],
    answer: 0,
    detail: "Бог дал людям надежду на обещанного Потомка.",
  },
  {
    prompt: "Какое имя звучит в книге Исаии, а какое ангел сказал Марии?",
    options: ["Иисус, затем Еммануил", "Еммануил, затем Иисус", "Оба раза Еммануил"],
    answer: 1,
    detail: "Исаия упомянул имя Еммануил, а ангел сказал Марии назвать Сына Иисусом.",
  },
  {
    prompt: "Почему Мария положила Младенца в кормушку для скота?",
    options: ["Пастухи приготовили её заранее", "Так было принято в Вифлееме", "В гостинице не было места"],
    answer: 2,
    detail: "Для Марии и Иосифа не нашлось места в гостинице.",
  },
  {
    prompt: "Кто пришёл поклониться Младенцу?",
    options: ["Пастухи и мудрецы", "Только пастухи", "Только мудрецы"],
    answer: 0,
    detail: "К Христу пришли и пастухи, и мудрецы.",
  },
  {
    prompt: "Какое событие произошло после креста?",
    options: ["Весть ангела Марии", "Воскресение Христа", "Рождение Христа"],
    answer: 1,
    detail: "Христос воскрес, чтобы принять нас в Свою семью.",
  },
];

const quizCard = document.querySelector("#quiz-card");
const quizStep = document.querySelector("#quiz-step");
const quizQuestion = document.querySelector("#quiz-question");
const quizOptions = document.querySelector("#quiz-options");
const quizFeedback = document.querySelector("#quiz-feedback");
const quizNext = document.querySelector("#quiz-next");
const progress = quizCard.querySelector(".quiz-progress");

let questionIndex = 0;
let score = 0;

function showQuestion(moveFocus = false) {
  const question = questions[questionIndex];
  quizStep.textContent = `Вопрос ${questionIndex + 1} из ${questions.length}`;
  quizQuestion.textContent = question.prompt;
  quizFeedback.textContent = "";
  quizNext.hidden = true;

  progress.replaceChildren(...questions.map((_, index) => {
    const segment = document.createElement("span");
    segment.classList.toggle("filled", index <= questionIndex);
    return segment;
  }));

  const choices = question.options.map((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-option";
    const marker = document.createElement("span");
    marker.className = "option-letter";
    marker.textContent = "АБВ"[index];
    marker.setAttribute("aria-hidden", "true");
    button.append(marker, option);
    button.addEventListener("click", () => revealAnswer(question, index));
    return button;
  });
  quizOptions.replaceChildren(...choices);
  if (moveFocus) quizQuestion.focus();
}

function revealAnswer(question, selected) {
  const correct = selected === question.answer;
  if (correct) score += 1;

  Array.from(quizOptions.children).forEach((button, index) => {
    button.disabled = true;
    if (index === question.answer) button.classList.add("correct");
    if (index === selected && !correct) button.classList.add("incorrect");
  });
  quizFeedback.textContent = `${correct ? "Верно!" : "Правильный ответ — «" + question.options[question.answer] + "»."} ${question.detail}`;
  quizNext.textContent = questionIndex === questions.length - 1 ? "Посмотреть результат" : "Следующий вопрос";
  quizNext.hidden = false;
  quizNext.focus({ preventScroll: true });
}

quizNext.addEventListener("click", () => {
  questionIndex += 1;
  if (questionIndex < questions.length) {
    showQuestion(true);
  } else if (questionIndex === questions.length) {
    quizStep.textContent = "Викторина пройдена";
    quizQuestion.textContent = `${score} из ${questions.length} — верно!`;
    quizOptions.replaceChildren();
    quizFeedback.textContent = score === questions.length ? "Ты отлично запомнил историю Рождества!" : "Спасибо за игру! Попробуй ещё раз, если хочется вспомнить больше деталей.";
    quizNext.textContent = "Пройти ещё раз";
    quizQuestion.focus();
  } else {
    score = 0;
    questionIndex = 0;
    showQuestion(true);
  }
});
showQuestion();

const replyKey = "christmas-invitation-2026-reply";
const visitorKey = "christmas-invitation-2026-visitor";
const counter = document.querySelector("#visit-counter");
let reply;
let storedVisitor;
try {
  reply = JSON.parse(localStorage.getItem(replyKey));
  storedVisitor = localStorage.getItem(visitorKey);
} catch {
  // Private browsing can disable device storage.
}
const visitorId = reply?.id || storedVisitor || crypto.randomUUID();
try {
  localStorage.setItem(visitorKey, visitorId);
} catch {
  // This visit can still be counted.
}

async function post(path, body) {
  const result = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify(body),
  });
  if (!result.ok) throw new Error("Request was not saved");
  return result.json();
}

function showStats(stats) {
  if (!stats) return;
  counter.textContent = [stats.visitors, stats.yes, stats.no].join("/");
  counter.setAttribute("aria-label", `Посетителей: ${stats.visitors}, буду: ${stats.yes}, не буду: ${stats.no}`);
  counter.title = "Посетители / Буду / Не буду";
  counter.hidden = false;
}

let responseSaved = false;
post("/api/visit", { id: visitorId }).then(({ stats }) => {
  if (!responseSaved) showStats(stats);
}).catch(() => {});

const dialog = document.querySelector("#rsvp-dialog");
const form = document.querySelector("#rsvp-form");
const nameInput = document.querySelector("#rsvp-name");
const childrenInput = document.querySelector("#rsvp-children");
const extraField = document.querySelector("#extra-children-field");
const extraInput = document.querySelector("#rsvp-extra-children");
const dismiss = document.querySelector("#rsvp-dismiss");
const submit = document.querySelector("#rsvp-submit");
const errorMessage = document.querySelector("#rsvp-error");
const confirmation = document.querySelector("#rsvp-confirmation");
const yesButton = document.querySelector('[data-reply="yes"]');
const noButton = document.querySelector('[data-reply="no"]');
const declineMessage = "Нам жаль оставить Вас без Подарка! Будем надеяться, что Вы передумаете";

function updateExtraField() {
  const show = childrenInput.value === "other";
  extraField.hidden = !show;
  extraInput.required = show;
  extraInput.disabled = !show;
}

function announceReply(message) {
  confirmation.hidden = false;
  confirmation.textContent = message;
}

async function saveReply(fields) {
  const response = { id: visitorId, ...fields };
  const { stats } = await post("/api/rsvp", response);
  responseSaved = true;
  showStats(stats);
  reply = response;
  try {
    localStorage.setItem(replyKey, JSON.stringify(reply));
  } catch {
    // The server has already saved the response.
  }
}

yesButton.addEventListener("click", () => {
  nameInput.value = reply?.name ?? "";
  const children = reply?.attendance === "yes" ? reply.children : null;
  childrenInput.value = children == null ? "" : children > 10 ? "other" : String(children);
  extraInput.value = children > 10 ? String(children) : "";
  updateExtraField();
  errorMessage.hidden = true;
  dialog.showModal();
});

noButton.addEventListener("click", async () => {
  announceReply(declineMessage);
  yesButton.disabled = noButton.disabled = true;
  try {
    await saveReply({ attendance: "no" });
  } catch {
    announceReply(`${declineMessage} Ответ пока не сохранился. Попробуйте ещё раз.`);
  } finally {
    yesButton.disabled = noButton.disabled = false;
  }
});

childrenInput.addEventListener("change", updateExtraField);
dismiss.addEventListener("click", () => dialog.close());
dialog.addEventListener("cancel", (event) => {
  if (submit.disabled) event.preventDefault();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submit.disabled) return;
  errorMessage.hidden = true;
  const name = nameInput.value.trim().replace(/\s+/g, " ");
  if (name.length < 2) {
    errorMessage.textContent = "Пожалуйста, введите ваше имя.";
    errorMessage.hidden = false;
    nameInput.focus();
    return;
  }

  const quantity = childrenInput.value === "other" ? extraInput.value : childrenInput.value;
  submit.disabled = dismiss.disabled = true;
  submit.textContent = "Отправляем…";
  try {
    await saveReply({ name, attendance: "yes", children: quantity === "" ? null : Number(quantity) });
    dialog.close();
    announceReply("Ответ получен. Ждём вас на празднике!");
  } catch {
    errorMessage.textContent = "Не удалось отправить ответ. Попробуйте ещё раз.";
    errorMessage.hidden = false;
  } finally {
    submit.disabled = dismiss.disabled = false;
    submit.textContent = "Отправить ответ";
  }
});

const callbackDialog = document.querySelector("#callback-dialog");
const callbackForm = document.querySelector("#callback-form");
const callbackOpen = document.querySelector("#callback-open");
const callbackDismiss = document.querySelector("#callback-dismiss");
const callbackSubmit = document.querySelector("#callback-submit");
const callbackName = document.querySelector("#callback-name");
const callbackPhone = document.querySelector("#callback-phone");
const callbackError = document.querySelector("#callback-error");
const callbackConfirmation = document.querySelector("#callback-confirmation");
const callbackMax = document.querySelector("#callback-max");
let callbackId;
let callbackMessage;

callbackOpen.addEventListener("click", () => {
  callbackError.hidden = true;
  callbackDialog.showModal();
});
callbackDismiss.addEventListener("click", () => callbackDialog.close());
callbackDialog.addEventListener("cancel", (event) => {
  if (callbackSubmit.disabled) event.preventDefault();
});
callbackMax.addEventListener("click", () => {
  if (callbackMessage) navigator.clipboard?.writeText(callbackMessage).catch(() => {});
});

callbackForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (callbackSubmit.disabled) return;
  callbackError.hidden = true;
  const name = callbackName.value.trim().replace(/\s+/g, " ");
  const phone = callbackPhone.value.trim();
  if (name.length < 2 || !/^\+?[\d ().-]+$/.test(phone) || !/^\d{10,15}$/.test(phone.replace(/\D/g, ""))) {
    callbackError.textContent = name.length < 2 ? "Пожалуйста, введите ваше имя." : "Проверьте номер телефона.";
    callbackError.hidden = false;
    (name.length < 2 ? callbackName : callbackPhone).focus();
    return;
  }

  const fields = JSON.stringify({ name, phone });
  if (callbackId?.fields !== fields) callbackId = { fields, id: crypto.randomUUID() };
  callbackSubmit.disabled = callbackDismiss.disabled = true;
  callbackSubmit.textContent = "Отправляем…";
  try {
    const result = await post("/api/callback", { id: callbackId.id, name, phone });
    callbackMessage = `Здравствуйте! Хочу узнать больше о Христе. Меня зовут ${name}. Мой телефон: ${phone}.`;
    callbackConfirmation.hidden = false;
    callbackConfirmation.textContent = "Спасибо! Мы получили вашу заявку и перезвоним вам.";
    callbackMax.hidden = result.maxConfigured === true;
    if (!navigator.clipboard) callbackMax.textContent = "Написать нам в MAX";
    callbackDialog.close();
    callbackForm.reset();
    callbackId = undefined;
  } catch {
    callbackError.textContent = "Не удалось сохранить заявку. Попробуйте ещё раз или напишите нам в MAX.";
    callbackError.hidden = false;
  } finally {
    callbackSubmit.disabled = callbackDismiss.disabled = false;
    callbackSubmit.textContent = "Попросить перезвонить";
  }
});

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

const dialog = document.querySelector("#rsvp-dialog");
const form = document.querySelector("#rsvp-form");
const nameInput = document.querySelector("#rsvp-name");
const childrenField = document.querySelector("#children-field");
const childrenInput = document.querySelector("#rsvp-children");
const extraField = document.querySelector("#extra-children-field");
const extraInput = document.querySelector("#rsvp-extra-children");
const dismiss = document.querySelector("#rsvp-dismiss");
const submit = document.querySelector("#rsvp-submit");
const errorMessage = document.querySelector("#rsvp-error");
const confirmation = document.querySelector("#rsvp-confirmation");
const replyKey = "christmas-invitation-2026-reply";

let attendance;
let reply;

try {
  reply = JSON.parse(localStorage.getItem(replyKey));
} catch {
  // The form can still submit when device storage is unavailable.
}

function updateExtraField() {
  const show = attendance === "yes" && childrenInput.value === "other";
  extraField.hidden = !show;
  extraInput.required = show;
  extraInput.disabled = !show;
}

document.querySelectorAll("[data-reply]").forEach((button) => {
  button.addEventListener("click", () => {
    attendance = button.dataset.reply;
    const attends = attendance === "yes";
    document.querySelector("#rsvp-dialog-title").textContent = attends ? "До встречи на празднике!" : "Спасибо, что сообщили";
    nameInput.value = reply?.name ?? "";
    childrenInput.value = reply?.attendance === "yes" ? (reply.children > 10 ? "other" : String(reply.children)) : "";
    extraInput.value = reply?.children > 10 ? String(reply.children) : "";
    childrenField.hidden = !attends;
    childrenInput.required = attends;
    childrenInput.disabled = !attends;
    updateExtraField();
    errorMessage.hidden = true;
    dialog.showModal();
  });
});

childrenInput.addEventListener("change", updateExtraField);
dismiss.addEventListener("click", () => dialog.close());
dialog.addEventListener("cancel", (event) => {
  if (submit.disabled) event.preventDefault();
});

let responseId;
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

  responseId ||= reply?.id || crypto.randomUUID();
  const children = attendance === "no" ? 0 : Number(childrenInput.value === "other" ? extraInput.value : childrenInput.value);
  const response = { id: responseId, name, attendance, children };
  submit.disabled = true;
  dismiss.disabled = true;
  submit.textContent = "Отправляем…";

  try {
    const result = await fetch("/api/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(response),
    });
    if (!result.ok) throw new Error("Response was not saved");
    reply = response;
    try {
      localStorage.setItem(replyKey, JSON.stringify(reply));
    } catch {
      // The server has already saved the response.
    }
    dialog.close();
    confirmation.textContent = attendance === "yes" ? "Ответ получен. Ждём вас на празднике!" : "Ответ получен. Спасибо, что сообщили!";
    confirmation.hidden = false;
  } catch {
    errorMessage.textContent = "Не удалось отправить ответ. Попробуйте ещё раз.";
    errorMessage.hidden = false;
  } finally {
    submit.disabled = false;
    dismiss.disabled = false;
    submit.textContent = "Отправить ответ";
  }
});

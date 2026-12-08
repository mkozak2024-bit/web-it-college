document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("todoForm");
  const list = document.getElementById("todoList");
  const template = document.getElementById("task-template");
  const submitBtn = form.querySelector('button[type="submit"]');
  const countBadge = document.getElementById("taskCount");

  let isEditing = false;
  let currentCard = null;

  const starterTasks = [
    {
      id: 1,
      title: "Розібратися з делегуванням подій у DOM",
      description: "Обробити кліки по кнопках карток через один спільний слухач на контейнері",
      tag: "Навчання",
      deadline: "2026-10-16",
      isDone: false
    },
    {
      id: 2,
      title: "Оформити репозиторій для 6-ї лабораторної",
      description: "Створити гілку lab6, перевірити <template> і запушити зміни на GitHub",
      tag: "Практика",
      deadline: "2026-10-21",
      isDone: true
    }
  ];

  function updateCounter() {
    if (countBadge) {
      const total = list.querySelectorAll(".task-card").length;
      const done = list.querySelectorAll(".task-card--done").length;
      countBadge.textContent = `Всього: ${total} · Виконано: ${done}`;
    }
  }

  function resetFormState() {
    isEditing = false;
    currentCard = null;
    form.reset();
    submitBtn.innerHTML = `<svg class="btn__icon"><use href="img/sprite.svg#icon-save"></use></svg><span>Додати задачу</span>`;
    submitBtn.classList.remove("btn--edit-mode");
    submitBtn.classList.add("btn--primary");
  }

  function renderTask(task) {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector(".task-card");
    card.dataset.id = String(task.id);
    if (task.isDone) {
      card.classList.add("task-card--done");
      card.querySelector(".task-card__status").textContent = "Виконано";
    }
    card.querySelector(".task-card__title").textContent = task.title;
    card.querySelector(".task-card__tag").textContent = task.tag;
    card.querySelector(".task-card__desc").textContent = task.description;
    card.querySelector(".task-card__deadline").textContent = task.deadline || "Без терміну";
    list.prepend(card);
    updateCounter();
  }

  starterTasks.forEach(renderTask);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const payload = {
      title: String(fd.get("title") || "").trim(),
      description: String(fd.get("description") || "").trim(),
      tag: String(fd.get("tag") || "Навчання"),
      deadline: String(fd.get("deadline") || "")
    };
    if (!payload.title) return;

    if (isEditing && currentCard) {
      currentCard.querySelector(".task-card__title").textContent = payload.title;
      currentCard.querySelector(".task-card__desc").textContent = payload.description;
      currentCard.querySelector(".task-card__tag").textContent = payload.tag;
      currentCard.querySelector(".task-card__deadline").textContent = payload.deadline || "Без терміну";
      resetFormState();
    } else {
      renderTask({ id: Date.now(), ...payload, isDone: false });
      form.reset();
    }
  });

  form.addEventListener("reset", () => resetFormState());

  list.addEventListener("click", (event) => {
    const btn = event.target.closest(".btn");
    if (!btn) return;
    const card = btn.closest(".task-card");
    if (!card) return;

    if (btn.classList.contains("btn--delete")) {
      if (currentCard === card) resetFormState();
      card.remove();
      updateCounter();
    } else if (btn.classList.contains("btn--complete")) {
      const done = card.classList.toggle("task-card--done");
      card.querySelector(".task-card__status").textContent = done ? "Виконано" : "У роботі";
      updateCounter();
    } else if (btn.classList.contains("btn--edit")) {
      isEditing = true;
      currentCard = card;
      form.elements.title.value = card.querySelector(".task-card__title").textContent;
      form.elements.description.value = card.querySelector(".task-card__desc").textContent;
      form.elements.tag.value = card.querySelector(".task-card__tag").textContent;
      const dl = card.querySelector(".task-card__deadline").textContent;
      form.elements.deadline.value = dl === "Без терміну" ? "" : dl;

      submitBtn.innerHTML = `<svg class="btn__icon"><use href="img/sprite.svg#icon-edit"></use></svg><span>Зберегти зміни</span>`;
      submitBtn.classList.remove("btn--primary");
      submitBtn.classList.add("btn--edit-mode");
      form.elements.title.focus();
    }
  });
});

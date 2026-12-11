const items = [
  "Сделать проектную работу",
  "Полить цветы",
  "Пройти туториал по Реакту",
  "Сделать фронт для своего проекта",
  "Прогуляться по улице в солнечный день",
  "Помыть посуду",
];

const listElement = document.querySelector(".to-do__list");
const formElement = document.querySelector(".to-do__form");
const inputElement = document.querySelector(".to-do__input");
const template = document.querySelector("#to-do__item-template");
const storageStatus = document.querySelector(".to-do__storage-status");
const storageKey = "tasks";

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(storageKey);
    if (savedTasks === null) {
      return items;
    }

    const parsedTasks = JSON.parse(savedTasks);
    if (Array.isArray(parsedTasks)) {
      return parsedTasks.filter((task) => typeof task === "string");
    }
  } catch {
    // Если хранилище недоступно или данные повреждены, показываем примеры.
  }

  return items;
}

function getTasksFromDOM() {
  const tasks = [];
  listElement.querySelectorAll(".to-do__item-text").forEach((textElement) => {
    tasks.push(textElement.textContent);
  });
  return tasks;
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    storageStatus?.replaceChildren();
  } catch {
    storageStatus?.replaceChildren(
      "Хранилище недоступно. Изменения действуют до перезагрузки.",
    );
  }
}

function addTask(item) {
  listElement.prepend(createItem(item));
  saveTasks(getTasksFromDOM());
}

function createItem(item) {
  const clone = template.content.firstElementChild.cloneNode(true);
  const textElement = clone.querySelector(".to-do__item-text");
  const deleteButton = clone.querySelector(".to-do__item-button_type_delete");
  const duplicateButton = clone.querySelector(".to-do__item-button_type_duplicate");
  const editButton = clone.querySelector(".to-do__item-button_type_edit");
  let previousText = item;

  textElement.textContent = item;

  deleteButton.addEventListener("click", () => {
    clone.remove();
    saveTasks(getTasksFromDOM());
  });

  duplicateButton.addEventListener("click", () => {
    addTask(textElement.textContent);
  });

  function startEditing() {
    if (textElement.isContentEditable) {
      return;
    }

    previousText = textElement.textContent;
    textElement.setAttribute("contenteditable", "true");
    textElement.focus();
  }

  function finishEditing() {
    if (!textElement.isContentEditable) {
      return;
    }

    const newText = textElement.innerText.replace(/\s*\n\s*/g, " ").trim();
    textElement.setAttribute("contenteditable", "false");
    textElement.textContent = newText || previousText;

    if (textElement.textContent !== previousText) {
      saveTasks(getTasksFromDOM());
    }
  }

  editButton.addEventListener("click", startEditing);
  textElement.addEventListener("click", startEditing);
  textElement.addEventListener("blur", finishEditing);

  textElement.addEventListener("keydown", (event) => {
    if (event.isComposing || (event.key !== "Enter" && event.key !== "Escape")) {
      return;
    }

    event.preventDefault();

    if (event.key === "Escape") {
      textElement.textContent = previousText;
    }

    finishEditing();
    editButton.focus();
  });

  return clone;
}

loadTasks().forEach((item) => {
  listElement.append(createItem(item));
});

formElement.addEventListener("submit", (event) => {
  event.preventDefault();

  const task = inputElement.value.trim();
  if (task) {
    addTask(task);
  }

  formElement.reset();
  inputElement.focus();
});

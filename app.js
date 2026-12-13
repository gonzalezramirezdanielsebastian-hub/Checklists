// Referencias a elementos principales del DOM
const form = document.getElementById("form");
const input = document.getElementById("input");
const taskList = document.getElementById("tasks-list");
const template = document.getElementById("template").content;
const fragment = document.createDocumentFragment();
const aviso = document.getElementById("aviso");

// Paleta de 16 colores para que cada nueva tarea tenga un color distinto
const taskColors = [
  "#c2da2b",
  "#5095bb",
  "#cf338b",
  "#3e17eb",
  "#e98f29",
  "#45ee80",
  "#e0bf39",
  "#45ecff",
  "#bd26e2",
  "#2347d4",
  "#be2e3f",
  "#99f6e4",
  "#7d28d8",
  "#fef08a",
  "#bfdbfe",
  "#8dda00",
];

// Objeto donde se guardan todas las tareas por su id
let tasks = {};

// Carga las tareas guardadas en localStorage al iniciar la página
document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("tasks")) {
    tasks = JSON.parse(localStorage.getItem("tasks"));
  }
  printTasks();
});

// Detecta clics en los botones de cada tarea mediante delegación de eventos
taskList.addEventListener("click", (event) => {
  btnAction(event);
});

// Maneja el envío del formulario para agregar una tarea
form.addEventListener("submit", (event) => {
  event.preventDefault();
  setTasks();
});

// Valida el input y crea una nueva tarea con su propio color
const setTasks = () => {
  if (input.value.trim() === "") {
    console.log("Está vacío...");
    aviso.classList.remove("d-none");
    return;
  }

  // Oculta el aviso si el texto es válido
  aviso.classList.add("d-none");

  // Selecciona el siguiente color de los 16 disponibles según la cantidad actual de tareas
  const colorIndex = Object.keys(tasks).length % taskColors.length;

  const task = {
    id: Date.now(),
    text: input.value,
    state: false,
    color: taskColors[colorIndex],
  };

  tasks[task.id] = task;

  // Limpia el formulario, enfoca el input y vuelve a renderizar
  form.reset();
  input.focus();
  printTasks();
};

// Guarda en localStorage y dibuja la lista de tareas en pantalla
const printTasks = () => {
  localStorage.setItem("tasks", JSON.stringify(tasks));

  // Muestra mensaje si no hay tareas registradas
  if (Object.values(tasks).length === 0) {
    taskList.innerHTML = `
      <div class="alert"><span>No hay tareas pendientes</span></div>
    `;
    return;
  }

  taskList.innerHTML = "";

  // Clona el template por cada tarea y asigna color, datos y estado
  Object.values(tasks).forEach((task, index) => {
    const clone = template.cloneNode(true);
    const taskMain = clone.querySelector(".task_main");
    const assignedColor = task.color || taskColors[index % taskColors.length];

    taskMain.style.setProperty("--task-bg", assignedColor);
    clone.querySelector("p").textContent = task.text;
    clone.querySelector(".task_undo-icon").dataset.id = task.id;
    clone.querySelector(".task_check-icon").dataset.id = task.id;
    clone.querySelector(".task_trash-icon").dataset.id = task.id;

    if (task.state) {
      taskMain.classList.replace("yellow", "green");
      clone.querySelector(".task_check-icon").classList.replace("d-block", "d-none");
      clone.querySelector(".task_undo-icon").classList.replace("d-none", "d-block");
      clone.querySelector("p").classList.add("line-through");
    }

    fragment.appendChild(clone);
  });

  taskList.appendChild(fragment);
};

// Ejecuta completar, deshacer o eliminar según el botón presionado
const btnAction = (e) => {
  const button = e.target.closest("button");
  if (!button) return;

  const id = button.dataset.id;

  if (button.classList.contains("task_check-icon")) {
    tasks[id].state = true;
  }

  if (button.classList.contains("task_undo-icon")) {
    tasks[id].state = false;
  }

  if (button.classList.contains("task_trash-icon")) {
    delete tasks[id];
  }

  printTasks();
  e.stopPropagation();
};
'use strict';

const STORAGE_KEY = 'taskflow-tasks';
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let currentFilter = 'all';

const taskList = document.getElementById('taskList');
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');

document.getElementById('today').textContent = new Intl.DateTimeFormat(undefined, {
  weekday: 'short', month: 'short', day: 'numeric'
}).format(new Date());

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
  taskList.replaceChildren();
  const visibleTasks = tasks.filter(task =>
    currentFilter === 'all' || (currentFilter === 'done' ? task.done : !task.done)
  );

  visibleTasks.forEach(task => {
    const item = document.createElement('li');
    item.className = `task${task.done ? ' done' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', `Mark ${task.title} complete`);
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      saveTasks();
      render();
    });

    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;

    const remove = document.createElement('button');
    remove.className = 'delete';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete ${task.title}`);
    remove.addEventListener('click', () => {
      tasks = tasks.filter(entry => entry.id !== task.id);
      saveTasks();
      render();
    });

    item.append(checkbox, title, remove);
    taskList.append(item);
  });

  document.getElementById('emptyState').hidden = visibleTasks.length > 0;
  document.getElementById('totalCount').textContent = tasks.length;
  document.getElementById('activeCount').textContent = tasks.filter(task => !task.done).length;
  document.getElementById('doneCount').textContent = tasks.filter(task => task.done).length;
}

taskForm.addEventListener('submit', event => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;
  tasks.unshift({ id: `${Date.now()}-${Math.random()}`, title, done: false });
  saveTasks();
  taskInput.value = '';
  render();
});

document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll('.filter').forEach(item => item.classList.toggle('active', item === button));
    render();
  });
});

render();

// script.js for To-Do app

// 1) Select DOM elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');

let tasks = []; // in-memory list of tasks

// 2) Persistence helpers (localStorage)
function loadTasks() {
  const raw = localStorage.getItem('tasks');
  if (!raw) return tasks = [];
  try {
    tasks = JSON.parse(raw) || [];
  } catch (e) {
    console.error('Could not parse tasks from localStorage:', e);
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 3) Render tasks to DOM
function renderTasks() {
  taskList.innerHTML = ''; // clear
  tasks.forEach(task => {
    const li = document.createElement('li');
    li.dataset.id = task.id;           // used to find the task later
    li.className = 'task-item';

    const span = document.createElement('span');
    span.textContent = task.text;      // use textContent to avoid XSS
    if (task.completed) span.classList.add('completed');

    // Buttons (we store action in data-action)
    const completeBtn = document.createElement('button');
    completeBtn.textContent = task.completed ? 'Undo' : 'Complete';
    completeBtn.dataset.action = 'toggle';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.dataset.action = 'edit';

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.dataset.action = 'delete';

    // Append children (you can style via CSS by targeting .task-item > button)
    li.appendChild(span);
    li.appendChild(completeBtn);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);

    taskList.appendChild(li);
  });
}

// 4) Add task
function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    // Optionally show user feedback instead of silent return
    return;
  }
  const newTask = {
    id: Date.now().toString(),
    text,
    completed: false
  };
  tasks.push(newTask);
  saveTasks();
  renderTasks();
  taskInput.value = '';
  taskInput.focus();
}

// 5) Toggle complete
function toggleComplete(id) {
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  t.completed = !t.completed;
  saveTasks();
  renderTasks();
}

// 6) Delete task
function deleteTask(id) {
  tasks = tasks.filter(x => x.id !== id);
  saveTasks();
  renderTasks();
}

// 7) Start inline edit (replace span with input)
function startEdit(id, li) {
  const task = tasks.find(x => x.id === id);
  if (!task) return;

  const span = li.querySelector('span');
  // create input
  const input = document.createElement('input');
  input.type = 'text';
  input.value = task.text;
  input.className = 'edit-input';

  // replace span with input
  li.replaceChild(input, span);
  input.focus();
  input.select();

  // finish edit helper
  function finishEdit(save = true) {
    if (save) {
      const newVal = input.value.trim();
      if (newVal) {
        task.text = newVal;
        saveTasks();
      }
      // if newVal is empty, we simply don't update (or optionally delete)
    }
    renderTasks();
  }

  // blur = finish edit
  input.addEventListener('blur', () => finishEdit(true), { once: true });

  // Enter = save, Escape = cancel
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      input.blur(); // will trigger finishEdit via blur listener
    } else if (e.key === 'Escape') {
      finishEdit(false); // cancel changes
    }
  });
}

// 8) Event listeners
addBtn.addEventListener('click', addTask);

// allow pressing Enter in the input to add
taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

// event delegation on the list (handles toggle / edit / delete)
taskList.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const action = btn.dataset.action;
  const li = btn.closest('li');
  if (!li) return;
  const id = li.dataset.id;
  if (!id) return;

  if (action === 'toggle') {
    toggleComplete(id);
  } else if (action === 'delete') {
    deleteTask(id);
  } else if (action === 'edit') {
    startEdit(id, li);
  }
});

// 9) Init on page load
loadTasks();
renderTasks();
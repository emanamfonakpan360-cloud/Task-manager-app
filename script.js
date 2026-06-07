// ---- State ----
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentList = 'all';
let confirmDeleteId = null;

// ---- Theme ----
const theme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', theme);

// ---- DOM ----
const sidebar = document.getElementById('sidebar');
const backdrop = document.getElementById('backdrop');
const hamburger = document.getElementById('hamburger');
const closeBtn = document.getElementById('closeSidebar');
const listTitle = document.getElementById('listTitle');
const taskInput = document.getElementById('taskInput');
const prioritySelect = document.getElementById('prioritySelect');
const dueDateInput = document.getElementById('dueDateInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const navItems = document.querySelectorAll('.sidebar-nav li[data-list]');
const themeToggle = document.getElementById('themeToggle');

// Set default due date to today
dueDateInput.value = new Date().toISOString().split('T')[0];

// ---- Theme ----
themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  themeToggle.innerHTML = next === 'dark' ? '\u2600 Light Mode' : '\u2602\uFE0F Dark Mode';
});
themeToggle.innerHTML = theme === 'dark' ? '\u2600 Light Mode' : '\u2602\uFE0F Dark Mode';

// ---- Sidebar ----
function openSidebar() {
  sidebar.classList.add('open');
  backdrop.classList.add('show');
}

function closeSidebarFn() {
  sidebar.classList.remove('open');
  backdrop.classList.remove('show');
}

hamburger.addEventListener('click', openSidebar);
closeBtn.addEventListener('click', closeSidebarFn);
backdrop.addEventListener('click', closeSidebarFn);

// ---- Navigation ----
navItems.forEach(item => {
  item.addEventListener('click', () => {
    navItems.forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    currentList = item.dataset.list;
    listTitle.textContent = getListName(currentList);
    render();
    if (window.innerWidth <= 768) closeSidebarFn();
  });
});

function getListName(list) {
  const map = { all: 'All Tasks', logbook: 'Task Logbook', work: 'Work', home: 'Home', shopping: 'Shopping', routine: 'Routine', trash: 'Trash' };
  return map[list] || 'Tasks';
}

function getDotColor(list) {
  const colors = { work: '#ff6b6b', home: '#4ecdc4', shopping: '#ffd93d', routine: '#6c5ce7' };
  return colors[list] || '#999';
}

function getListLabel(list) {
  const map = { work: 'Work', home: 'Home', shopping: 'Shopping', routine: 'Routine' };
  return map[list] || '';
}

function getListBg(list) {
  const colors = { work: '#ff6b6b', home: '#4ecdc4', shopping: '#ffd93d', routine: '#6c5ce7' };
  return colors[list] || '#999';
}

function getPriorityColor(p) {
  const colors = { high: '#ff5252', medium: '#ffb74d', low: '#4ecdc4' };
  return colors[p] || '#999';
}

function formatDue(dateStr) {
  if (!dateStr) return '';
  const today = new Date().toISOString().split('T')[0];
  if (dateStr === today) return 'Today';
  const d = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  now.setHours(0,0,0,0);
  const diff = Math.round((d - now) / 86400000);
  if (diff === 1) return 'Tomorrow';
  if (diff > 0 && diff < 7) return d.toLocaleDateString('en-US', { weekday: 'long' });
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  const today = new Date().toISOString().split('T')[0];
  return dateStr < today;
}

function isToday(dateStr) {
  if (!dateStr) return false;
  return dateStr === new Date().toISOString().split('T')[0];
}

// ---- Render ----
function render() {
  let filtered = tasks;

  if (currentList === 'trash') {
    filtered = tasks.filter(t => t.trashed);
  } else if (currentList === 'logbook') {
    filtered = tasks.filter(t => t.done && !t.trashed);
  } else if (currentList === 'all') {
    filtered = tasks.filter(t => !t.trashed);
  } else {
    filtered = tasks.filter(t => t.list === currentList && !t.trashed);
  }

  const activeTasks = tasks.filter(t => !t.trashed);
  taskCount.textContent = filtered.length + ' task' + (filtered.length !== 1 ? 's' : '');

  document.getElementById('badge-all').textContent = activeTasks.length;
  document.getElementById('badge-logbook').textContent = tasks.filter(t => t.done && !t.trashed).length;
  document.getElementById('badge-work').textContent = tasks.filter(t => t.list === 'work' && !t.trashed).length;
  document.getElementById('badge-home').textContent = tasks.filter(t => t.list === 'home' && !t.trashed).length;
  document.getElementById('badge-shopping').textContent = tasks.filter(t => t.list === 'shopping' && !t.trashed).length;
  document.getElementById('badge-routine').textContent = tasks.filter(t => t.list === 'routine' && !t.trashed).length;
  document.getElementById('badge-trash').textContent = tasks.filter(t => t.trashed).length;

  taskList.innerHTML = '';

  if (filtered.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-state';
    li.textContent = currentList === 'trash' ? 'Trash is empty.' : 'No tasks yet. Add one above!';
    taskList.appendChild(li);
    return;
  }

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.done ? ' done' : '');
    li.dataset.id = task.id;

    const check = document.createElement('span');
    check.className = 'check' + (task.done ? ' done' : '');
    check.addEventListener('click', (e) => {
      e.stopPropagation();
      task.done = !task.done;
      save();
      render();
    });

    const body = document.createElement('div');
    body.className = 'task-body';

    const text = document.createElement('span');
      text.className = 'text';
      text.textContent = task.text;

      const meta = document.createElement('div');
      meta.className = 'task-meta';

      if (task.priority) {
        const pTag = document.createElement('span');
        pTag.className = 'priority-tag ' + task.priority;
        pTag.textContent = task.priority;
        meta.appendChild(pTag);
      }

      if (task.dueDate) {
        const dBadge = document.createElement('span');
        dBadge.className = 'due-badge' + (isOverdue(task.dueDate) && !task.done ? ' overdue' : '') + (isToday(task.dueDate) && !task.done ? ' today' : '');
        dBadge.textContent = isOverdue(task.dueDate) && !task.done ? '\u26A0 ' + formatDue(task.dueDate) : '\uD83D\uDCC5 ' + formatDue(task.dueDate);
        meta.appendChild(dBadge);
      }

      if (!task.trashed) {
        const label = getListLabel(task.list);
        if (label) {
          const tag = document.createElement('span');
          tag.className = 'list-tag';
          tag.textContent = label;
          tag.style.background = getListBg(task.list);
          meta.appendChild(tag);
        }
      }

      body.append(text, meta);

      const actions = document.createElement('div');
      actions.className = 'task-actions';

      if (currentList === 'trash') {
        const restore = document.createElement('button');
        restore.className = 'act-btn restore-btn';
        restore.textContent = '\u21A9';
        restore.title = 'Restore';
        restore.addEventListener('click', (e) => {
          e.stopPropagation();
          task.trashed = false;
          save();
          render();
        });
        const del = document.createElement('button');
          del.className = 'act-btn del-btn';
          del.textContent = '\u2715';
          del.title = 'Delete permanently';
          del.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!confirm('Delete this task permanently?')) return;
            tasks = tasks.filter(t => t.id !== task.id);
            save();
            render();
          });
        actions.append(restore, del);
      } else {
        const del = document.createElement('button');
        del.className = 'act-btn del-btn';
        del.textContent = '\uD83D\uDDD1\uFE0F';
        del.title = 'Move to trash';
        del.addEventListener('click', (e) => {
          e.stopPropagation();
          confirmDeleteId = task.id;
          render();
        });
        actions.append(del);

        if (confirmDeleteId === task.id) {
          const popup = document.createElement('div');
          popup.className = 'confirm-popup';
          const msg = document.createElement('span');
          msg.textContent = 'Delete this task?';
          const btnRow = document.createElement('div');
          btnRow.className = 'confirm-popup-actions';
          const yesBtn = document.createElement('button');
          yesBtn.className = 'confirm-yes';
          yesBtn.textContent = 'Delete';
          yesBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            confirmDeleteId = null;
            task.trashed = true;
            save();
            render();
          });
          const noBtn = document.createElement('button');
          noBtn.className = 'confirm-no';
          noBtn.textContent = 'Cancel';
          noBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            confirmDeleteId = null;
            render();
          });
          btnRow.append(yesBtn, noBtn);
          popup.append(msg, btnRow);
          li.appendChild(popup);
        }
      }

      li.append(check, body, actions);

    taskList.appendChild(li);
  });
}

// ---- Add ----
function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  let list = currentList;
  if (list === 'all' || list === 'logbook' || list === 'trash') list = 'home';

  tasks.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    text,
    done: false,
    trashed: false,
    list,
    priority: prioritySelect.value,
    dueDate: dueDateInput.value
  });

  taskInput.value = '';
  taskInput.focus();
  save();
  render();
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

// Dismiss inline confirm on outside click
document.addEventListener('click', (e) => {
  if (confirmDeleteId && !e.target.closest('.task-item')) {
    confirmDeleteId = null;
    render();
  }
});

// ---- Persist ----
function save() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ---- Init ----
render();

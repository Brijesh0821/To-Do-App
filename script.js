// Simple Todo App — Vanilla JS + localStorage
const $ = s => document.querySelector(s)
const $$ = s => document.querySelectorAll(s)

const listEl = $('#list')
const input = $('#taskInput')
const addBtn = $('#addBtn')
const emptyEl = $('#empty')
const countEl = $('#count')
const clearBtn = $('#clearCompleted')
const filters = { all: $('#filterAll'), active: $('#filterActive'), completed: $('#filterCompleted') }

let todos = JSON.parse(localStorage.getItem('todos-v1') || '[]')
let filter = 'all'

function save() { localStorage.setItem('todos-v1', JSON.stringify(todos)) }

function uid() { return Math.random().toString(36).slice(2, 9) }

function render() {
  listEl.innerHTML = ''
  const visible = todos.filter(t => filter === 'all' ? true : (filter === 'active' ? !t.done : t.done))
  if (visible.length === 0) { emptyEl.style.display = 'block' } else { emptyEl.style.display = 'none' }

  visible.forEach(todo => {
    const item = document.createElement('div')
    item.className = 'todo fade-in'

    const left = document.createElement('div'); left.className = 'left'
    const check = document.createElement('button'); check.className = 'check'; check.setAttribute('aria-label', 'Toggle complete')
    if (todo.done) { check.classList.add('done'); check.innerHTML = '✓' }
    else { check.innerHTML = '' }

    check.addEventListener('click', () => {
      todo.done = !todo.done; save(); render();
    })

    const content = document.createElement('div'); content.className = 'content'
    const title = document.createElement('div'); title.className = 'task'; title.textContent = todo.text
    const meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = new Date(todo.createdAt).toLocaleString()

    content.appendChild(title); content.appendChild(meta)
    left.appendChild(check); left.appendChild(content)

    const actions = document.createElement('div'); actions.className = 'actions'
    const editBtn = document.createElement('button'); editBtn.className = 'icon-btn'; editBtn.title = 'Edit'
    editBtn.innerHTML = '✎';
    editBtn.addEventListener('click', () => startEdit(todo.id))

    const delBtn = document.createElement('button'); delBtn.className = 'icon-btn'; delBtn.title = 'Delete'
    delBtn.innerHTML = '🗑';
    delBtn.addEventListener('click', () => {
      todos = todos.filter(t => t.id !== todo.id); save(); render();
    })

    actions.appendChild(editBtn); actions.appendChild(delBtn)

    item.appendChild(left); item.appendChild(actions)
    listEl.appendChild(item)
  })

  countEl.textContent = `${todos.length} tasks`
}

function addTask(text) {
  if (!text || !text.trim()) return
  const t = { id: uid(), text: text.trim(), done: false, createdAt: Date.now() }
  todos.unshift(t)
  save(); render();
}

addBtn.addEventListener('click', () => { addTask(input.value); input.value = ''; input.focus() })
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { addTask(input.value); input.value = ''; } })

function startEdit(id) {
  const item = todos.find(t => t.id === id)
  if (!item) return
  const newText = prompt('Edit task:', item.text)
  if (newText === null) return
  item.text = newText.trim() || item.text
  save(); render()
}

clearBtn.addEventListener('click', () => {
  todos = todos.filter(t => !t.done); save(); render()
})

// filter handlers
filters.all.addEventListener('click', () => setFilter('all'))
filters.active.addEventListener('click', () => setFilter('active'))
filters.completed.addEventListener('click', () => setFilter('completed'))

function setFilter(f) { filter = f; Object.values(filters).forEach(el => el.classList.remove('active')); filters[f].classList.add('active'); render() }

// initial
render()

// small accessibility: focus input on load
window.addEventListener('load', () => input.focus())

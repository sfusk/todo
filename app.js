// DOM要素の取得
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const todoCount = document.getElementById('todoCount');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');

// アプリケーションの状態
let todos = [];
let currentFilter = 'all';
let editingId = null;

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    renderTodos();
    updateStats();
});

// ローカルストレージからTODOを読み込む
function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
    }
}

// ローカルストレージにTODOを保存
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// TODOを追加
function addTodo() {
    const text = todoInput.value.trim();

    if (text === '') {
        alert('タスクを入力してください');
        return;
    }

    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    todos.unshift(newTodo);
    saveTodos();
    renderTodos();
    updateStats();

    todoInput.value = '';
    todoInput.focus();
}

// TODOの完了状態を切り替え
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
        updateStats();
    }
}

// TODOを削除
function deleteTodo(id) {
    if (confirm('このタスクを削除しますか？')) {
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        renderTodos();
        updateStats();
    }
}

// TODO編集モードに入る
function startEdit(id) {
    editingId = id;
    renderTodos();

    const editInput = document.querySelector(`input[data-id="${id}"]`);
    if (editInput) {
        editInput.focus();
        editInput.select();
    }
}

// TODO編集をキャンセル
function cancelEdit() {
    editingId = null;
    renderTodos();
}

// TODO編集を保存
function saveEdit(id) {
    const editInput = document.querySelector(`input[data-id="${id}"]`);
    const newText = editInput.value.trim();

    if (newText === '') {
        alert('タスクを入力してください');
        return;
    }

    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.text = newText;
        saveTodos();
        editingId = null;
        renderTodos();
    }
}

// 完了済みTODOを削除
function clearCompleted() {
    const completedCount = todos.filter(t => t.completed).length;

    if (completedCount === 0) {
        alert('完了済みのタスクがありません');
        return;
    }

    if (confirm(`${completedCount}個の完了済みタスクを削除しますか？`)) {
        todos = todos.filter(t => !t.completed);
        saveTodos();
        renderTodos();
        updateStats();
    }
}

// フィルター適用
function setFilter(filter) {
    currentFilter = filter;

    filterBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });

    renderTodos();
}

// フィルター済みTODOを取得
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(t => !t.completed);
        case 'completed':
            return todos.filter(t => t.completed);
        default:
            return todos;
    }
}

// TODOをレンダリング
function renderTodos() {
    const filteredTodos = getFilteredTodos();

    if (filteredTodos.length === 0) {
        todoList.innerHTML = '<div class="empty-state">タスクがありません</div>';
        return;
    }

    todoList.innerHTML = filteredTodos.map(todo => {
        const isEditing = editingId === todo.id;

        return `
            <li class="todo-item ${todo.completed ? 'completed' : ''}">
                <input
                    type="checkbox"
                    class="todo-checkbox"
                    ${todo.completed ? 'checked' : ''}
                    onchange="toggleTodo(${todo.id})"
                    ${isEditing ? 'disabled' : ''}
                >
                <span class="todo-text ${isEditing ? 'editing' : ''}">${escapeHtml(todo.text)}</span>
                <input
                    type="text"
                    class="todo-edit-input ${isEditing ? 'active' : ''}"
                    value="${escapeHtml(todo.text)}"
                    data-id="${todo.id}"
                    onkeypress="if(event.key === 'Enter') saveEdit(${todo.id})"
                    onkeydown="if(event.key === 'Escape') cancelEdit()"
                >
                <div class="todo-actions">
                    ${!isEditing ? `
                        <button class="edit-btn" onclick="startEdit(${todo.id})">編集</button>
                        <button class="delete-btn" onclick="deleteTodo(${todo.id})">削除</button>
                    ` : `
                        <button class="save-btn" onclick="saveEdit(${todo.id})">保存</button>
                        <button class="cancel-btn" onclick="cancelEdit()">キャンセル</button>
                    `}
                </div>
            </li>
        `;
    }).join('');
}

// 統計情報を更新
function updateStats() {
    const activeCount = todos.filter(t => !t.completed).length;
    todoCount.textContent = `${activeCount} 個のタスク`;
}

// HTMLエスケープ
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// イベントリスナー
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

clearCompletedBtn.addEventListener('click', clearCompleted);

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

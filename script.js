async function loadTasks() {
    const response = await fetch('/api/tasks');

    if (!response.ok) {
        document.getElementById('taskList').innerHTML =
            '<li>Unable to load tasks. Please log in again.</li>';
        return;
    }

    const tasks = await response.json();

    const total = tasks.length;
    const completed = tasks.filter(task => task.completed === 1).length;
    const pending = total - completed;

    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = pending;

    const search = document.getElementById('searchInput').value.toLowerCase();
    const filter = document.getElementById('filterSelect').value;

    const taskList = document.getElementById('taskList');
    taskList.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.task.toLowerCase().includes(search);
        const matchesFilter =
            filter === 'all' ||
            (filter === 'pending' && task.completed === 0) ||
            (filter === 'completed' && task.completed === 1);

        return matchesSearch && matchesFilter;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<li>No tasks found.</li>';
        return;
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');

        const name = document.createElement('span');
        name.textContent = task.task;
        name.className = 'task-name';

        if (task.completed === 1) {
            name.classList.add('completed');
        }

        const actions = document.createElement('div');
        actions.className = 'actions';

        const editBtn = document.createElement('button');
        editBtn.textContent = 'Edit';
        editBtn.className = 'edit-btn';
        editBtn.onclick = () => editTask(task.id, task.task);

        actions.appendChild(editBtn);

        if (task.completed === 0) {
            const completeBtn = document.createElement('button');
            completeBtn.textContent = 'Complete';
            completeBtn.className = 'complete-btn';
            completeBtn.onclick = () => completeTask(task.id);
            actions.appendChild(completeBtn);
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.className = 'delete-btn';
        deleteBtn.onclick = () => deleteTask(task.id);

        actions.appendChild(deleteBtn);

        li.appendChild(name);
        li.appendChild(actions);
        taskList.appendChild(li);
    });
}

async function addTask() {
    const input = document.getElementById('taskInput');
    const task = input.value.trim();

    if (!task) {
        alert('Please enter a task!');
        return;
    }

    const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: task })
    });

    if (response.ok) {
        input.value = '';
        loadTasks();
    } else {
        alert('Unable to add task.');
    }
}

async function editTask(id, oldTask) {
    const newTask = prompt('Edit your task:', oldTask);

    if (newTask === null || newTask.trim() === '') {
        return;
    }

    const response = await fetch('/api/tasks/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: newTask.trim() })
    });

    if (response.ok) {
        loadTasks();
    } else {
        alert('Unable to edit task.');
    }
}

async function completeTask(id) {
    const response = await fetch('/api/tasks/' + id + '/complete', {
        method: 'PUT'
    });

    if (response.ok) {
        loadTasks();
    }
}

async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }

    const response = await fetch('/api/tasks/' + id, {
        method: 'DELETE'
    });

    if (response.ok) {
        loadTasks();
    }
}

loadTasks();
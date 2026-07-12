const API_URL = 'http://localhost:8080/tasks';

// State trackers for workflow logic
let activeDeleteId = null;
let isClearAllAction = false;
let isEditMode = false;

document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();
    setupEventListeners();
});

function setupEventListeners() {
    // Open Add Form Modal
    document.getElementById('openFormBtn').addEventListener('click', () => {
        isEditMode = false;
        document.getElementById('formId').disabled = false;
        clearFormInputs();
        toggleModal('formModal', true);
    });

    // Close Add Form Modal
    document.getElementById('closeFormBtn').addEventListener('click', () => {
        toggleModal('formModal', false);
    });

    // Save Action (Confirm Form Submit)
    document.getElementById('saveTaskBtn').addEventListener('click', handleSaveTask);

    // Negative response on confirmation dialog boxes
    document.getElementById('noConfirmBtn').addEventListener('click', () => {
        toggleModal('confirmModal', false);
    });

    // Positive response on confirmation dialog boxes
    document.getElementById('yesConfirmBtn').addEventListener('click', executeConfirmedAction);

    // Clear All Action Trigger
    document.getElementById('clearAllBtn').addEventListener('click', () => {
        isClearAllAction = true;
        activeDeleteId = null;
        document.getElementById('confirmMessage').innerText = "Warning: Are you absolutely sure you want to delete ALL tasks?";
        toggleModal('confirmModal', true);
    });
}

function toggleModal(id, show) {
    const modal = document.getElementById(id);
    if (show) modal.classList.remove('hidden');
    else modal.classList.add('hidden');
}

function clearFormInputs() {
    document.getElementById('formId').value = '';
    document.getElementById('formStudentName').value = '';
    document.getElementById('formTaskId').value = '';
    document.getElementById('formTaskName').value = '';
}

// Fetch Master Dataset from Spring Boot REST Service
async function fetchTasks() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("HTTP error fetching data stream.");
        const tasks = await response.json();
        renderTaskBoard(tasks);
        calculateMetrics(tasks);
    } catch (err) {
        console.error("Failed fetching context data stream:", err);
    }
}

// Render UI Elements based explicitly on your Wireframe drawing
function renderTaskBoard(tasks) {
    const container = document.getElementById('tasksList');
    container.innerHTML = '';

    if (tasks.length === 0) {
        container.innerHTML = '<p style="text-align:center; font-weight:bold; color:#6b7280; margin-top:20px;">No tasks found.</p>';
        return;
    }

    tasks.forEach(task => {
        const row = document.createElement('div');
        row.className = 'task-row'; // Custom structural row class

        row.innerHTML = `
            <div class="task-num-box">${task.taskId}</div>
            <div class="task-desc">
                ${task.taskName}
                <span>Assigned: ${task.studentName} (DB ID: ${task.id})</span>
            </div>
            <div class="task-checkbox-box">
                <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleCompleteStatus(${task.id}, '${task.studentName}', ${task.taskId}, '${task.taskName}', ${task.completed})">
            </div>
            <div class="task-actions-box">
                <button class="btn-row-edit" onclick="populateEditFields(${task.id}, '${task.studentName}', ${task.taskId}, '${task.taskName}', ${task.completed})">Edit</button>
                <button class="btn-row-delete" onclick="triggerDeleteConfirmation(${task.id})">Delete</button>
            </div>
        `;
        container.appendChild(row);
    });
}

// Calculate Metric updates immediately dynamically on the bottom panel layout
function calculateMetrics(tasks) {
    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    const remaining = total - done;

    document.getElementById('totalTasks').innerText = total;
    document.getElementById('remainingTasks').innerText = remaining;
    document.getElementById('tasksDone').innerText = done;
}

// Create and Update Transaction Operations Handler
async function handleSaveTask() {
    const idInput = document.getElementById('formId').value;
    const studentNameInput = document.getElementById('formStudentName').value;
    const taskIdInput = document.getElementById('formTaskId').value;
    const taskNameInput = document.getElementById('formTaskName').value;

    if (!idInput || !studentNameInput || !taskIdInput || !taskNameInput) {
        alert("Please completely fill all dataset entries.");
        return;
    }

    const taskData = {
        id: parseInt(idInput),
        studentName: studentNameInput,
        taskId: parseInt(taskIdInput),
        taskName: taskNameInput,
        completed: false
    };

    const method = isEditMode ? 'PUT' : 'POST';

    try {
        const response = await fetch(API_URL, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData)
        });

        if (response.ok) {
            toggleModal('formModal', false);
            clearFormInputs();
            fetchTasks();
        }
    } catch (err) {
        console.error("Transaction save error processing block stream:", err);
    }
}

// Load Data into Form Elements for Editing
function populateEditFields(id, name, taskId, desc, completed) {
    isEditMode = true;
    document.getElementById('formId').value = id;
    document.getElementById('formId').disabled = true; // Primary database keys should not be edited
    document.getElementById('formStudentName').value = name;
    document.getElementById('formTaskId').value = taskId;
    document.getElementById('formTaskName').value = desc;
    toggleModal('formModal', true);
}

// Core Database Checkbox Toggle Operation (PUT Request)
async function toggleCompleteStatus(id, name, taskId, desc, currentStatus) {
    const payload = {
        id: id,
        studentName: name,
        taskId: taskId,
        taskName: desc,
        completed: !currentStatus // Inverts state mapping cleanly
    };

    try {
        const response = await fetch(API_URL, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (response.ok) {
            fetchTasks(); // Reloads layout datasets live and updates bottom panel counter values
        }
    } catch (err) {
        console.error("Failed toggling checkbox complete database updates:", err);
    }
}

// Delete Route Confirmation Hook Trigger
function triggerDeleteConfirmation(id) {
    isClearAllAction = false;
    activeDeleteId = id;
    document.getElementById('confirmMessage').innerText = "Are you sure you want to delete this specific task?";
    toggleModal('confirmModal', true);
}

// Master Confirmation Action Broker firing on Modal execution paths
async function executeConfirmedAction() {
    toggleModal('confirmModal', false);

    if (isClearAllAction) {
        try {
            // Frontend Clear All safety approach matching single path REST configurations
            // Hits GET -> Loops and executes target drops across existing records sequentially
            const response = await fetch(API_URL);
            const tasks = await response.json();

            for (let task of tasks) {
                await fetch(`${API_URL}/${task.id}`, { method: 'DELETE' });
            }
            fetchTasks();
        } catch (err) {
            console.error("Bulk delete execution error loop stream:", err);
        }
    } else if (activeDeleteId !== null) {
        try {
            const response = await fetch(`${API_URL}/${activeDeleteId}`, { method: 'DELETE' });
            if (response.ok) {
                fetchTasks(); // Live update calculations recalculate automatically
            }
        } catch (err) {
            console.error("Individual target element deletion drop error mapping:", err);
        }
    }
}

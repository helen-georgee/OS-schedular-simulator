/**
 * app.js
 * Handles UI interactions, process management, and rendering.
 */

document.addEventListener('DOMContentLoaded', () => {
    const algoSelect = document.getElementById('algo-select');
    const rrQuantumGroup = document.getElementById('rr-quantum-group');
    const processList = document.getElementById('process-list');
    const addProcessBtn = document.getElementById('add-process-btn');
    const runBtn = document.getElementById('run-btn');
    const resetBtn = document.getElementById('reset-btn');
    const ganttChart = document.getElementById('gantt-chart');
    const resultTableBody = document.querySelector('#result-table tbody');
    const avgWtEl = document.getElementById('avg-wt');
    const avgTatEl = document.getElementById('avg-tat');
    const cpuUtilEl = document.getElementById('cpu-util');

    let processes = [
        { id: 'P1', arrivalTime: 0, burstTime: 4, priority: 2 },
        { id: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
        { id: 'P3', arrivalTime: 2, burstTime: 1, priority: 3 }
    ];

    // Initialize UI
    renderProcessList();

    // Toggle Quantum visibility
    algoSelect.addEventListener('change', () => {
        if (algoSelect.value === 'rr') {
            rrQuantumGroup.classList.remove('hidden');
        } else {
            rrQuantumGroup.classList.add('hidden');
        }
    });

    // Add Process
    addProcessBtn.addEventListener('click', () => {
        const id = `P${processes.length + 1}`;
        processes.push({ id, arrivalTime: 0, burstTime: 5, priority: 1 });
        renderProcessList();
    });

    // Reset
    resetBtn.addEventListener('click', () => {
        processes = [
            { id: 'P1', arrivalTime: 0, burstTime: 4, priority: 2 },
            { id: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
            { id: 'P3', arrivalTime: 2, burstTime: 1, priority: 3 }
        ];
        renderProcessList();
        ganttChart.innerHTML = '<div class="empty-state">Add processes and click Run to visualize</div>';
        resultTableBody.innerHTML = '';
        avgWtEl.textContent = '0.00';
        avgTatEl.textContent = '0.00';
        cpuUtilEl.textContent = '0%';
    });

    // Run Simulation
    runBtn.addEventListener('click', () => {
        // Sync processes with inputs
        updateProcessesFromInputs();

        if (processes.length === 0) return;

        const algo = algoSelect.value;
        const quantum = parseInt(document.getElementById('quantum').value) || 2;
        let result;

        // Clone processes to avoid modifying originals
        const pClone = processes.map(p => ({ ...p }));

        switch (algo) {
            case 'fcfs': result = Scheduler.fcfs(pClone); break;
            case 'sjf': result = Scheduler.sjf(pClone); break;
            case 'srtf': result = Scheduler.srtf(pClone); break;
            case 'rr': result = Scheduler.rr(pClone, quantum); break;
            case 'priority': result = Scheduler.priority(pClone); break;
            case 'priority-p': result = Scheduler.priorityPreemptive(pClone); break;
        }

        renderGanttChart(result.timeline);
        renderResults(result.results, result.timeline);
    });

    function updateProcessesFromInputs() {
        const rows = document.querySelectorAll('.process-row');
        processes = Array.from(rows).map(row => {
            return {
                id: row.dataset.id,
                arrivalTime: parseInt(row.querySelector('.arrival-input').value) || 0,
                burstTime: parseInt(row.querySelector('.burst-input').value) || 1,
                priority: parseInt(row.querySelector('.priority-input').value) || 1
            };
        });
    }

    function renderProcessList() {
        processList.innerHTML = '';
        processes.forEach((p, index) => {
            const row = document.createElement('div');
            row.className = 'process-row';
            row.dataset.id = p.id;
            row.innerHTML = `
                <span>${p.id}</span>
                <input type="number" class="arrival-input" value="${p.arrivalTime}" title="Arrival Time" min="0">
                <input type="number" class="burst-input" value="${p.burstTime}" title="Burst Time" min="1">
                <input type="number" class="priority-input" value="${p.priority}" title="Priority" min="1">
                <button class="btn-remove" onclick="removeProcess('${p.id}')">×</button>
            `;
            processList.appendChild(row);
        });
    }

    window.removeProcess = (id) => {
        processes = processes.filter(p => p.id !== id);
        renderProcessList();
    };

    function renderGanttChart(timeline) {
        ganttChart.innerHTML = '';
        const totalDuration = timeline[timeline.length - 1].end;

        timeline.forEach((block, index) => {
            const width = ((block.end - block.start) / totalDuration) * 100;
            const div = document.createElement('div');
            div.className = `gantt-block ${block.type === 'idle' ? 'idle-block' : 'p-color-' + (parseInt(block.id.substring(1)) % 8)}`;
            div.style.width = `${width}%`;
            div.innerHTML = `
                <span>${block.type === 'idle' ? 'Idle' : block.id}</span>
                <span class="time-stamp">${block.start}</span>
                ${index === timeline.length - 1 ? `<span class="time-stamp end">${block.end}</span>` : ''}
            `;
            ganttChart.appendChild(div);
        });
    }

    function renderResults(results, timeline) {
        resultTableBody.innerHTML = '';
        let totalWt = 0;
        let totalTat = 0;
        let totalBurst = 0;

        results.sort((a, b) => {
            const numA = parseInt(a.id.substring(1));
            const numB = parseInt(b.id.substring(1));
            return numA - numB;
        }).forEach(p => {
            totalWt += p.waitingTime;
            totalTat += p.turnaroundTime;
            totalBurst += p.burstTime;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.id}</td>
                <td>${p.arrivalTime}</td>
                <td>${p.burstTime}</td>
                <td>${p.priority}</td>
                <td>${p.finishTime}</td>
                <td>${p.turnaroundTime}</td>
                <td>${p.waitingTime}</td>
            `;
            resultTableBody.appendChild(tr);
        });

        const totalTime = timeline[timeline.length - 1].end;
        avgWtEl.textContent = (totalWt / results.length).toFixed(2);
        avgTatEl.textContent = (totalTat / results.length).toFixed(2);
        cpuUtilEl.textContent = Math.round((totalBurst / totalTime) * 100) + '%';
    }
});

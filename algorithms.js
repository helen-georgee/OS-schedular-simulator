/**
 * Algorithms.js
 * Contains the logic for the 6 CPU scheduling algorithms.
 */

const Scheduler = {
    // 1. FCFS (First Come First Serve)
    fcfs: (processes) => {
        const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
        const timeline = [];
        let currentTime = 0;

        sorted.forEach(p => {
            if (currentTime < p.arrivalTime) {
                timeline.push({ type: 'idle', start: currentTime, end: p.arrivalTime });
                currentTime = p.arrivalTime;
            }
            const start = currentTime;
            currentTime += p.burstTime;
            timeline.push({ type: 'process', id: p.id, start, end: currentTime });
            
            p.finishTime = currentTime;
            p.turnaroundTime = p.finishTime - p.arrivalTime;
            p.waitingTime = p.turnaroundTime - p.burstTime;
        });

        return { timeline, results: sorted };
    },

    // 2. SJF (Shortest Job First - Non-preemptive)
    sjf: (processes) => {
        let currentTime = 0;
        const timeline = [];
        const results = [];
        let readyQueue = [];
        let remaining = [...processes];

        while (remaining.length > 0 || readyQueue.length > 0) {
            // Add arrived processes to ready queue
            const arrived = remaining.filter(p => p.arrivalTime <= currentTime);
            readyQueue.push(...arrived);
            remaining = remaining.filter(p => p.arrivalTime > currentTime);

            if (readyQueue.length === 0) {
                const nextArrival = Math.min(...remaining.map(p => p.arrivalTime));
                timeline.push({ type: 'idle', start: currentTime, end: nextArrival });
                currentTime = nextArrival;
                continue;
            }

            // Pick shortest burst time
            readyQueue.sort((a, b) => a.burstTime - b.burstTime);
            const p = readyQueue.shift();

            const start = currentTime;
            currentTime += p.burstTime;
            timeline.push({ type: 'process', id: p.id, start, end: currentTime });

            p.finishTime = currentTime;
            p.turnaroundTime = p.finishTime - p.arrivalTime;
            p.waitingTime = p.turnaroundTime - p.burstTime;
            results.push(p);
        }

        return { timeline, results };
    },

    // 3. SRTF (Shortest Remaining Time First - Preemptive)
    srtf: (processes) => {
        let currentTime = 0;
        const timeline = [];
        const results = [];
        const pState = processes.map(p => ({ ...p, remaining: p.burstTime }));
        let currentProcessId = null;
        let lastSwitchTime = 0;

        while (pState.some(p => p.remaining > 0)) {
            const available = pState.filter(p => p.arrivalTime <= currentTime && p.remaining > 0);

            if (available.length === 0) {
                if (currentProcessId !== null) {
                    timeline.push({ type: 'process', id: currentProcessId, start: lastSwitchTime, end: currentTime });
                    currentProcessId = null;
                }
                const nextArrival = Math.min(...pState.filter(p => p.remaining > 0).map(p => p.arrivalTime));
                timeline.push({ type: 'idle', start: currentTime, end: nextArrival });
                currentTime = nextArrival;
                lastSwitchTime = currentTime;
                continue;
            }

            // Pick shortest remaining time
            available.sort((a, b) => a.remaining - b.remaining);
            const best = available[0];

            if (best.id !== currentProcessId) {
                if (currentProcessId !== null) {
                    timeline.push({ type: 'process', id: currentProcessId, start: lastSwitchTime, end: currentTime });
                }
                currentProcessId = best.id;
                lastSwitchTime = currentTime;
            }

            best.remaining--;
            currentTime++;

            if (best.remaining === 0) {
                timeline.push({ type: 'process', id: currentProcessId, start: lastSwitchTime, end: currentTime });
                best.finishTime = currentTime;
                best.turnaroundTime = best.finishTime - best.arrivalTime;
                best.waitingTime = best.turnaroundTime - best.burstTime;
                results.push(best);
                currentProcessId = null;
                lastSwitchTime = currentTime;
            }
        }

        return { timeline, results };
    },

    // 4. Round Robin
    rr: (processes, quantum) => {
        let currentTime = 0;
        const timeline = [];
        const results = [];
        const pState = processes.map(p => ({ ...p, remaining: p.burstTime })).sort((a, b) => a.arrivalTime - b.arrivalTime);
        const readyQueue = [];
        let remaining = [...pState];

        while (remaining.length > 0 || readyQueue.length > 0) {
            // Add all newly arrived processes to queue
            const arrived = remaining.filter(p => p.arrivalTime <= currentTime);
            readyQueue.push(...arrived);
            remaining = remaining.filter(p => p.arrivalTime > currentTime);

            if (readyQueue.length === 0) {
                const nextArrival = Math.min(...remaining.map(p => p.arrivalTime));
                timeline.push({ type: 'idle', start: currentTime, end: nextArrival });
                currentTime = nextArrival;
                continue;
            }

            const p = readyQueue.shift();
            const slice = Math.min(p.remaining, quantum);
            
            timeline.push({ type: 'process', id: p.id, start: currentTime, end: currentTime + slice });
            
            // Advance time and check for new arrivals DURING this slice
            const prevTime = currentTime;
            currentTime += slice;
            p.remaining -= slice;

            // Arrived during slice?
            const duringSlice = remaining.filter(r => r.arrivalTime > prevTime && r.arrivalTime <= currentTime);
            readyQueue.push(...duringSlice);
            remaining = remaining.filter(r => r.arrivalTime > currentTime);

            if (p.remaining > 0) {
                readyQueue.push(p);
            } else {
                p.finishTime = currentTime;
                p.turnaroundTime = p.finishTime - p.arrivalTime;
                p.waitingTime = p.turnaroundTime - p.burstTime;
                results.push(p);
            }
        }

        return { timeline: optimizeTimeline(timeline), results };
    },

    // 5. Priority (Non-preemptive)
    priority: (processes) => {
        let currentTime = 0;
        const timeline = [];
        const results = [];
        let readyQueue = [];
        let remaining = [...processes];

        while (remaining.length > 0 || readyQueue.length > 0) {
            const arrived = remaining.filter(p => p.arrivalTime <= currentTime);
            readyQueue.push(...arrived);
            remaining = remaining.filter(p => p.arrivalTime > currentTime);

            if (readyQueue.length === 0) {
                const nextArrival = Math.min(...remaining.map(p => p.arrivalTime));
                timeline.push({ type: 'idle', start: currentTime, end: nextArrival });
                currentTime = nextArrival;
                continue;
            }

            // Pick lowest priority number (higher priority)
            readyQueue.sort((a, b) => a.priority - b.priority);
            const p = readyQueue.shift();

            const start = currentTime;
            currentTime += p.burstTime;
            timeline.push({ type: 'process', id: p.id, start, end: currentTime });

            p.finishTime = currentTime;
            p.turnaroundTime = p.finishTime - p.arrivalTime;
            p.waitingTime = p.turnaroundTime - p.burstTime;
            results.push(p);
        }

        return { timeline, results };
    },

    // 6. Priority (Preemptive)
    priorityPreemptive: (processes) => {
        let currentTime = 0;
        const timeline = [];
        const results = [];
        const pState = processes.map(p => ({ ...p, remaining: p.burstTime }));
        let currentProcessId = null;
        let lastSwitchTime = 0;

        while (pState.some(p => p.remaining > 0)) {
            const available = pState.filter(p => p.arrivalTime <= currentTime && p.remaining > 0);

            if (available.length === 0) {
                if (currentProcessId !== null) {
                    timeline.push({ type: 'process', id: currentProcessId, start: lastSwitchTime, end: currentTime });
                    currentProcessId = null;
                }
                const nextArrival = Math.min(...pState.filter(p => p.remaining > 0).map(p => p.arrivalTime));
                timeline.push({ type: 'idle', start: currentTime, end: nextArrival });
                currentTime = nextArrival;
                lastSwitchTime = currentTime;
                continue;
            }

            available.sort((a, b) => a.priority - b.priority);
            const best = available[0];

            if (best.id !== currentProcessId) {
                if (currentProcessId !== null) {
                    timeline.push({ type: 'process', id: currentProcessId, start: lastSwitchTime, end: currentTime });
                }
                currentProcessId = best.id;
                lastSwitchTime = currentTime;
            }

            best.remaining--;
            currentTime++;

            if (best.remaining === 0) {
                timeline.push({ type: 'process', id: currentProcessId, start: lastSwitchTime, end: currentTime });
                best.finishTime = currentTime;
                best.turnaroundTime = best.finishTime - best.arrivalTime;
                best.waitingTime = best.turnaroundTime - best.burstTime;
                results.push(best);
                currentProcessId = null;
                lastSwitchTime = currentTime;
            }
        }

        return { timeline: optimizeTimeline(timeline), results };
    }
};

// Helper to merge consecutive blocks of the same process
function optimizeTimeline(timeline) {
    if (timeline.length <= 1) return timeline;
    const optimized = [];
    let current = { ...timeline[0] };

    for (let i = 1; i < timeline.length; i++) {
        const next = timeline[i];
        if (current.type === next.type && current.id === next.id) {
            current.end = next.end;
        } else {
            optimized.push(current);
            current = { ...next };
        }
    }
    optimized.push(current);
    return optimized;
}

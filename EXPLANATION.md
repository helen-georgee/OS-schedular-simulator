# Simple Guide: CPU Scheduling Simulator

Hey team! Here is a simple breakdown of how this project works so you can explain it to your professor or classmates easily.

## 1. What is CPU Scheduling?
Imagine the CPU is a very fast chef in a kitchen. The **Processes** are orders coming in from customers. CPU Scheduling is the set of rules the chef uses to decide which order to cook first.

## 2. The Core Concepts
*   **Arrival Time**: When the customer placed the order.
*   **Burst Time**: How long it takes to cook the meal.
*   **Waiting Time**: How long the order sat on the counter before the chef started.
*   **Turnaround Time**: The total time from when the order was placed until it was finished.

## 3. The 6 Algorithms (One for each of you!)
1.  **FCFS (First Come First Serve)**: The simplest rule. Whoever arrives first gets cooked first.
2.  **SJF (Shortest Job First)**: The chef looks at all the orders and picks the one that is quickest to cook.
3.  **SRTF (Shortest Remaining Time First)**: Like SJF, but if a new order arrives that is even *shorter* than the one currently being cooked, the chef swaps immediately.
4.  **Round Robin**: The chef cooks every order for exactly 2 minutes (the "Quantum"), then moves to the next one, cycling through until everyone is done.
5.  **Priority (Non-preemptive)**: Each order has a "VIP" rank. The chef cooks the most important ones first.
6.  **Priority (Preemptive)**: Same as above, but if a higher-ranking VIP walks in, the chef stops what they're doing to serve them instantly.

## 4. How the Code Works
*   **The Brain (`algorithms.js`)**: This file has 6 functions. Each function takes a list of processes and does the math to create a "Timeline".
*   **The Painter (`app.js`)**: This takes that "Timeline" and draws the colored blocks you see on the screen (the **Gantt Chart**).
*   **The Look (`style.css`)**: This makes the website look professional and clean.

## 5. Why this project is "Simple but Powerful"
*   It uses **Vanilla JavaScript**, meaning it doesn't need any special software to run.
*   It uses a **Gantt Chart**, which is exactly how real operating systems visualize their work.
*   It calculates **Averages**, which helps you compare which algorithm is the "best" (usually the one with the lowest Average Waiting Time).

---
**Tip for the Presentation**: Show how Round Robin changes when you change the "Time Quantum" from 2 to 10. It’s a great way to show you understand the concept!

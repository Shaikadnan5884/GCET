# 🧩 AI Sudoku Solver (CSP + Backtracking)

An interactive, web-based **Sudoku Solver** built with **Python**, **Flask**, and **JavaScript**. This project models Sudoku as a **Constraint Satisfaction Problem (CSP)** and solves it using **Backtracking Search** enhanced by the **Minimum Remaining Values (MRV)** heuristic.

---

## 📌 Features

* **Interactive $9 \times 9$ Grid:** Clean, user-friendly UI designed to mimic a real paper Sudoku board.
* **Instant Constraint Pre-Validation:** Detects invalid initial inputs (duplicate numbers in rows, columns, or $3 \times 3$ boxes) before executing the algorithm.
* **Smart CSP Heuristics:** Uses the **MRV (Minimum Remaining Values)** heuristic to pick cells with the fewest remaining valid choices, drastically pruning the search space.
* **Execution Timeout Safeguard:** Integrated thread-based timeout (3.0 seconds max) to prevent long backtracking loops on impossible or overly complex boards from freezing the server.
* **REST API Architecture:** Communicates asynchronously between front-end JavaScript and back-end Flask using JSON payloads (`POST /solve`).

---

## 🧠 AI Concepts & Logic Covered

1. **Variables ($X$):** The 81 grid cells (`board[r][c]`).
2. **Domains ($D$):** The set of digits $\{1, 2, 3, 4, 5, 6, 7, 8, 9\}$ for empty cells.
3. **Constraints ($C$):**
   * **Row Uniqueness:** No repeated numbers in the same row.
   * **Column Uniqueness:** No repeated numbers in the same column.
   * **Sub-Grid Uniqueness:** No repeated numbers in the $3 \times 3$ box.
4. **MRV Heuristic:** Prioritizes empty cells with the smallest domain of valid options to trigger early failures and minimize backtrack depth.
5. **Backtracking Search:** Depth-first search (DFS) that recursively tries valid assignments and resets assignments (`grid[r][c] = 0`) when encountering dead ends.

---

## 📁 Project Structure

```text
sudoku-ai-solver/
│
├── app.py              # Flask server, pre-validation, & CSP logic
├── Procfile            # Deployment script (for Render / Heroku)
├── requirements.txt    # Python dependencies
├── README.md           # Project documentation
└── templates/
    └── index.html      # Frontend (HTML, CSS grid styling, & JavaScript)
```

---

## 🛠️ Local Setup & Running Instructions

### Prerequisites
* Python 3.x installed on your machine.

### Step 1: Clone the Repository
```bash
git clone https://github.com/Shaikadnan5884/sudoku-ai-solver.git
cd sudoku-ai-solver
```

### Step 2: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 3: Run the Web Server
```bash
python app.py
```

### Step 4: Open in Browser
Navigate to `http://127.0.0.1:5000/` in your browser to use the interactive app!

---

## 🌐 Deployment

This application is configured for deployment on platforms like Render or Heroku.

* **Build Command:** `pip install -r requirements.txt`
* **Start Command:** `gunicorn app:app`

---

## 👤 Publisher & Author Details

* **Name:** Shaik Adnan
* **Roll / Student ID:** 25R15a6613
* **Department:** Computer Science & Engineering (AIML)
* **Institution / College:** Geetanjali College of engineering and technology 
* **GitHub Profile:** [Shaikadnan5884](https://github.com/Shaikadnan5884)
* **LinkedIn:** https://www.linkedin.com/in/shaikadnan5884/
* **Email:** Shaikshamshuddin072@gmail.com

---

## 📄 License

This project is open-source and available under the **A License**.
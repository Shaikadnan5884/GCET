from flask import Flask, render_template, request, jsonify
import concurrent.futures

app = Flask(__name__)

#check given board is correct or not
def validate_initial_board(grid):
    """Checks if the user's starting input breaks any Sudoku rules."""
    for r in range(9):
        for c in range(9):
            val = grid[r][c]
            if val != 0:
                if not is_valid(grid, r, c, val):
                    return False, f"Invalid input! Conflicting number {val} at Row {r+1}, Column {c+1}."
    return True, "Valid initial board."

#CSP Heuristic - Minimum Remaining Values
# Instead of picking cells in order, pick the cell with the FEWEST valid options left.
def find_mrv_cell(grid):
    min_options = 10
    best_cell = None

    # Loop through all grid positions
    for r in range(9):
        for c in range(9):
            # Only inspect empty cells
            if grid[r][c] == 0:
                # Count valid choices for this empty cell
                options_count = len(get_possible_values(grid, r, c))
                
                # Update best cell if this one has fewer options
                if options_count < min_options:
                    min_options = options_count
                    best_cell = (r, c)

    # Returns (row, col) tuple of chosen cell, or None if board is complete
    return best_cell

#Function to get all allowed numbers for a single cell
def get_possible_values(grid, row, col):
    possible = []
    # Test numbers 1 through 9 to see which ones meet constraints
    for num in range(1, 10):
        if is_valid(grid, row, col, num):
            possible.append(num)
    return possible

#Function to check CSP constraints (Row, Column, 3x3 Box)
def is_valid(grid, row, col, num):
    # Check Row
    for x in range(9):
        if x != col and grid[row][x] == num:
            return False
            
    # Check Column
    for x in range(9):
        if x != row and grid[x][col] == num:
            return False
            
    # Check 3x3 Box
    # Find the top-left corner of the 3x3 box
    start_row = row - (row % 3)
    start_col = col - (col % 3)
    for i in range(3):
        for j in range(3):
            r = i + start_row
            c = j + start_col
            if (r != row or c != col) and grid[r][c] == num:
                return False  # Number breaks 3x3 box rule
            
    # If all 3 constraints are satisfied, the choice is valid
    return True

#Main Backtracking Search algorithm using MRV
def solve_sudoku(grid):
    # Select next empty cell using MRV heuristic
    cell = find_mrv_cell(grid)

    # Base Case: If no empty cells are left, puzzle is solved!
    if cell is None:
        return True

    row, col = cell

    # Try all currently allowed numbers for this cell
    for num in get_possible_values(grid, row, col):
        # Place number tentatively
        grid[row][col] = num

        # Recursively call solver for remaining cells
        if solve_sudoku(grid):
            return True

        # BACKTRACK: Reset cell to 0 if downstream path leads to dead end
        grid[row][col] = 0

    # Trigger backtracking to previous level if no number works
    return False

#-----------------------------------------------------------------------------------
#Serve the main web page HTML
@app.route('/')
def home():
    return render_template('index.html')


# Handle API requests from the frontend when 'Solve' is clicked
@app.route('/solve', methods=['POST'])
def solve():
    # 1 Extract JSON data sent from the browser
    data = request.get_json()
    board = data.get('board')

    # 2 Clean user input (convert string digits to integers, empty strings to 0)
    formatted_board = []
    for r in range(9):
        row = []
        for c in range(9):
            val = board[r][c]
            row.append(int(val) if val != "" and str(val).isdigit() else 0)
        formatted_board.append(row)

    # 3 Pre-validate user inputs to stop invalid board configurations early
    is_board_valid, msg = validate_initial_board(formatted_board)
    if not is_board_valid:
        return jsonify({'status': 'error', 'message': msg})

    # 4 Run the solver inside a Thread with a 3.0 second timeout limit
    try:
        with concurrent.futures.ThreadPoolExecutor() as executor:
            future = executor.submit(solve_sudoku, formatted_board)
            solved = future.result(timeout=3.0)  # Prevents server freeze

            if solved:
                # Send solved 2D board back to frontend
                return jsonify({'status': 'success', 'solution': formatted_board})
            else:
                return jsonify({'status': 'error', 'message': 'No valid solution exists for this board.'})

    except concurrent.futures.TimeoutError:
        # Triggered if execution exceeds 3 seconds due to complex/invalid inputs
        return jsonify({'status': 'error', 'message': 'Solving timed out! The input numbers lead to an invalid board.'})


# Server Execution Entry Point

if __name__ == '__main__':
    app.run(debug=True)

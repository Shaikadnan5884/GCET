#PROJECT: Sudoku Solver using Constraint Satisfaction Problem (CSP)
'''board = [
    [5, 3, 0,  0, 7, 0,  0, 0, 0],
    [6, 0, 0,  1, 9, 5,  0, 0, 0],
    [0, 9, 8,  0, 0, 0,  0, 6, 0],
    
    [8, 0, 0,  0, 6, 0,  0, 0, 3],
    [4, 0, 0,  8, 0, 3,  0, 0, 1],
    [7, 0, 0,  0, 2, 0,  0, 0, 6],
    
    [0, 6, 0,  0, 0, 0,  2, 8, 0],
    [0, 0, 0,  4, 1, 9,  0, 0, 5],
    [0, 0, 0,  0, 8, 0,  0, 7, 9]
]
'''

# Helper function to display the board cleanly
def print_board(grid):
    for r in range(9):
        #horizontal divider
        if r % 3 == 0 and r != 0:
            print("- - - - - - - - - - -")
            
        for c in range(9):
            # Print vertical divider after every 3 columns
            if c % 3 == 0 and c != 0:
                print("| ", end="")
            print(f"{grid[r][c]} ", end="")
        print()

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
    # Constraint 1: row check
    for x in range(9):
        if grid[row][x] == num:
            return False  # Number breaks row rule

    # Constraint 2: column check
    for x in range(9):
        if grid[x][col] == num:
            return False  # Number breaks column rule

    # Constraint 3: Check if 'num' is in the current 3x3 sub-grid
    # Find the top-left corner of the 3x3 box
    start_row = row - (row % 3)
    start_col = col - (col % 3)
    
    for i in range(3):
        for j in range(3):
            if grid[i + start_row][j + start_col] == num:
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

# 0 represents empty cells that need to be filled.
board = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0], 
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 7, 0, 0, 2, 0, 0, 0, 6],
    
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
]

# Step 7: Execution Block
print("Original Unsolved Sudoku:\n")
print_board(board)

# Run the backtracking CSP solver
if solve_sudoku(board):
    print("\nSuccessfully Solved Sudoku:\n")
    print_board(board)
else:
    print("\nNo solution exists for this Sudoku configuration.")

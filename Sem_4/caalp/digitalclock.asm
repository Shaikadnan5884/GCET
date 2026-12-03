.MODEL SMALL
.STACK 100H

.DATA
    ; Bitmap Digit Patterns (5x5 Grid)
    ZERO  DB '  *** ', ' * * ', ' * * ', ' * * ', '  *** ', '$'
    ONE   DB '   * ', '  ** ', '   * ', '   * ', '  *** ', '$'
    TWO   DB '  *** ', '     * ', '  *** ', ' * ', '  *** ', '$'
    THREE DB '  *** ', '     * ', '  *** ', '     * ', '  *** ', '$'
    FOUR  DB ' * * ', ' * * ', '  *** ', '     * ', '     * ', '$'
    FIVE  DB '  *** ', ' * ', '  *** ', '     * ', '  *** ', '$'
    SIX   DB '  *** ', ' * ', '  *** ', ' * * ', '  *** ', '$'
    SEVEN DB '  *** ', '     * ', '    * ', '   * ', '  * ', '$'
    EIGHT DB '  *** ', ' * * ', '  *** ', ' * * ', '  *** ', '$'
    NINE  DB '  *** ', ' * * ', '  *** ', '     * ', '  *** ', '$'
    COLON DB '       ', '   * ', '       ', '   * ', '       ', '$'

    ; Variables to store time components
    HOURS   DB ?
    MINS    DB ?
    SECS    DB ?
    
    ; Digit Pointers
    DIGIT_PTR DW 10 DUP(?)

.CODE
MAIN PROC
    MOV AX, @DATA
    MOV DS, AX

    ; Initialize Pointers to Digit Bitmaps
    LEA AX, ZERO
    MOV DIGIT_PTR[0], AX
    LEA AX, ONE
    MOV DIGIT_PTR[2], AX
    ; ... (Initialization for all 10 digits)

START_CLOCK:
    ; 1. Get System Time
    MOV AH, 2CH
    INT 21H     ; CH=Hour, CL=Min, DH=Sec
    
    MOV HOURS, CH
    MOV MINS, CL
    MOV SECS, DH

    ; 2. Clear Screen
    MOV AH, 00H
    MOV AL, 03H ; 80x25 Text Mode
    INT 10H

    ; 3. Display Hours
    MOV AL, HOURS
    CALL DISP_TWO_DIGITS
    
    ; 4. Display Colon
    LEA DX, COLON
    CALL PRINT_PATTERN

    ; 5. Display Minutes
    MOV AL, MINS
    CALL DISP_TWO_DIGITS

    ; 6. Small Delay (approx 1 second)
    ; In emulator, we use a simple loop or check for change in DH
    
    ; 7. Check for exit (ESC key)
    MOV AH, 01H
    INT 16H
    JZ START_CLOCK

    ; Exit Program
    MOV AH, 4CH
    INT 21H
MAIN ENDP

; Procedure to split AL into two digits and display them
DISP_TWO_DIGITS PROC
    AAM         ; AH = Tens, AL = Units
    PUSH AX
    MOV AL, AH
    CALL FIND_AND_PRINT
    POP AX
    CALL FIND_AND_PRINT
    RET
DISP_TWO_DIGITS ENDP

; Procedure to find digit pattern and print
FIND_AND_PRINT PROC
    ; Logic to select pattern from DIGIT_PTR and call PRINT_PATTERN
    RET
FIND_AND_PRINT ENDP

END MAIN
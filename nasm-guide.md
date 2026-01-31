[Previous sections remain the same until Types of Instructions]

## 4. Types of Instructions

### Jump Instructions
```nasm
; Unconditional Jumps
jmp label        ; Jump to label
ja  label        ; Jump if above (CF=0 and ZF=0)
jae label        ; Jump if above or equal (CF=0)
jb  label        ; Jump if below (CF=1)
jbe label        ; Jump if below or equal (CF=1 or ZF=1)
je  label        ; Jump if equal (ZF=1)
jne label        ; Jump if not equal (ZF=0)
jg  label        ; Jump if greater (ZF=0 and SF=OF)
jge label        ; Jump if greater or equal (SF=OF)
jl  label        ; Jump if less (SF≠OF)
jle label        ; Jump if less or equal (ZF=1 or SF≠OF)
jz  label        ; Jump if zero (ZF=1)
jnz label        ; Jump if not zero (ZF=0)
```

### Loop Instructions
```nasm
; Basic Loop
loop label       ; Decrement ECX and jump if ECX ≠ 0
loope label      ; Loop while equal (ECX ≠ 0 and ZF=1)
loopne label     ; Loop while not equal (ECX ≠ 0 and ZF=0)
loopnz label     ; Loop while not zero (ECX ≠ 0 and ZF=0)
loopz label      ; Loop while zero (ECX ≠ 0 and ZF=1)
```

## 10. Program Examples

### Example 1: Array Sum with Loop
```nasm
section .data
    array dd 1, 2, 3, 4, 5    ; Array of numbers
    len equ ($-array)/4       ; Calculate array length
    msg db 'Sum is: ', 0
    
section .bss
    sum resd 1                ; Reserve space for sum
    
section .text
    global _start
    
_start:
    mov ecx, len             ; Loop counter
    mov esi, array           ; Array pointer
    mov eax, 0              ; Initialize sum
    
sum_loop:
    add eax, [esi]          ; Add current element
    add esi, 4              ; Move to next element
    loop sum_loop           ; Decrement ECX and loop if not zero
    
    mov [sum], eax          ; Store final sum
    
    ; Print result (implementation omitted for brevity)
    mov eax, 1              ; Exit syscall
    xor ebx, ebx
    int 0x80
```

### Example 2: String Manipulation
```nasm
section .data
    str db 'Hello, World!', 0
    len equ $ - str
    
section .bss
    reversed resb 20
    
section .text
    global _start
    
_start:
    ; String reverse
    mov esi, str            ; Source string
    mov edi, reversed       ; Destination string
    mov ecx, len           ; String length
    add esi, ecx          ; Point to end of source
    dec esi               ; Adjust for zero-based
    
reverse_loop:
    mov al, [esi]         ; Get character from end
    mov [edi], al         ; Store at beginning
    dec esi               ; Move back in source
    inc edi               ; Move forward in destination
    loop reverse_loop
    
    ; Add null terminator
    mov byte [edi], 0
```

### Example 3: Floating Point Operations
```nasm
section .data
    num1 dd 3.14
    num2 dd 2.0
    result dd 0.0
    
section .text
    global _start
    
_start:
    ; Initialize FPU
    finit
    
    ; Load and multiply floating point numbers
    fld dword [num1]      ; Load num1 onto FPU stack
    fld dword [num2]      ; Load num2 onto FPU stack
    fmul                  ; Multiply ST(0) by ST(1)
    fstp dword [result]   ; Store result and pop
```

### Example 4: Custom Function Implementation
```nasm
section .text
    global _start
    
; Function to calculate factorial
factorial:
    push ebp
    mov ebp, esp
    
    mov eax, 1           ; Initialize result
    mov ecx, [ebp+8]     ; Get parameter
    
fact_loop:
    mul ecx              ; Multiply by counter
    loop fact_loop       ; Decrement ECX and loop
    
    mov esp, ebp
    pop ebp
    ret
    
_start:
    ; Calculate factorial of 5
    push 5
    call factorial
    add esp, 4          ; Clean up stack
    
    ; Result is in EAX
```

### Example 5: Number to String Conversion
```nasm
section .data
    num dd 12345
    buffer db 10 dup(0)
    
section .text
    global _start
    
number_to_string:
    push ebp
    mov ebp, esp
    
    mov eax, [ebp+8]     ; Number to convert
    mov edi, buffer
    add edi, 9           ; Start from end of buffer
    mov ebx, 10          ; Divisor
    
convert_loop:
    xor edx, edx         ; Clear EDX for division
    div ebx              ; Divide by 10
    add dl, '0'          ; Convert remainder to ASCII
    mov [edi], dl        ; Store digit
    dec edi              ; Move buffer pointer
    test eax, eax        ; Check if number is zero
    jnz convert_loop
    
    inc edi              ; Point to first digit
    mov esp, ebp
    pop ebp
    ret
```

### Example 6: Working with Command Line Arguments
```nasm
section .text
    global _start
    
_start:
    pop ecx             ; Get argument count
    pop eax             ; Program name
    pop eax             ; First actual argument
    
    ; Process argument here
    ; Example: convert string to integer
    xor ebx, ebx        ; Clear result register
    
convert_arg:
    movzx edx, byte [eax] ; Get current digit
    test dl, dl          ; Check for null terminator
    jz done
    
    sub dl, '0'          ; Convert ASCII to number
    imul ebx, 10         ; Multiply previous result by 10
    add ebx, edx         ; Add current digit
    
    inc eax              ; Next character
    jmp convert_arg
    
done:
    ; Result is in EBX
```

## 11. Useful Functions Library

### String Functions
```nasm
; String length function
strlen:
    push ebp
    mov ebp, esp
    
    mov edi, [ebp+8]     ; String pointer
    xor ecx, ecx         ; Counter
    
count_loop:
    cmp byte [edi], 0    ; Check for null terminator
    je done_counting
    inc ecx
    inc edi
    jmp count_loop
    
done_counting:
    mov eax, ecx         ; Return length in EAX
    mov esp, ebp
    pop ebp
    ret

; String copy function
strcpy:
    push ebp
    mov ebp, esp
    
    mov esi, [ebp+8]     ; Source string
    mov edi, [ebp+12]    ; Destination string
    
copy_loop:
    movsb                ; Copy byte and increment pointers
    cmp byte [esi-1], 0  ; Check if we copied null terminator
    jne copy_loop
    
    mov esp, ebp
    pop ebp
    ret
```

### Math Functions
```nasm
; GCD calculation
gcd:
    push ebp
    mov ebp, esp
    
    mov eax, [ebp+8]     ; First number
    mov ebx, [ebp+12]    ; Second number
    
gcd_loop:
    test ebx, ebx        ; Check if second number is zero
    jz gcd_done
    
    xor edx, edx         ; Clear EDX for division
    div ebx              ; Divide EAX by EBX
    mov eax, ebx         ; Move previous divisor to EAX
    mov ebx, edx         ; Move remainder to EBX
    jmp gcd_loop
    
gcd_done:
    mov esp, ebp
    pop ebp
    ret
```

## 12. Additional Tips and Tricks

### Working with Arrays
```nasm
section .data
    array times 10 dd 0   ; Initialize array of 10 dwords to 0
    
section .text
    ; Array initialization with loop
    mov ecx, 10          ; Array size
    mov edi, array       ; Array pointer
    
init_loop:
    mov dword [edi], ecx ; Store counter value
    add edi, 4           ; Next element
    loop init_loop
```

### Bit Manipulation
```nasm
section .text
    ; Set bit
    mov eax, [number]
    bts eax, 3          ; Set bit 3
    
    ; Clear bit
    btr eax, 3          ; Reset bit 3
    
    ; Test bit
    bt eax, 3           ; Test bit 3
    jc bit_was_set      ; Jump if bit was set
```

### Stack Frame Management
```nasm
; Function with local variables
function:
    push ebp
    mov ebp, esp
    sub esp, 16         ; Allocate 16 bytes for locals
    
    ; Access local variables
    mov dword [ebp-4], 1  ; First local
    mov dword [ebp-8], 2  ; Second local
    
    ; Access parameters
    mov eax, [ebp+8]      ; First parameter
    mov ebx, [ebp+12]     ; Second parameter
    
    mov esp, ebp
    pop ebp
    ret
```


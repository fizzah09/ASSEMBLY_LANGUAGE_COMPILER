const axios = require('axios');

const PISTON_API = "https://emkc.org/api/v2/piston";

// Add checkRuntimes function
async function checkRuntimes() {
    try {
        const response = await axios.get(`${PISTON_API}/runtimes`);
        console.log('Available runtimes:', response.data);
        return response.data;
    } catch (error) {
        console.error('Failed to fetch runtimes:', error.message);
        return null;
    }
}

const nasm_code = `
section .data
    msg db 'Hello, World!', 0xA
    len equ $ - msg

section .text
    global _start

_start:
    mov eax, 4
    mov ebx, 1
    mov ecx, msg
    mov edx, len
    int 0x80

    mov eax, 1
    xor ebx, ebx
    int 0x80
`;

async function runNasmCode() {
    try {
        const runtimes = await checkRuntimes();
        
        const response = await axios.post(`${PISTON_API}/execute`, {
            language: "nasm",
            version: "2.15.5",
            files: [
                {
                    name: "main.asm",
                    content: nasm_code
                }
            ],
            stdin: "",
            compile_timeout: 10000,
            run_timeout: 5000
        });

        console.log("\n--- Execution Result ---");
        if (response.data.run) {
            console.log("Output:", response.data.run.output);
            console.log("Exit Code:", response.data.run.code);
        } else {
            console.log("Raw response:", response.data);
        }
    } catch (error) {
        console.error("Error Details:", {
            status: error.response?.status,
            message: error.response?.data?.message || error.message,
            data: error.response?.data
        });
    }
}

// Run the code
runNasmCode();

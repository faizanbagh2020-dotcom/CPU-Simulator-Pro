# CPU Simulator Pro

A React + TypeScript educational CPU simulator for a university Computer Architecture project.

## Requirements
- Node.js 18+ (recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```

## Features
- Interactive dashboard and CPU datapath visualization
- Assembly editor with MOV, ADD, SUB, MUL, DIV, AND, OR, XOR, NOT, SHL, SHR, LOAD, STORE, JMP, BEQ, HALT
- Run, pause, step, reset, and execution speed controls
- Eight general-purpose registers, PC, IR, and Zero/Carry/Sign/Overflow flags
- Decimal, hexadecimal, and binary register views
- Editable memory and memory read/write operations
- Standalone ALU calculator
- Five-stage pipeline learning view and hazard explanations
- Beginner-friendly learning center
- Sample program included in the editor

## Sample program
```asm
MOV R1, 10
MOV R2, 20
ADD R3, R1, R2
SUB R4, R2, R1
STORE R3, 100
LOAD R5, 100
HALT
```
Expected: R1=10, R2=20, R3=30, R4=10, R5=30.

## Simulator model and scope
This is a simplified educational 32-bit CPU model. Program-counter jump targets are zero-based instruction indexes. The pipeline page is a conceptual teaching timeline; it does not implement cycle-accurate hazard detection, forwarding, or automatic stalls. The simulator uses a simplified signed integer model and JavaScript 32-bit bitwise operations.

## Project structure
```text
cpu-simulator-pro/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── tsconfig*.json
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    └── engine/
        └── cpu.ts
```

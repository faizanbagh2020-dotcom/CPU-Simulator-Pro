export const SAMPLE_PROGRAM = `; Add two numbers, subtract, then store and load
MOV R1, 10
MOV R2, 20
ADD R3, R1, R2
SUB R4, R2, R1
STORE R3, 100
LOAD R5, 100
HALT`;
export type Instruction = { op:string; args:string[]; source:string; line:number };
export type Flags = { zero:boolean; carry:boolean; sign:boolean; overflow:boolean };
export type Snapshot = { pc:number; ir:string; regs:number[]; memory:Record<number,number>; flags:Flags; cycles:number; status:'Ready'|'Running'|'Paused'|'Halted'|'Error'; history:string[]; active:string[]; error:string };
export const initialState = ():Snapshot => ({pc:0,ir:'—',regs:Array(8).fill(0),memory:{},flags:{zero:false,carry:false,sign:false,overflow:false},cycles:0,status:'Ready',history:[],active:[],error:''});
export function parseProgram(source:string):Instruction[] {
 const result:Instruction[]=[];
 source.split(/\r?\n/).forEach((raw,i)=>{const clean=raw.split(';')[0].trim();if(!clean)return;const m=clean.match(/^([A-Za-z]+)\s*(.*)$/);if(!m)throw new Error(`Invalid instruction on line ${i+1}`);const op=m[1].toUpperCase();const args=m[2].split(',').map(x=>x.trim()).filter(Boolean);const allowed=['MOV','ADD','SUB','MUL','DIV','AND','OR','XOR','NOT','SHL','SHR','LOAD','STORE','JMP','BEQ','HALT'];if(!allowed.includes(op))throw new Error(`Unknown instruction ${op} on line ${i+1}`);result.push({op,args,source:clean,line:i+1});});return result;
}
const regIndex=(s:string)=>{const m=s.toUpperCase().match(/^R([0-7])$/);if(!m)throw new Error(`Invalid register: ${s}. Use R0–R7.`);return Number(m[1]);};
const value=(s:string,regs:number[])=>/^R[0-7]$/i.test(s)?regs[regIndex(s)]:Number(s);
const signed=(n:number)=>n|0;
export function stepCPU(state:Snapshot, program:Instruction[]):Snapshot {
 if(state.status==='Halted')return state;
 if(state.pc<0||state.pc>=program.length)return {...state,status:'Halted',active:[],history:[...state.history,'Program counter reached end of program']};
 const ins=program[state.pc];const wasRunning=state.status==='Running';const next={...state,regs:[...state.regs],memory:{...state.memory},flags:{...state.flags},cycles:state.cycles+1,ir:ins.source,active:['CU'],error:''} as Snapshot;
 let nextPc=state.pc+1; const a=ins.args;
 const need=(n:number)=>{if(a.length!==n)throw new Error(`${ins.op} expects ${n} operand(s), got ${a.length}`)};
 const write=(r:string,n:number)=>{const idx=regIndex(r);next.regs[idx]=signed(n);next.flags.zero=next.regs[idx]===0;next.flags.sign=next.regs[idx]<0;next.flags.carry=n>0xffffffff||n<0;next.flags.overflow=n>2147483647||n< -2147483648;next.active.push('Register File','ALU');};
 try {
 switch(ins.op){
 case 'MOV':need(2);write(a[0],value(a[1],state.regs));break;
 case 'ADD':case 'SUB':case 'MUL':case 'DIV':case 'AND':case 'OR':case 'XOR':need(3);{const x=value(a[1],state.regs),y=value(a[2],state.regs);if(!Number.isFinite(x)||!Number.isFinite(y))throw new Error('Operands must be registers or numbers');let z=0;switch(ins.op){case'ADD':z=x+y;break;case'SUB':z=x-y;break;case'MUL':z=x*y;break;case'DIV':if(y===0)throw new Error('Division by zero');z=Math.trunc(x/y);break;case'AND':z=x&y;break;case'OR':z=x|y;break;case'XOR':z=x^y;break;}write(a[0],z);break;}
 case 'NOT':need(2);write(a[0],~value(a[1],state.regs));break;
 case 'SHL':case'SHR':need(3);{const x=value(a[1],state.regs),n=value(a[2],state.regs);if(n<0||n>31)throw new Error('Shift amount must be between 0 and 31');write(a[0],ins.op==='SHL'?x<<n:x>>>n);break;}
 case 'LOAD':need(2);{const addr=value(a[1],state.regs);next.regs[regIndex(a[0])]=signed(next.memory[addr]??0);next.active.push('MAR','MDR','RAM','Register File');break;}
 case 'STORE':need(2);{const addr=value(a[1],state.regs);next.memory[addr]=state.regs[regIndex(a[0])];next.active.push('MAR','MDR','RAM');break;}
 case 'JMP':need(1);nextPc=Number(a[0]);if(!Number.isInteger(nextPc)||nextPc<0||nextPc>program.length)throw new Error('JMP target must be a valid zero-based instruction index');break;
 case 'BEQ':need(3);if(value(a[0],state.regs)===value(a[1],state.regs)){nextPc=Number(a[2]);if(!Number.isInteger(nextPc)||nextPc<0||nextPc>program.length)throw new Error('BEQ target must be a valid zero-based instruction index');}break;
 case 'HALT':need(0);next.status='Halted';next.active.push('CU');break;
 }
 next.pc=nextPc;if(next.status!=='Halted')next.status=wasRunning?'Running':'Paused';next.history=[...state.history,`Cycle ${next.cycles}: ${ins.source}`];return next;
 }catch(e){return {...next,status:'Error',error:e instanceof Error?e.message:String(e),history:[...state.history,`Error at line ${ins.line}: ${e instanceof Error?e.message:String(e)}`]};}
}
export function formatValue(n:number,base:'bin'|'dec'|'hex'){if(base==='bin')return (n>>>0).toString(2).padStart(32,'0');if(base==='hex')return '0x'+(n>>>0).toString(16).toUpperCase().padStart(8,'0');return String(n);}

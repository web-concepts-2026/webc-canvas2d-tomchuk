const canvas= document.getElementById('canvas');
const ctx=canvas.getContext('2d');
const pencil=document.getElementById('pencil');
const eraser=document.getElementById('eraser');
const stamp=document.getElementById("stamp");
const color=document.getElementById('color');
const size=document.getElementById('size');
const undo=document.getElementById('undo');
const clear=document.getElementById('clear');
let tool='pencil';
let history=[];
ctx.lineCap='round';
ctx.lineWidth=size.value;
ctx.strokeStyle=color.value;
function saveHistory(){
    history.push(ctx.getImageData(0,0,canvas.width,canvas.height));
}
saveHistory(); 
function* canvasState(onDraw=()=>{}, onIdle=()=>{}){
    let state='idle';
    while (true) {
        const event=yield;
        if(event.type==='mousedown' && state==='idle') {
            if(tool==='stamp'){
                const s=Number(size.value)*3;
                ctx.globalCompositeOperation='source-over';
                ctx.fillStyle=color.value;
                ctx.fillText('♥',event.offsetX-s/3,event.offsetY+s/3); //i use ai for creating formula for drawing heart
                saveHistory();
                continue;
            }
            state='draw';
            ctx.beginPath();
            ctx.moveTo(event.offsetX,event.offsetY);} 
        else if(event.type==='mouseup' && state==='draw') {
            state='idle';
            onIdle();
            saveHistory();} 
        else if(event.type==='mouseleave' && state==='draw') {
            state='idle';
            onIdle();
            saveHistory();}
        else if(event.type==='mousemove' && state=='idle') {
            onIdle(event.offsetX,event.offsetY);} 
        else if(event.type==='mousemove' && state==='draw') {
            onDraw(event.offsetX,event.offsetY);}
    }
}
const prev={
    x:undefined,
    y:undefined
}
const state=canvasState((x,y)=>{
    ctx.beginPath();
    if(prev.x!==undefined&&prev.y!==undefined){
        ctx.moveTo(prev.x,prev.y)
    }
    ctx.lineTo(x,y)
    prev.x=x
    prev.y=y
    if (tool==='eraser'){
        ctx.strokeStyle='white';
    } else{
        ctx.strokeStyle=color.value;
    }
    ctx.lineWidth=size.value;
    ctx.lineCap='round';
    ctx.stroke()
    ctx.closePath();
}, (x,y)=>{
    prev.x=undefined
    prev.y=undefined
});
state.next();
canvas.addEventListener('mousedown',(e)=>{state.next(e)});
canvas.addEventListener('mouseup',(e)=>{state.next(e)});
canvas.addEventListener('mousemove',(e)=>{state.next(e)});
canvas.addEventListener('mouseleave',(e)=>{state.next(e)});
pencil.addEventListener('click',()=>tool='pencil');
eraser.addEventListener('click',()=>tool='eraser');
stamp.addEventListener('click',()=>tool='stamp');
size.addEventListener('input',(e)=>{
    ctx.lineWidth=e.target.value;
});
color.addEventListener('input',(e)=>{
    ctx.strokeStyle=e.target.value;
});
undo.addEventListener('click',()=>{
    if (history.length>1){
        history.pop();
        ctx.putImageData(history[history.length-1],0,0);
    }
});
clear.addEventListener('click',()=>{
    ctx.clearRect(0,0,canvas.width,canvas.height);
    saveHistory();
});

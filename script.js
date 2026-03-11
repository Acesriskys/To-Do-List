let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let xp = 0;
let level = 1;
let streak = 0;

function save(){
localStorage.setItem("tasks",JSON.stringify(tasks));
}

function addTask(){

let text=document.getElementById("taskInput").value;
let category=document.getElementById("category").value;
let priority=document.getElementById("priority").value;
let date=document.getElementById("dueDate").value;

if(!text.trim()) return;

tasks.push({
text,
category,
priority,
date,
status:"todo",
done:false,
completedDate:null
});

document.getElementById("taskInput").value="";

save();
render();

}

function render(){

renderList();
renderKanban();
renderChart();
updateAnalytics();

}

function renderList(){

let list=document.getElementById("taskList");
let search=document.getElementById("search").value.toLowerCase();

list.innerHTML="";

tasks
.filter(t=>t.text.toLowerCase().includes(search))
.forEach((task,index)=>{

let li=document.createElement("li");

li.classList.add("priority-"+task.priority);

if(task.done) li.classList.add("completed");

li.innerHTML=`

<div onclick="toggleTask(${index})">
<strong>${task.text}</strong>
</div>
<button onclick="deleteTask(${index})">✕</button>
`;list.appendChild(li);

});

}

function toggleTask(i){

tasks[i].done=!tasks[i].done;

if(tasks[i].done){

tasks[i].status="done";
tasks[i].completedDate=new Date().toISOString();

xp+=10;

if(xp>=100){
xp=0;
level++;
}

streak++;

document.getElementById("xp").textContent=xp;
document.getElementById("level").textContent=level;
document.getElementById("streak").textContent=streak+" days";

}

save();
render();

}

function deleteTask(i){

tasks.splice(i,1);
save();
render();

}

function updateAnalytics(){

let total = tasks.length;
let completed = tasks.filter(t=>t.done).length;
let pending = total - completed;

document.getElementById("totalTasks").textContent = total;
document.getElementById("completedTasks").textContent = completed;
document.getElementById("pendingTasks").textContent = pending;

}

function renderKanban(){

let todo=document.getElementById("todoColumn");
let progress=document.getElementById("progressColumn");
let done=document.getElementById("doneColumn");

todo.innerHTML="";
progress.innerHTML="";
done.innerHTML="";

tasks.forEach((task,index)=>{

let card=document.createElement("div");

card.className="task-card";
card.draggable=true;
card.textContent=task.text;

card.addEventListener("dragstart",e=>{
e.dataTransfer.setData("index",index);
});

if(task.status==="todo") todo.appendChild(card);
if(task.status==="progress") progress.appendChild(card);
if(task.status==="done") done.appendChild(card);

});

document.querySelectorAll(".task-column").forEach(col=>{

col.addEventListener("dragover",e=>e.preventDefault());

col.addEventListener("drop",e=>{

let index=e.dataTransfer.getData("index");
let status=col.parentElement.dataset.status;

tasks[index].status=status;

if(status==="done"){
tasks[index].done=true;
tasks[index].completedDate=new Date().toISOString();
}

save();
render();

});

});

}

function renderChart(){

let ctx=document.getElementById("productivityChart");

let days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
let counts=[0,0,0,0,0,0,0];

tasks.forEach(t=>{
if(t.completedDate){
let d=new Date(t.completedDate).getDay();
counts[d]++;
}
});

if(window.chart) window.chart.destroy();

window.chart=new Chart(ctx,{
type:"bar",
data:{
labels:days,
datasets:[{
label:"Tasks Completed",
data:counts
}]
}
});

}

function showSection(section){

document.getElementById("tasksSection").style.display="none";
document.getElementById("analyticsSection").style.display="none";
document.getElementById("kanbanSection").style.display="none";
document.getElementById("gamificationSection").style.display="none";

if(section==="tasks")
document.getElementById("tasksSection").style.display="block";

if(section==="analytics")
document.getElementById("analyticsSection").style.display="block";

if(section==="kanban")
document.getElementById("kanbanSection").style.display="block";

if(section==="gamification")
document.getElementById("gamificationSection").style.display="block";

}

showSection("tasks");
render();

let pdfChart,histChart;

function draw(){
const dist=document.getElementById('dist').value;
const mean=+document.getElementById('mean').value;
const sigma=+document.getElementById('sigma').value;
const scale=+document.getElementById('scale').value;
let x=[],y=[];
for(let i=0;i<=100;i++){
x.push(i);
let v=0;
if(dist==='Normal') v=Math.exp(-((i-mean)**2)/(2*sigma*sigma))*scale;
else if(dist==='Uniform') v=scale;
else if(dist==='Triangular'){ v=i<=mean?i/mean:(100-i)/(100-mean); v*=scale; }
else v=(i/100)*scale;
y.push(v);
}
if(pdfChart) pdfChart.destroy();
pdfChart=new Chart(document.getElementById('pdfChart'),{
type:'line',
data:{labels:x,datasets:[{label:dist,data:y}]},
options:{responsive:true}
});
}

function resetZoom(){ if(pdfChart) pdfChart.resetZoom?.(); if(histChart) histChart.resetZoom?.(); }

function loadFile(){
const file=document.getElementById('fileInput').files[0];
if(!file){ alert('Selecciona un archivo Excel'); return; }

const reader=new FileReader();
reader.onload=e=>{
try{
const wb=XLSX.read(e.target.result,{type:'binary'});
const sheet=wb.Sheets[wb.SheetNames[0]];
const data=XLSX.utils.sheet_to_json(sheet,{header:1});

const nums=[];
for(const row of data){
 for(const cell of row){
   const n=parseFloat(cell);
   if(!isNaN(n) && isFinite(n)) nums.push(n);
 }
}

if(nums.length===0){
 document.getElementById('results').innerHTML='No se encontraron datos numéricos.';
 return;
}

const mean=nums.reduce((a,b)=>a+b,0)/nums.length;
document.getElementById('results').innerHTML=`Count:${nums.length}<br>Mean:${mean.toFixed(2)}<br>Min:${Math.min(...nums)}<br>Max:${Math.max(...nums)}`;
drawHistogram(nums);
}catch(err){
document.getElementById('results').innerHTML='Error: '+err.message;
}
};
reader.readAsBinaryString(file);
}

function drawHistogram(nums){
const bins=12;
const min=Math.min(...nums), max=Math.max(...nums);
const width=(max-min||1)/bins;
const counts=new Array(bins).fill(0);
nums.forEach(v=>{
 let i=Math.floor((v-min)/width);
 if(i<0)i=0;
 if(i>=bins)i=bins-1;
 counts[i]++;
});
if(histChart) histChart.destroy();
histChart=new Chart(document.getElementById('histChart'),{
type:'bar',
data:{labels:counts.map((_,i)=>(min+i*width).toFixed(1)),datasets:[{label:'Frequency',data:counts}]},
options:{responsive:true}
});
}

async function createPDF(){
const {jsPDF}=window.jspdf;
const pdf=new jsPDF();
pdf.text('Interactive Statistical Report',10,10);
pdf.addImage(document.getElementById('pdfChart').toDataURL(),'PNG',10,20,180,80);
pdf.save('Report.pdf');
}

draw();
drawHistogram([12,18,22,25,28,30,35,38,40,42,45,50,52,55,58,60,63,65,68,70,72,75,80,85]);

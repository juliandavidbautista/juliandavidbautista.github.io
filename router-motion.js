// Planar model from the report, pp. 159–163. Distances are in millimetres.
const corners = [[-25,-88.21],[25,-88.21],[25,-38.21],[-25,-38.21],[-25,-88.21]];
function configuration(t) {
  const side = Math.min(3, Math.floor(t/10));
  const u = (t-side*10)/10;
  const fraction = u**3*(10-15*u+6*u*u);
  const [x,y] = corners[side].map((v,i)=>v+(corners[side+1][i]-v)*fraction);
  const carriageY = guideX => y+Math.sqrt(276**2-(x-guideX)**2);
  return {x,y,left:carriageY(-250),right:carriageY(250),side};
}
const byId = id => document.getElementById(id);
const scene = byId('machine'), ctx = scene.getContext('2d');
const position = byId('position'), stage = byId('stage');
const explanations = [
  'The base sets the reference frame. The guide centres are 500 mm apart. Each carriage can travel 300 mm along its guide.',
  'Each motor turns an SFU1204 screw. One revolution advances its carriage 4 mm. Watch the two carriage strokes change independently.',
  'A 276 mm link runs from each carriage pivot to the common table pivot. The joint angles change while the distance between pins stays constant.',
  'The 100 × 100 mm table translates with the common pivot. Its orientation stays fixed. The tool stays at the crosshair while the workpiece moves underneath.'
];
const viewButtons=document.querySelectorAll('[data-view]');
let currentView='machine';
function setView(value){
  currentView=value;
  for(const button of viewButtons)button.setAttribute('aria-pressed',String(button.dataset.view===value));
}
let updateModel;
let selectedPart='';
const partButtons=document.querySelectorAll('[data-part]');
for(const button of partButtons){
  button.onclick=()=>{
    selectedPart=selectedPart===button.dataset.part?'':button.dataset.part;
    for(const item of partButtons)item.setAttribute('aria-pressed',String(item.dataset.part===selectedPart));
    byId('part-description').textContent=selectedPart?button.querySelector('.ds').textContent:'Select a component to locate it on the machine.';
    for(const item of partButtons)item.classList.toggle('sel',item.dataset.part===selectedPart);
    redraw();
  };
}
function redraw() {
  const solid=byId('solid'), exploded=currentView==='assembly', machineMode=currentView==='machine'||exploded;
  solid.hidden=!machineMode;scene.hidden=machineMode;
  byId('parts-control').hidden=machineMode;byId('height-control').hidden=!machineMode;
  byId('part-inspector').hidden=!machineMode;
  byId('height-control').hidden=!machineMode || exploded;
  byId('labels').hidden=!machineMode || byId('show-labels').getAttribute('aria-pressed') !== 'true';
  byId('show-labels').hidden=!machineMode;
  position.max=exploded?16:machineMode?46:40;
  if(machineMode){
    try{if(!updateModel)updateModel=createRouterModel(solid);}
    catch(error){setView('top');redraw();byId('guide').textContent='3D rendering is unavailable in this browser. The top view shows the same XY trajectory.';return;}
    const elapsed=Number(position.value),target=Number(byId('height').value);
    if(exploded){
      const spread=1 - elapsed / Number(position.max);
      updateModel(configuration(0),45,0,true,selectedPart,spread);
      byId('values').textContent=elapsed.toFixed(1)+' s / 16 s';
      byId('guide').textContent=elapsed===0?'Parts laid out':elapsed<16?'Assembling the router':'Machine assembled';
      return;
    }
    const progress=Math.min(1,elapsed/3,(46-elapsed)/3);
    const lift=45+(target-45)*progress;
    const q=configuration(Math.min(40,Math.max(0,elapsed-3)));
    updateModel(q,lift,elapsed,false,selectedPart,0);
    byId('height-value').textContent=target+' mm';
    byId('values').textContent='Time '+elapsed.toFixed(1)+' s · Z '+lift.toFixed(1)+' mm · Table ('+q.x.toFixed(1)+', '+q.y.toFixed(1)+') mm';
    byId('guide').textContent=elapsed<3?'Approach · The Z slide lowers the tool while the table holds its starting position.':elapsed<=43?'XY cycle · The tool holds its height while the two carriages move the table.':'Retract · The table holds position while the Z slide raises the tool.';
    return;
  }
  const t = Number(position.value), q = configuration(t);
  const level = Number(stage.value);
  const w=scene.clientWidth,h=scene.clientHeight,dpr=Math.min(2,devicePixelRatio || 1);
  if (!w || !h) return;
  if(scene.width!==Math.round(w*dpr)||scene.height!==Math.round(h*dpr)){
    scene.width=Math.round(w*dpr);scene.height=Math.round(h*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const k=Math.min((w-30)/720,(h-22)/570);
  const project=([x,y])=>[w/2+k*x,h/2-k*y];
  function path(points,color,width=2,fill=''){
    ctx.beginPath();points.map(project).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
  }
  function plate(x,y,z,dx,dy,color,fill){
    path([[x-dx/2,y-dy/2,z],[x+dx/2,y-dy/2,z],[x+dx/2,y+dy/2,z],[x-dx/2,y+dy/2,z]],color,2,fill);
  }
  function pin(point,color) {const [x,y]=project(point);ctx.beginPath();ctx.arc(x,y,Math.max(3,5*k),0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
  plate(0,0,0,676,526,'#8d9f90','#27362d');
  for(let x=-300;x<=300;x+=50)path([[x,-250],[x,250]],'#37483d',1);
  for(let y=-250;y<=250;y+=50)path([[-325,y],[325,y]],'#37483d',1);
  for(const [x,cy] of [[-250,q.left],[250,q.right]]){
    for(const dx of [-14,14])path([[x+dx,-150,8],[x+dx,150,8]],'#a8b1ab',3);
    path([[x,-162,10],[x,177,10]],'#abb4aa',3);
    plate(x,185,10,40,42,'#9aa79a','#48564e');
    if(level>=1){
      for(let y=-149+((cy+150)%4);y<151;y+=4)path([[x-2,y,10],[x+2,y+2,10]],'#66786e',1);
      plate(x,cy,15,39,33,'#ffc28c','#96643a');
    }
    if(level>=2){
      path([[x,cy,18],[q.x,q.y,18]],'#e9ab73',Math.max(4,11*k));
      pin([x,cy,19],'#fff0cf');
    }
  }
  if(level>=2)pin([q.x,q.y,19],'#fff0cf');
  if(level===3){
    plate(q.x,q.y,25,100,100,'#b6d0c6','#577267');
    // Past tool positions expressed in the current workpiece frame.
    const track=[];
    for(let j=0;j<=q.side;j++)track.push([q.x+6.28-corners[j][0],q.y-63.21-corners[j][1],26]);
    track.push([6.28,-63.21,26]);path(track,'#ffce87',2);

    path([[-3.72,-63.21,26],[16.28,-63.21,26]],'#fff',1.5);
    path([[6.28,-73.21,26],[6.28,-53.21,26]],'#fff',1.5);
  }
  byId('values').textContent='Time '+t.toFixed(1)+' s   ·   Left '+(q.left+150).toFixed(1)+' mm   ·   Right '+(q.right+150).toFixed(1)+' mm   ·   Table ('+q.x.toFixed(1)+', '+q.y.toFixed(1)+') mm';
  byId('guide').textContent=explanations[level];
}
let frame=0,started=0;
function stop(){cancelAnimationFrame(frame);frame=0;byId('play').textContent='Play';}
function tick(now){
  const seconds=Math.min(Number(position.max),(now-started)/1000);
  position.value=seconds;redraw();
  if(seconds>=Number(position.max))stop();else frame=requestAnimationFrame(tick);
}
byId('play').onclick=()=>{
  if(frame){stop();return;}
  if(Number(position.value)>=Number(position.max))position.value=0;
  started=performance.now()-Number(position.value)*1000;
  byId('play').textContent='Pause';frame=requestAnimationFrame(tick);
};
position.oninput=()=>{stop();redraw();};
stage.onchange=redraw;
byId('height').oninput=redraw;
byId('show-labels').onclick = event => {
  const button = event.currentTarget;
  button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
  redraw();
};
for(const button of viewButtons){
  button.onclick=()=>{
    if(byId('electric-bay').checked)byId('electric-bay').click();
    stop();
    position.value=0;
    setView(button.dataset.view);
    redraw();
    if(currentView==='assembly' && !matchMedia('(prefers-reduced-motion: reduce)').matches)byId('play').click();
  };
}
byId('reset').onclick=()=>{stop();position.value=0;redraw();};
new ResizeObserver(redraw).observe(scene);
redraw();

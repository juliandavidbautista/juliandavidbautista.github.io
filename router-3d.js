/* Coordinates in this scene are X, height above the deck, and minus planar Y. */
function createRouterModel(canvas) {
  const renderer = new THREE.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.88;
  const world = new THREE.Scene();
  world.background = new THREE.Color(0x404843);
  const camera = new THREE.PerspectiveCamera(37,1,1,5000);
  const orbit = new THREE.OrbitControls(camera,canvas);
  orbit.target.set(0,165,0);
  camera.position.set(800,440,-1130);
  orbit.minDistance=300;orbit.maxDistance=2300;
  orbit.update();
  world.add(new THREE.HemisphereLight(0xffffff,0x708475,1.5));
  const sun=new THREE.DirectionalLight(0xffecd7,1.25);
  sun.position.set(-450,850,500);world.add(sun);
  const steel=0x87938c, dark=0x35423c, chrome=0xcbd4d2, drive=0x262d2b;
  let assemblyRoot=world;
  function mesh(geometry,color,x,h,z,parent=assemblyRoot){
    const part=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,metalness:.32,roughness:.44}));
    part.position.set(x,h,z);parent.add(part);return part;
  }
  function box(x,h,z,w,height,d,color,parent){
    return mesh(new THREE.BoxGeometry(w,height,d),color,x,h,z,parent);
  }
  function cylinder(x,h,z,r,height,color,parent){
    return mesh(new THREE.CylinderGeometry(r,r,height,24),color,x,h,z,parent);
  }
  const frameSteel=0x363c3b, aluminium=0xb9c0bf;
  function group(parent=assemblyRoot){
    const assembly=new THREE.Group();parent.add(assembly);return assembly;
  }
  function fastener(x,h,z,axis,parent=assemblyRoot){
    const bolt=mesh(new THREE.CylinderGeometry(3.8,4,3,6),chrome,x,h,z,parent);
    if(axis==='x')bolt.rotation.z=Math.PI/2;
    if(axis==='z')bolt.rotation.x=Math.PI/2;
  }
  function stepper(x,h,z,width,length,horizontal){
    const motor=group();
    motor.position.set(x,h,z);
    motor.rotation.x=horizontal?Math.PI/2:Math.PI;
    box(0,0,0,width,length,width,drive,motor);
    // The flange and shaft are on the drive face only.
    box(0,length/2-4,0,width+1,8,width+1,aluminium,motor);
    for(const i of [-1,1])for(const j of [-1,1])
      fastener(i*width*.4,length/2+1,j*width*.4,'y',motor);
    cylinder(0,length/2+2.5,0,width*.38,5,steel,motor);
    cylinder(0,length/2+12,0,width*.08,20,chrome,motor);
  }
  const deck=box(0,-2,0,676,4,526,steel);
  for(const x of [-325,325]){
    for(const h of [-142,-17])box(x,h,0,25.4,25.4,526,frameSteel);
    for(const z of [-250,250])box(x,-80,z,25.4,130,25.4,frameSteel);

  }
  for(const z of [-250,250])for(const h of [-142,-17])
    box(0,h,z,650,25.4,25.4,frameSteel);
  box(0,-129,0,650,3,500,aluminium);
  // Align the XY motor drive faces with the fixed deck edge.
  const upper=group();
  upper.position.z=-526/2-(-270+110/2);
  assemblyRoot=upper;
  for(const x of [-325,325])box(x,202,113,20,684,20,frameSteel);
  box(0,538,113,670,20,20,frameSteel);
  box(0,352,113,670,20,20,frameSteel);
  // Twin guide rods, Z lead screw and the moving tool clamp plate.
  const guideXs=[6.28-94.5,6.28+94.5];
  box(6.28,119,105,225,6,40,aluminium);
  box(6.28,365,105,225,6,52,aluminium);
  for(const x of guideXs){
    cylinder(x,242,96,6,270,chrome);
    for(const h of [113,125,359,371])
      mesh(new THREE.CylinderGeometry(10,10,6,6),steel,x,h,96);
  }
  box(6.28,130,101,30,16,24,steel);
  cylinder(6.28,256,101,4,258,steel);
  // A single rear web carries the upper shelf and leaves the coupling visible.
  box(6.28,385,132,72,38,4,aluminium);
  box(6.28,370,124,72,4,20,aluminium);
  for(const dx of [-25,25])fastener(6.28+dx,373,122,'y');
  box(6.28,405,101,72,6,68,aluminium);
  stepper(6.28,440.5,101,56.4,65,false);
  for(const dx of [-23.5,23.5])for(const dz of [-23.5,23.5])
    fastener(6.28+dx,401,101+dz,'y');
  cylinder(6.28,385,101,10,24,aluminium);
  for(const h of [377,393])cylinder(6.28,h,101,10.4,2,dark);
  const head=group();
  box(6.28,111,89,240,150,6,aluminium,head);
  box(6.28,113,99,28,26,18,steel,head);
  for(const x of guideXs)cylinder(x,113,96,10,48,steel,head);
  cylinder(6.28,94,63.21,18,102,drive,head);
  cylinder(6.28,145,63.21,15,15,dark,head);
  for(const h of [65,124]){
    cylinder(6.28,h,63.21,20,8,aluminium,head);
    box(6.28,h,75,58,8,20,aluminium,head);
    for(const x of [-19,32])fastener(x,h+5,76,'y',head);
  }
  box(6.28,99,46,9,16,4,0x296bb0,head);
  cylinder(6.28,33,63.21,11,24,chrome,head);
  const bit=mesh(new THREE.ConeGeometry(4,21,5),chrome,6.28,10.5,63.21,head);
  bit.rotation.z=Math.PI;
  const table=group();
  box(0,0,0,150,5,100,aluminium,table);
  for(const x of [-73,73])box(x,9,0,4,18,100,aluminium,table);
  box(0,10,0,140,15,94,0xcaa16c,table);
  for(const x of [-62,62])for(const z of [-39,39])fastener(x,17,z,'y',table);
  const pivot=cylinder(0,65,0,11,36,chrome);
  const chains=[-250,250].map(x=>{
    // Closed outer frame and bolted saddle under each motor housing.
    for(const dx of [-52,52]){
      for(const h of [-142,-13])box(x+dx,h,-277,18,18,148,frameSteel);
      box(x+dx,-77,-342,18,130,18,frameSteel);
    }
    for(const h of [-142,-13])box(x,h,-342,104,18,18,frameSteel);
    box(x,-1,-281,122,6,132,steel);
    for(const dx of [-50,50])for(const z of [-226,-335])
      fastener(x+dx,3,z,'y');
    box(x,46,-211,93,94,6,aluminium);
    stepper(x,48,-270,86,110,true);
    cylinder(x,48,-190,11,26,aluminium).rotation.x=Math.PI/2;
    for(const dx of [-25,25])cylinder(x+dx,48,0,5,350,chrome).rotation.x=Math.PI/2;
    cylinder(x,48,0,6,358,steel).rotation.x=Math.PI/2;
    for(const z of [-168,168]){
      box(x,27,z,85,54,10,aluminium);
      cylinder(x,48,z,13,15,drive).rotation.x=Math.PI/2;
    }
    const carriage=box(x,48,0,74,31,48,aluminium);
    const pin=cylinder(x,69,0,10,28,chrome);
    const link=box(0,74,0,20,12,276,steel);
    return {x,carriage,pin,link};
  });
  assemblyRoot=world;
  // Electrical bay: power supplies, three drive channels and the Mega terminal shield.
  function moduleWithFins(x,z,w,h,d,color){
    box(x,-126+h/2,z,w,h,d,color);
    for(let y=6;y<h;y+=7)box(x,-126+y,z,w+4,2,d+3,color);
    box(x,-124+h,z+d*.3,w*.78,6,10,0x52945b);
  }
  for(const x of [-208,-64])moduleWithFins(x,120,116,64,85,0x156e9a);
  for(const x of [-217,-88])moduleWithFins(x,-88,98,64,74,drive);
  moduleWithFins(39,-86,54,38,60,drive);
  moduleWithFins(151,121,86,49,75,0x4b9ca4);
  box(154,-116,-52,103,7,55,0x257e76);
  box(154,-105,-52,109,4,62,0xaba65c);
  for(const z of [-77,-27])box(154,-99,z,100,9,7,0x559857);
  box(106,-109,-52,14,12,13,chrome);
  // One wedge-shaped enclosure. Its sloping top is the mounting face.
  const rearZ=-deck.geometry.parameters.depth/2;
  const frontZ=upper.position.z-342-9; // outer face of the motor cradle crossbars
  const consoleDepth=rearZ-frontZ;
  const halfWidth=250-52-9-2; // 2 mm clearance to each inner cradle rail
  const frontHeight=-48, bottomHeight=-140;
  const vertices=[
    [-halfWidth,0,rearZ],[halfWidth,0,rearZ],
    [halfWidth,frontHeight,frontZ],[-halfWidth,frontHeight,frontZ],
    [-halfWidth,bottomHeight,rearZ],[halfWidth,bottomHeight,rearZ],
    [halfWidth,bottomHeight,frontZ],[-halfWidth,bottomHeight,frontZ]
  ];
  const faces=[[0,1,2,3],[3,2,6,7],[1,0,4,5],[0,3,7,4],[2,1,5,6],[7,6,5,4]];
  const housing=new THREE.BufferGeometry(),positions=[];
  faces.forEach(([a,b,c,d],i)=>{
    for(const v of [a,b,c,a,c,d])positions.push(...vertices[v]);
    housing.addGroup(i*6,6,i===0?0:1);
  });
  housing.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  housing.computeVertexNormals();
  world.add(new THREE.Mesh(housing,[aluminium,frameSteel].map(color=>
    new THREE.MeshStandardMaterial({color,metalness:.32,roughness:.44}))));
  const panel=group();
  panel.position.set(0,frontHeight/2,(rearZ+frontZ)/2);
  panel.rotation.x=Math.atan2(frontHeight,consoleDepth);
  for(const [x,r,color] of [[108,15,0x179751],[0,15,0xad3533],[-108,23,0xdf302b]]){
    cylinder(x,3.5,0,r+3,7,drive,panel);
    cylinder(x,11.5,0,r,9,color,panel);
  }
  // Fresnel sheen keeps the clear lower guards readable from grazing angles.
  const guards=group();
  const glazing=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.);float band=smoothstep(.76,.99,abs(dot(reflect(-normalize(v),normalize(n)),normalize(vec3(.5,.9,.3)))));gl_FragColor=vec4(vec3(.74,.87,.89),.09+.30*f+.18*band);}'
  });
  function sheet(x,z,width,angle){
    const side=group(guards);side.position.set(x,-79,z);side.rotation.y=angle;
    const plate=new THREE.Mesh(new THREE.BoxGeometry(width,145,2.5),glazing);side.add(plate);
    for(const cx of [-width/2+12,0,width/2-12])for(const cy of [-60,60])
      fastener(cx,cy,2.8,'z',side);
  }
  sheet(0,264,676,0);sheet(-339,0,526,-Math.PI/2);sheet(339,0,526,Math.PI/2);
  const inspect=document.getElementById('electric-bay');
  function setInspection(){
    guards.visible=deck.visible=!inspect.checked;
    if(inspect.checked){camera.position.set(530,415,-690);orbit.target.set(0,-95,0);}
    else{camera.position.set(800,440,-1130);orbit.target.set(0,165,0);}
    orbit.update();paint();
  }
  inspect.addEventListener('change',setInspection);
  function paint(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(renderer.domElement.width!==Math.floor(w*renderer.getPixelRatio()) || renderer.domElement.height!==Math.floor(h*renderer.getPixelRatio())) renderer.setSize(w,h,false);camera.aspect=w/h;camera.zoom=.85*Math.min(1,w/h);camera.updateProjectionMatrix();
    renderer.render(world,camera);
  }
  orbit.addEventListener('change',paint);
  new ResizeObserver(paint).observe(canvas);
  return function update(q,lift,phase){
    table.position.set(q.x,88,-q.y);pivot.position.set(q.x,75,-q.y);
    head.position.y=105.5+lift;bit.rotation.y=phase*14;
    for(const [i,c] of chains.entries()){
      const y=i?q.right:q.left;
      c.carriage.position.z=c.pin.position.z=-y;
      c.link.position.set((q.x+c.x)/2,70+i*12,-(q.y+y)/2);
      c.link.rotation.y=Math.atan2(q.x-c.x,y-q.y);
    }
    paint();
  };
}

"use strict";
const $=id=>document.getElementById(id);
const canvas=$("view"), ctx=canvas.getContext("2d");
const W=canvas.width/2,H=canvas.height/2;
ctx.scale(2,2);
function range(id, title, min, max, value, unit="°") {
  $(id).innerHTML='<label for="'+id+'Val">'+title+' <output></output></label>'+
    '<input type="range" min="'+min+'" max="'+max+'" value="'+value+'" id="'+id+'Val">';
  const input=$(id+"Val");
  input.oninput=()=>draw();
  input.show=()=>$(id).querySelector('output').textContent=input.value+unit;
  return input;
}
function camera(az,el) {
  const a=az*pi/180,e=el*pi/180;
  const [sa,ca,se,ce]=[Math.sin(a),Math.cos(a),Math.sin(e),Math.cos(e)];
  return ([x,y,z])=>[ca*x-sa*z,ce*y-se*(sa*x+ca*z),se*y+ce*(sa*x+ca*z)];
}
function drag(az,el) {
  let prev;
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId); prev=[e.clientX,e.clientY];
  };
  canvas.onpointermove=e=>{
    if(!prev)return;
    az.value=+az.value+(e.clientX-prev[0])*0.5;
    el.value=+el.value+(e.clientY-prev[1])*0.5;
    prev=[e.clientX,e.clientY];draw();
  };
  canvas.onlostpointercapture=()=>prev=null;
}
function render(mesh,az,el,edges,scale=1) {
  const rotate=camera(az,el);
  const pts=mesh.v.map(([x,y,z])=>rotate([x,y*scale,z]));
  const limits=[0,1].map(k=>{
    const a=pts.map(p=>p[k]);
    return [a.reduce((x,y)=>Math.min(x,y),Infinity),a.reduce((x,y)=>Math.max(x,y),-Infinity)];
  });
  const [[l,r],[b,t]]=limits;
  const zoom=Math.min(W*.87/(r-l||1),H*.84/(t-b||1));
  const xy=pts.map(([x,y])=>[W/2+(x-(r+l)/2)*zoom,H/2-(y-(b+t)/2)*zoom]);
  ctx.clearRect(0,0,W,H);
  const faces=mesh.f.map((f,i)=>({f,i,z:f.reduce((s,j)=>s+pts[j][2],0)/f.length}));
  faces.sort((a,b)=>a.z-b.z);
  ctx.lineJoin="round";
  for (const {f,i} of faces) {
    ctx.beginPath();ctx.moveTo(...xy[f[0]]);
    for (const j of f.slice(1)) ctx.lineTo(...xy[j]);
    ctx.closePath();
    if(mesh.materials && mesh.materials[i]) {
      ctx.fillStyle=colorRGB(mesh.colors.get(mesh.materials[i]));
    } else {
      const [a,b,c]=f.slice(0,3).map(j=>pts[j]);
      const u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k]);
      const [nx,ny,nz]=[0,1,2].map(k=>u[(k+1)%3]*v[(k+2)%3]-u[(k+2)%3]*v[(k+1)%3]);
      const br=Math.abs((-.4*nx+.5*ny+.72*nz)/(Math.hypot(nx,ny,nz)||1));
      ctx.fillStyle="hsl(180 43% "+(47+36*br)+"%)";
    }
    ctx.fill();
    ctx.strokeStyle=edges?"#163f53":ctx.fillStyle;
    ctx.lineWidth=edges?(faces.length>100?.65:2):.5;
    ctx.stroke();
  }
}

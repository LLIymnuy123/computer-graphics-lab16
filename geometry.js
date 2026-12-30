"use strict";
const pi = Math.PI;
function octahedron() {
  const v=[[1,0,0],[0,0,-1],[-1,0,0],[0,0,1],[0,1,0],[0,-1,0]];
  const f=[];
  for(let i=0;i<4;i++) f.push([4,i,(i+1)%4]);
  for(let i=0;i<4;i++) f.push([5,(i+1)%4,i]);
  return {name:"octahedron",v,f};
}
function toOBJ({name, v, f}) {
  const lines = ["o " + name];
  for (const p of v)
    lines.push("v " + p.join(" "));
  for (const face of f) {
    const ids = face.map(i => i + 1);
    lines.push("f " + ids.join(" "));
  }
  return lines.join("\n") + "\n";
}
const mtlText = "newmtl Ocean\nKd 0.025 0.25 0.47\n\nnewmtl Amber\nKd 0.95 0.29 0.045\n";
function paint(obj) {
  const names=["Ocean","Amber","Ocean","Amber","Amber","Ocean","Amber","Ocean"];
  let i=0;
  return "mtllib octahedron.mtl\n"+obj.replace(/^f /gm,()=>"usemtl "+names[i++]+"\nf ");
}

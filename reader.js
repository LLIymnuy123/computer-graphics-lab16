"use strict";
function lines(text) {
  return text.split(/\r?\n/).map(s => s.split("#")[0].trim())
    .filter(Boolean).map(s => s.split(/\s+/));
}
function readMTL(text) {
  const colors = new Map();
  let name;
  for (const [cmd, ...args] of lines(text)) {
    if (cmd === "newmtl") name = args.join(" ");
    if (cmd === "Kd" && name) {
      const rgb = args.map(Number);
      if (rgb.length !== 3 || !rgb.every(Number.isFinite))
        throw Error("Неверное значение Kd");
      colors.set(name, rgb);
    }
  }
  return colors;
}
function readOBJ(text, files) {
  const v = [], f = [], materials = [];
  let colors = new Map(), active = null, library = "", name = "";
  for (const [cmd, ...args] of lines(text)) {
    if (cmd === "o") name = args.join(" ");
    if (cmd === "mtllib") {
      library = args.join(" ").split(/[\\/]/).pop();
      if (!files.has(library)) throw Error("Выберите также " + library);
      colors = readMTL(files.get(library));
    }
    if (cmd === "v") {
      const xyz = args.slice(0, 3).map(Number);
      if (xyz.length < 3 || !xyz.every(Number.isFinite))
        throw Error("Неверные координаты вершины");
      v.push(xyz);
    }
    if (cmd === "usemtl") active = args.join(" ");
    if (cmd === "f") {
      if (active && !colors.has(active))
        throw Error("Не задан Kd для " + active);
      const face = args.map(t => {
        const i = Number(t.split("/")[0]);
        return i > 0 ? i - 1 : v.length + i;
      });
      if (face.length < 3 || face.some(i => !Number.isInteger(i) || !v[i]))
        throw Error("Неверная грань");
      f.push(face);
      materials.push(active);
    }
  }
  if (!f.length) throw Error("В файле нет граней");
  return {name, v, f, materials, colors, library};
}
function colorRGB(rgb) {
  // Линейные коэффициенты Kd преобразуются в экранные компоненты sRGB.
  function channel(x) {
    x=Math.max(0,Math.min(x,1));
    return Math.round(255*(x<=0.0031308 ? 12.92*x : 1.055*x**(1/2.4)-0.055));
  }
  return "rgb("+rgb.map(channel).join(",")+")";
}

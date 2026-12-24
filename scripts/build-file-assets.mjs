import fs from "node:fs";
import path from "node:path";
const roots = ["models", "assets"];
const allowed = new Set([".glb",".gltf",".bin",".obj",".mtl",".png",".jpg",".jpeg",".webp"]);
const files = [];
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const item of fs.readdirSync(dir, {withFileTypes:true})) {
    const full = path.join(dir,item.name);
    if (item.isDirectory()) walk(full);
    else if (allowed.has(path.extname(item.name).toLowerCase())) files.push(full.replaceAll(path.sep,"/"));
  }
}
for (const root of roots) walk(root);
const mime = {".glb":"model/gltf-binary",".gltf":"model/gltf+json",".bin":"application/octet-stream",".obj":"text/plain",".mtl":"text/plain",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp"};
const assets = {};
let total = 0;
for (const file of files.sort()) {
  const ext = path.extname(file).toLowerCase();
  const data = fs.readFileSync(file);
  total += data.length;
  assets["./"+file] = "data:"+(mime[ext]||"application/octet-stream")+";base64,"+data.toString("base64");
}
fs.writeFileSync("file-assets.js", "window.DEADZONE_FILE_ASSETS = "+JSON.stringify(assets)+";\\n");
console.log("Embedded "+files.length+" game assets ("+(total/1024/1024).toFixed(1)+" MB source data).");

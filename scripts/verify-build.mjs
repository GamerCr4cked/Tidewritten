import { readdir,access,readFile } from "node:fs/promises";
import { resolve,join } from "node:path";
import matter from "gray-matter";
const source=resolve("src/content/editions"),dist=resolve("dist"),errors=[],files=[];
async function walk(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const full=join(dir,entry.name);if(entry.isDirectory())await walk(full);else if(entry.isFile()&&entry.name.endsWith(".html"))files.push(full)}}
const exists=async path=>{try{await access(path);return true}catch{return false}};
await walk(source);
for(const file of files){const data=matter(await readFile(file,"utf8")).data;const route=String(data.permalink||"").replace(/^\//,"");const output=resolve(dist,route,"index.html");if(!(await exists(output)))errors.push("Missing generated story route: "+data.permalink);else{const html=await readFile(output,"utf8");const canonical=String(data.translation_of||data.permalink);if(!html.includes('rel="canonical" href="https://tidewritten.gcr4cked.dpdns.org'+canonical+'"'))errors.push("Incorrect canonical tag for "+data.permalink);if(html.includes("{{")||html.includes("{%"))errors.push("Unresolved Liquid syntax in "+data.permalink)}}
for(const path of ["index.html","home/index.html","library/index.html","bookshelf/index.html","reading-stats/index.html","about/index.html","404.html","sitemap.xml","coming-soon.html","coming-soon/index.html","your-name-epilogue/index.html"]){if(!(await exists(resolve(dist,path))))errors.push("Missing required page: "+path)}
if(errors.length){console.error("Static output verification failed:");for(const error of errors)console.error(" - "+error);process.exitCode=1}else console.log("Static output verification passed: "+files.length+" story editions and all required site routes are present.");
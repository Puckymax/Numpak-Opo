import {build} from 'esbuild'
import {mkdirSync,cpSync,copyFileSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
cpSync('assets','dist/assets',{recursive:true})
for(const name of ['index.html','style.css'])copyFileSync(name,'dist/'+name)
for(const [family,weights] of [['barlow',[500,600,700,800,900]],['barlow-condensed',[600,700,800,900]],['russo-one',[400]]]){
 const path='node_modules/@fontsource/'+family+'/'
 copyFileSync(path+'LICENSE','dist/assets/'+family+'-LICENSE.txt')
 for(const weight of weights){
 const file=family+'-latin-'+weight+'-normal.woff2'
 copyFileSync(path+'files/'+file,'dist/assets/'+file)
 }
}
copyFileSync('node_modules/three/LICENSE','dist/assets/three-LICENSE.txt')
copyFileSync('node_modules/lucide/LICENSE','dist/assets/lucide-LICENSE.txt')
await build({entryPoints:['src/main.js'],bundle:true,outfile:'dist/game.js',minify:true})

import {rmSync,cpSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
for(const dir of ['dist','release'])rmSync(dir,{recursive:true,force:true})
execFileSync('tsc',{stdio:'inherit'})
cpSync('public','dist',{recursive:true})

import {cpSync,mkdirSync,readdirSync,writeFileSync,statSync} from 'node:fs'
import {join} from 'node:path'
import {buildDossier} from './vendor/makefun-game.ts'

const out = process.env.MAKEFUN_OUTPUT_DIR || '/output'
mkdirSync(out,{recursive:true})
const shots = new URL('./screenshots/',import.meta.url)
const files = readdirSync(shots)
if(files.length < 3 || files.length > 4) throw Error('Expected 3 or 4 captures')
for(const file of files){
  const size = statSync(new URL(file,shots)).size
  if(!file.endsWith('.jpg') || !size || size>262144)
    throw Error('Invalid game capture '+file)
}
for(const name of ['game','screenshots']){
  cpSync(new URL('./'+name,import.meta.url),join(out,name),{recursive:true})
}
const dossier = buildDossier(out,{
  text_max_bytes:163840,
  screenshots:{max:4,max_bytes:262144},
  game_max_files:993,
  game_max_bytes:50331648,
  game_path_max_bytes:1000
})
writeFileSync(join(out,'dossier.json'), dossier)

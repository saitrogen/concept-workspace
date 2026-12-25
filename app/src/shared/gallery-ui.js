import {diagrams,diagram} from '../features/explorer/diagrams.js'
import {panels,studies,tools} from './presentation.js'
import {scenes} from '../scenes/registry.js'
const paths={
 search:'M16 16l5 5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 save:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 frame:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5 M7 9h10v6H7z',
 camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
 brush:'M9 14 19 3q3-1 2 2L12 17z M9 14Q5 13 5 17q0 2-3 3 9 3 10-3',
 layers:'M12 3 2 8l10 5 10-5z M2 13l10 5 10-5',
 compare:'M3 5h7v14H3zM14 5h7v14h-7z',
 arrow:'M5 12h14m-6-6 6 6-6 6', close:'M5 5l14 14M5 19 19 5'
}
export const icon=k=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
// A concept without artwork shows how people describe it, so a new record never needs a picture first.
// A mark is an overlay that a page may draw on a sheet photo.
export const picture=({id,name,short,glance,everyday},mark='')=>{
 // The player draws a moving picture here when it comes near the screen.
 if(scenes.has(id))return `<span class="pic scene" data-scene="${id}" role="img" aria-label="${name}. ${glance||short}"></span>`
 if(diagrams.has(id))return diagram(id)
 if(studies.has(id))return `<img class="pic" src="./images/${id}.png" alt="${studies.get(id)}">`
 if(!panels.has(id))return `<span class="pic words">“${everyday[0]}”</span>`
 const {sheet,panel:pos}=panels.get(id)
 return `<span role="img" aria-label="AI illustration of ${name}. ${short}" class="pic" style="background-image:url(./images/${sheet}.png);background-position:${pos%2?'99.6':'0.4'}% ${pos>1?'99.6':'0.4'}%">${mark}</span>`
}

export const tabs=(area,current)=>tools.has(area)?[{id:'explore/'+area,title:'Concepts'},...tools.get(area)].map(({id,title})=>
 `<a href="#${id}"${id===current?' aria-current="page"':''}>${title}</a>`).join(''):''

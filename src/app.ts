import {version} from './version.js'
import {demo} from './demo.js'
import {validate,decimal,type Filters} from './math.js'
import {report,help} from './report.js'
import {el,btn,esc,modal,dialog,icon,notify} from './ui.js'
document.body.dataset.version=version
let base=demo()
let f:Filters={},limit:number|undefined
const names=['Visão geral','Análise de processos','Melhoria contínua','Central de dados','Sobre']
let page=0
const about=`<section class="card prose"><h2>Quality Intelligence · ${version}</h2><p>Portfólio de Matheus Alvim em gestão da qualidade, processos, análise de dados e automação. O objetivo é transformar leituras de usinagem em investigações e ações documentadas por regras transparentes.</p><p>Projeto independente de portfólio profissional. Utiliza como estudo de caso dados de pesquisa disponibilizados pelo NASA Prognostics Data Repository. Não possui vínculo, aprovação ou endosso da NASA ou da UC Berkeley.</p><p>A. Agogino e K. Goebel (2007). BEST Lab, UC Berkeley. Milling Data Set. NASA Prognostics Data Repository, NASA Ames Research Center, Moffett Field, CA.</p><p>A demonstração é sintética. Consulte DATA_SOURCES.md para obter e converter a base de pesquisa localmente.</p>${help}</section>`
function render(){
el('#root').innerHTML=`<aside><div class="brand"><span class="logo"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path fill="white" d="M2 20l4-9h5l-4 9zm7 0L16 5h5l-7 15zm7 0 4-9h5l-4 9z"/></svg></span><strong>Quality Intelligence</strong></div>
<nav aria-label="Principal">${names.map((n,i)=>btn('page'+i,n,['grid','chart','cycle','db','info'][i],page===i?'active':'').replace('<button',page===i?'<button aria-current="page"':'<button')).join('')}</nav>
<div class="foot">${icon('shield')} Processamento local<br>Versão ${version}</div></aside>
<div class="workspace"><header>${btn('menu','Menu','menu','mobile')}<span class="crumb">Painel de qualidade　 /　 <b>${names[page]}</b></span>${btn('guide','Guia rápido','play')}</header>
<main><div class="between heading"><h1 tabindex="-1">${names[page]}</h1>${btn('data',esc(base.name)+' <span class="badge">'+(base.demo?'Dados sintéticos':'CSV local')+'</span>','db','dataset')}</div>
${page<2?report(validate(base.rows),f,page===1,limit):page===4?about:''}</main></div>`
}
function go(i:number){page=i;render();el('h1').focus();window.scrollTo(0,0)}
document.addEventListener('click',e=>{
const a=(e.target as Element).closest('button')?.dataset.act
if(!a)return
if(a.startsWith('page'))go(+a[4])
if(a==='menu')el('aside').classList.toggle('open')
if(a==='analyze')go(1)
if(a==='data')go(3)
if(a==='reset'){f={};render()}
if(a==='clear'){limit=undefined;render()}
if(a==='help')modal('Indicadores',help)
if(a==='close')dialog().close()
if(a==='guide')modal('Guia rápido',`<h3>1. Acompanhe o desgaste</h3><p>O uso de uma ferramenta altera sua superfície de corte. Em Visão geral, escolha um experimento para acompanhar as leituras. Os exemplos iniciais são sintéticos, inspirados no problema estudado pela Milling Wear da UC Berkeley.</p><h3>2. Investigue diferenças</h3><p>Em Análise de processos, filtre condições semelhantes e experimente um limite pessoal. Uma leitura acima dele é um sinal para investigar.</p><h3>3. Organize ações</h3><p>Em Melhoria contínua, registre hipóteses e planeje ações. Na Central de dados, importe um CSV autorizado ou faça um backup local.</p>${btn('close','Entendi','','primary')}`)
})
document.addEventListener('change',e=>{
const target=e.target as HTMLSelectElement
if(target.dataset.filter){f[+target.dataset.filter]=target.value;render();el('#'+target.id).focus()}
})
document.addEventListener('submit',e=>{
e.preventDefault()
if((e.target as Element).id==='boundary'){
const v=el<HTMLInputElement>('#limit').value.trim()
if(v&&isNaN(decimal(v)))return notify('Informe um limite numérico não negativo.')
limit=v?decimal(v):undefined;render()
}
})
render()

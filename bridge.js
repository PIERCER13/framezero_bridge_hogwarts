"use strict"
module.exports = function create({config, catalog, resolve, version, onLeave, adapters={}}) {
  const optional = name => { try { return resolve(name) } catch { return null } }
  const core = optional("hmp-core")
  const mode = config.framework === "auto" ? (core ? "foundations" : "standalone") : config.framework
  const states = new Map()
  onLeave(p=>states.delete(p.id))
  function session(p) {
    if (!states.has(p.id)) states.set(p.id,{items:new Map(),meta:new Map(),spells:new Set()})
    return states.get(p.id)
  }
  function amount(n) {
    if (!Number.isSafeInteger(n)||n<1) throw Error("INVALID_AMOUNT")
    return n
  }
  const standalone = {
    getCharacter:p=>({id:p.id,name:p.nickname}),
    getHouse:p=>p.house??null,
    getMetadata:(p,k)=>session(p).meta.get(k),
    setMetadata:(p,k,v)=>{session(p).meta.set(k,v);return v},
    hasItem:(p,k,n=1)=>(session(p).items.get(k)||0)>=amount(n),
    addItem:(p,k,n=1)=>{
      const items=session(p).items
      items.set(k,amount((items.get(k)||0)+amount(n)))
      return n
    },
    removeItem:(p,k,n=1)=>{
      if(!standalone.hasItem(p,k,n)) return 0
      const items=session(p).items
      items.set(k,items.get(k)-n)
      return n
    },
    listSpells:p=>[...session(p).spells],
    grantSpell:(p,k)=>{const s=session(p).spells;const before=s.size;s.add(k);return before!==s.size},
    revokeSpell:(p,k)=>session(p).spells.delete(k)
  }
  function foundations(){
    if(!core?.characters?.active) throw Error("HMP_CORE_UNAVAILABLE")
    const active=p=>{
      const c=core.characters.active(p)
      if(!c) throw Error("NO_ACTIVE_CHARACTER")
      return c.id
    }
    const methods={getCharacter:p=>core.characters.active(p)}
    if(core.groups?.has) methods.hasGroup=(p,k,g)=>core.groups.has(p,k,g)
    if(core.metadata?.getCharacter&&core.metadata.setCharacter){
      methods.getMetadata=(p,k)=>core.metadata.getCharacter(active(p),k)
      methods.setMetadata=(p,k,v)=>core.metadata.setCharacter(active(p),k,v)
    }
    const inv=optional("hmp-inventory")?.inventory
    for(const name of ["has","add","remove"]) if(inv?.[name])
      methods[name+"Item"]=(p,k,n=1,opts)=>inv[name](p,k,amount(n),opts)
    const grants=optional("hmp-spells")?.grants
    if(grants?.list) methods.listSpells=p=>grants.list(p)
    if(grants?.grant) methods.grantSpell=(p,k)=>grants.grant(p,k,{resource:"framezero_bridge"})
    if(grants?.revoke) methods.revokeSpell=(p,k)=>grants.revoke(p,k,{resource:"framezero_bridge"})
    const houses=optional("hmp-houses")?.membership
    if(houses?.get) methods.getHouse=async p=>(await houses.get(p))?.house??null
    const ui=optional("hmp-ui")
    if(ui?.notify) methods.notify=(p,msg)=>ui.notify(p,msg)
    const progression=optional("hmp-progression")?.progression
    if(progression?.add) methods.addExperience=(p,n,reference)=>{
      if(!reference?.trim()) throw Error("REFERENCE_REQUIRED")
      return progression.add(p,amount(n),{reference,resource:"framezero_bridge"})
    }
    const accounts=optional("hmp-banking")?.accounts
    if(accounts?.personal) methods.getBankAccount=p=>accounts.personal(p)
    return methods
  }
  const providers={standalone:()=>standalone,foundations,...adapters}
  if(!Object.hasOwn(providers,mode)) throw Error("UNKNOWN_FRAMEWORK: "+mode)
  const methods=providers[mode]({resolve})
  const byId=new Map(catalog.map(w=>[w.id,w]))
  const [major,minor]=String(version).replace(/^v/,"").split(".").map(Number)
  const keyed=major>1||major===1&&minor>=16
  const api={
    status:()=>({framework:mode,version,capabilities:Object.keys(methods),wands:catalog.length,keyedProps:keyed}),
    listWands:()=>catalog.map(w=>({...w,configured:!!config.meshes[w.id]})),
    getWand:p=>api.getMetadata(p,"framezero.wand"),
    selectWand:(p,id)=>{
      if(!byId.has(id)) throw Error("UNKNOWN_WAND")
      return api.setMetadata(p,"framezero.wand",id)
    },
    showWand:async p=>{
      const id=await api.getWand(p)
      const mesh=byId.has(id)&&config.meshes[id]
      if(!mesh?.path?.startsWith("/Game/")) throw Error("MESH_NOT_CONFIGURED")
      if(!keyed||!p.equipProp) throw Error("PROP_UNAVAILABLE")
      p.equipProp(mesh.path,{key:"fz_wand",socket:"WandSocket",offset:mesh.offset})
    },
    hideWand:p=>{
      if(!keyed||!p.clearProp) throw Error("PROP_UNAVAILABLE")
      p.clearProp("fz_wand")
    }
  }
  for(const key of ["getCharacter","getHouse","hasGroup","getMetadata","setMetadata","hasItem","addItem","removeItem","listSpells","grantSpell","revokeSpell","notify","addExperience","getBankAccount"]){
    api[key]=async(p,...args)=>{
      if(!p||p.connected===false||!Number.isInteger(p.id)) throw Error("INVALID_PLAYER")
      if(!methods[key]) throw Error("UNSUPPORTED: "+key)
      return methods[key](p,...args)
    }
  }
  return api
}

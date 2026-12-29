// Mapeia exports do servidor sem expor chamadas arbitrárias ao cliente.
module.exports = ({config,resolve}) => {
 const {resource,bindings}=config.privateBase
 const root=resolve(resource)
 const methods={}
 for(const [key,path] of Object.entries(bindings)){
   const parts=path.split(".")
   if(parts.some(x=>!/^\w+$/.test(x)||["constructor","prototype","__proto__"].includes(x))) throw Error("INVALID_BINDING")
   const name=parts.pop()
   const owner=parts.reduce((o,k)=>o?.[k],root)
   if(typeof owner?.[name]!=="function") throw Error("MISSING_EXPORT: "+path)
   methods[key]=(...args)=>owner[name](...args)
 }
 if(!methods.getCharacter) throw Error("MISSING_CHARACTER_BINDING")
 return methods
}

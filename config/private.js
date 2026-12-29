// [PT] Selecione framework "private" e ajuste os nomes dos exports.
// [EN] Select "private" and map server exports with matching signatures.
module.exports={
 resource:"my-core",
 bindings:{
    getCharacter:"characters.active",
    getMetadata:"metadata.get",
    setMetadata:"metadata.set"
 }
}

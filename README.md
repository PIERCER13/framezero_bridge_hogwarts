# Framezero Bridge 1.0.0

Recurso de servidor ArcaneMP. Inicialização verificada em 1.20.1. Nenhuma dependência npm.
Em mafiahub do package.json do consumidor inclua
`"resourceDependencies":[{"name":"framezero_bridge","version":"1.0.0"}]`.
Exemplo de leitura em framezero-tools/probe.

```js
const fz = Imports.get("framezero_bridge").api
console.log(fz.status())
async function selecionar(player) {
  // O chamador deve verificar propriedade, permissão e personagem antes de selecionar.
  await fz.selectWand(player,"fantasia-aurea")
  return fz.getWand(player)
}
```

## Configuração e limites

Em config.json use framework auto (detecta hmp-core na inicialização), standalone ou foundations.
Em produção com Foundations fixe foundations para falhar se faltar o core e declare hmp-core e os módulos usados em mafiahub.resourceDependencies com a versão instalada. Reinicie após trocar recursos.
Standalone guarda itens, lista de feitiços e metadados em memória por jogador até desconectar ou reiniciar. Não modifica o inventário ou feitiços nativos. O id é o da sessão. Foundations usa o personagem ativo e os serviços disponíveis. Métodos ausentes rejeitam com UNSUPPORTED. Não há migração entre modos.

status().capabilities lista operações do adaptador. Métodos assíncronos recebem o jogador do servidor primeiro.
- getCharacter, getHouse, hasGroup(player,key,grade)
- getMetadata(player,key), setMetadata(player,key,value)
- hasItem, addItem, removeItem recebem nome e quantidade inteira positiva. Standalone usa apenas nome e quantidade. No Foundations o quarto parâmetro aceita as opções nativas, com retorno do módulo.
- listSpells, grantSpell(player,key), revokeSpell(player,key)
- notify(player,payload), getBankAccount(player), addExperience(player,xp,reference) usam os contratos dos módulos HMP. Use referência única por operação.
- listWands() retorna o catálogo. selectWand(player,id) salva preferência, getWand(player) lê. Não conecte métodos de escrita diretamente a eventos de clientes.

## Modelos

Execute node framezero-tools/catalog.cjs na raiz para atualizar os dados a partir da pasta Tripo AI. Abra framezero-tools/index.html localmente. local.js contém caminhos pessoais e deve ficar fora da distribuição.
Para um mesh já preparado e empacotado no Unreal, instale o .pak em paks/ deste recurso e configure meshes em config.json com o caminho real. Exemplo ilustrativo:

```json
{"framework":"auto","meshes":{"fantasia-aurea":{"path":"/Game/Framezero/SM_FZ_Aurea.SM_FZ_Aurea"}}}
```

Após selecionar, await fz.showWand(player) solicita o prop no WandSocket. fz.hideWand(player) limpa o slot fz_wand. Exige ArcaneMP 1.16+ e o pacote no cliente. Não substitui automaticamente a varinha nativa. Ajuste offset conforme HogwartsMpPropOffset e teste em dois clientes. Nenhum .pak incluído.

## Extensões

Para outra base no ArcaneMP, passe adapters: {minhabase: require("./minhabase.js")} na chamada create de main.js e selecione minhabase em config.json. A fábrica recebe {resolve} e devolve um objeto com as operações implementadas. Exemplo mínimo:
`module.exports = ({resolve}) => ({ getCharacter: p => resolve("meu-core").active(p) })`.
Outra plataforma exige implementar também inicialização, exportação, identidade, ciclo de sessão e exibição de objetos com as APIs dela. HogWarp e Open Wizarding RP não foram integrados.

Teste local na raiz com node --test framezero-tools/test.cjs. Os testes de HMP e de props usam simulações.

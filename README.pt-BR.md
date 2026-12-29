<div align="center">

# FrameZero Bridge

**API de servidor para personagens, inventário, magia e varinhas no ArcaneMP.**

Standalone · HMP Foundations · Adaptadores próprios

[Read in English](README.md)

</div>

## O que faz

Os recursos usam uma API comum. O adaptador é escolhido no início. Use `status().capabilities` para consultar as operações disponíveis. Uma operação ausente retorna o erro `UNSUPPORTED`.

## Requisitos

- ArcaneMP 1.20.1 (testado em standalone).
- Opcional HMP Foundations 0.18.0 (inicialização real com MariaDB, sem jogador conectado).
- Sem instalação npm. Integrações abaixo.

## Instalação

1. Copie a pasta para `server/resources/framezero_bridge`.
2. Configure [config/general.js](config/general.js).
3. Em produção com Foundations, selecione `foundations` e declare o core e os módulos usados em `mafiahub.resourceDependencies` da bridge com as versões instaladas.
4. Adicione a dependência em `mafiahub` do consumidor e reinicie o servidor. Preserve as dependências existentes.

```json
"resourceDependencies": [
    { "name": "framezero_bridge", "version": "1.0.0" }
]
```

## Configuração (arquivos abertos)

| Arquivo | Uso |
|---|---|
| [config/general.js](config/general.js) | `lang` (pt/en/es/fr/pl), `framework` (auto/standalone/foundations), `resources` |
| [config/wands.js](config/wands.js) | IDs e caminhos de meshes instaladas |
| [custom/server.js](custom/server.js) | Registre uma fábrica e selecione seu nome em framework |
| `locales/*.json` | Log de início. Mantenha `{resource}`, `{framework}`, `{version}`, `{wands}` |

### Coringas e renomeação de recursos

```js
resources: {
    "hmp-*": "rp_*",
    "hmp-core": "school_core",
    "hmp-ui": false,
}
```

O coringa conserva o sufixo. Assim, `hmp-inventory` vira `rp_inventory`. O nome exato vence e `false` desativa a integração. O mapa altera somente as buscas desta bridge. Atualize também as dependências e imports internos dos módulos renomeados.

Para renomear a própria bridge, altere a pasta e `name` no package.json. Atualize `resourceDependencies` e `Imports.get` dos consumidores. A chave persistida `framezero.wand` permanece igual.

## Integrações extra

- Em `private`, edite config/private.js e declare a dependência do servidor privado. Os métodos precisam aceitar os argumentos desta API. Para converter formatos use custom/server.js.
- Open Wizarding RP (ByteProductions, 2d2ff8b, MIT em vendor/). FZ.newStudent(characterId, "ravenclaw") cria o perfil. await FZ.teach(teacher, student, lessonId, lessons) retorna um novo perfil. Use apenas dados do servidor. Exige sessão Foundations verificada e grupos school.teach e, quando aplicável, school.teach.restricted. Persista o resultado separadamente. Não concede magia nativa.
- HogWarp é um projeto C# separado em framezero-tools/HogWarp.

## Exports

### Server

```js
const FZ = Imports.get("framezero_bridge").api

async function select(player) {
    await FZ.selectWand(player, "fantasia-aurea")
    return FZ.getWand(player)
}
```

Valide propriedade e permissões no servidor antes de alterar dados. O primeiro argumento das operações de jogador é o objeto player do servidor.

| Grupo | API |
|---|---|
| Personagem | `getCharacter(player)`, `getHouse(player)`, `hasGroup(player,key,grade)` |
| Itens | `hasItem`, `addItem`, `removeItem` → `(player,name,amount,options)` |
| Dados | `getMetadata(player,key)`, `setMetadata(player,key,value)` |
| Magias | `listSpells(player)`, `grantSpell(player,key)`, `revokeSpell(player,key)` |
| HMP | `notify(player,payload)`, `getBankAccount(player)`, `addExperience(player,amount,reference)` |
| Varinhas | `listWands()`, `selectWand(player,id)`, `getWand(player)`, `showWand(player)`, `hideWand(player)` |

## Dados salvos

Standalone mantém itens, magias e metadados em memória até a desconexão ou reinício. Só considera nome e quantidade nos itens. Não altera o inventário ou os feitiços nativos. Foundations usa o personagem ativo e os módulos disponíveis. Não há migração automática.

## Problemas comuns

| Problema | Solução |
|---|---|
| `HMP_CORE_UNAVAILABLE` | Confira nome, dependências e ordem de carga. Auto usa standalone se não encontrar o core. |
| `MESH_NOT_CONFIGURED` | Instale o .pak em paks/ e configure o caminho real /Game/. O catálogo contém somente metadados. O prop usa WandSocket e não oculta a varinha nativa. |
| `NO_ACTIVE_CHARACTER` | Aguarde a seleção do personagem. |



## Suporte

Discord: **[discord.gg/framezerodevelopment](https://discord.gg/framezerodevelopment)** · Loja: [framezero.store](https://framezero.store/) · [GitHub](https://github.com/PIERCER13) · [YouTube](https://www.youtube.com/@framezerodevelopment) · [Instagram](https://www.instagram.com/framezerodevelopment) · [TikTok](https://www.tiktok.com/@framezerodevelopment)

## Licença

Veja [LICENSE.md](LICENSE.md). © FrameZero / PIERCER. Todos os direitos reservados.

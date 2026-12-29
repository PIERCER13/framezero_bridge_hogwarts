<div align="center">

# FrameZero Bridge

**Server API for characters, inventory, magic and wands on ArcaneMP.**

Standalone · HMP Foundations · Custom adapters

[Leia em português](README.pt-BR.md)

</div>

## Features

Resources share one API. The adapter is selected on startup. Check available operations with `status().capabilities`. Missing operations reject with `UNSUPPORTED`.

## Requirements

- ArcaneMP 1.20.1 (tested in standalone mode).
- Optional HMP Foundations 0.18.0 (live MariaDB startup, no connected player).
- No npm install required. See integrations below.

## Installation

1. Copy the folder to `server/resources/framezero_bridge`.
2. Edit [config/general.js](config/general.js).
3. For production with Foundations select `foundations` and declare core and required modules in the bridge’s `mafiahub.resourceDependencies` with their installed versions.
4. Add this dependency under the consumer’s `mafiahub` and restart the server. Preserve existing dependencies.

```json
"resourceDependencies": [
    { "name": "framezero_bridge", "version": "1.0.0" }
]
```

## Configuration (open files)

| File | Purpose |
|---|---|
| [config/general.js](config/general.js) | `lang` (pt/en/es/fr/pl), `framework` (auto/standalone/foundations), `resources` |
| [config/wands.js](config/wands.js) | IDs and installed mesh paths |
| [custom/server.js](custom/server.js) | Register an adapter factory and select its name in framework |
| `locales/*.json` | Startup log. Keep `{resource}`, `{framework}`, `{version}`, `{wands}` |

### Wildcards and resource renaming

```js
resources: {
    "hmp-*": "rp_*",
    "hmp-core": "school_core",
    "hmp-ui": false,
}
```

The wildcard preserves the suffix. For example, `hmp-inventory` becomes `rp_inventory`. Exact names win and `false` disables an integration. The map only changes bridge lookups. Update dependencies and internal imports in renamed modules as well.

To rename the bridge, update the folder and package.json `name`. Update consumer `resourceDependencies` and `Imports.get`. The persisted key `framezero.wand` stays unchanged.

## Additional integrations

- Select private and edit config/private.js. Declare the private core dependency. Exports must match bridge signatures. Use custom/server.js for transformations.
- Open Wizarding RP (ByteProductions 2d2ff8b, MIT in vendor/). FZ.newStudent(characterId, "ravenclaw") creates a profile. await FZ.teach(teacher, student, lessonId, lessons) returns a new profile. Use server data only. Requires a verified Foundations session and school.teach plus school.teach.restricted for restricted lessons. Save separately. No native spell grants.
- HogWarp is a separate C# project in framezero-tools/HogWarp.

## Exports

### Server

```js
const FZ = Imports.get("framezero_bridge").api

async function select(player) {
    await FZ.selectWand(player, "fantasia-aurea")
    return FZ.getWand(player)
}
```

Validate ownership and permissions on the server before mutations. Player operations take the server player object first.

| Group | API |
|---|---|
| Character | `getCharacter(player)`, `getHouse(player)`, `hasGroup(player,key,grade)` |
| Items | `hasItem`, `addItem`, `removeItem` → `(player,name,amount,options)` |
| Data | `getMetadata(player,key)`, `setMetadata(player,key,value)` |
| Spells | `listSpells(player)`, `grantSpell(player,key)`, `revokeSpell(player,key)` |
| HMP | `notify(player,payload)`, `getBankAccount(player)`, `addExperience(player,amount,reference)` |
| Wands | `listWands()`, `selectWand(player,id)`, `getWand(player)`, `showWand(player)`, `hideWand(player)` |

## Saved data

Standalone stores items, spells and metadata in memory until disconnect or restart. Items use name and quantity only. Native inventory and spells remain unchanged. Foundations uses the active character and available modules. There is no automatic migration.

## Troubleshooting

| Issue | Solution |
|---|---|
| `HMP_CORE_UNAVAILABLE` | Check names, dependencies and load order. Auto selects standalone if core is missing. |
| `MESH_NOT_CONFIGURED` | Install the .pak in paks/ and configure its actual /Game/ path. The catalog only includes metadata. The prop uses WandSocket and does not hide the native wand. |
| `NO_ACTIVE_CHARACTER` | Wait for character selection. |



## Support

Discord: **[discord.gg/framezerodevelopment](https://discord.gg/framezerodevelopment)** · Store: [framezero.store](https://framezero.store/) · [GitHub](https://github.com/PIERCER13) · [YouTube](https://www.youtube.com/@framezerodevelopment) · [Instagram](https://www.instagram.com/framezerodevelopment) · [TikTok](https://www.tiktok.com/@framezerodevelopment)

## License

See [LICENSE.md](LICENSE.md). © FrameZero / PIERCER. All rights reserved.

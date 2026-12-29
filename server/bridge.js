// Resolve os provedores uma vez, após a carga das dependências.
const resource = require("../package.json").name
const amount = require("../shared/amount")
module.exports = function create({ config, catalog, resolve, version, onLeave, adapters = {} }) {
    const names = config.resources || {}
    const optional = (name) => {
        const target = names[name] ?? (names["hmp-*"] || "hmp-*").replace("*", name.slice(4))
        if (!target) return null
        try {
            return resolve(target)
        } catch {
            return null
        }
    }
    const core = config.framework === "standalone" ? null : optional("hmp-core")
    const mode = config.framework === "auto" ? (core ? "foundations" : "standalone") : config.framework
    const providers = {
        standalone: require("./adapters/standalone"),
        foundations: require("./adapters/foundations"),
        private:require("./adapters/private"),
        ...adapters,
    }
    if (!Object.hasOwn(providers, mode)) throw Error("UNKNOWN_FRAMEWORK: " + mode)
    const methods = providers[mode]({ config, resolve, core, optional, amount, resource, onLeave })
    const api = {
        ...require("./school")(mode==="foundations"?core:null),
        status: () => ({
            resource,
            framework: mode,
            version,
            capabilities: Object.keys(methods),
            wands: catalog.length,
            keyedProps: keyed,
        }),
    }
    const keyed = require("./wands")(api, catalog, config, version)
    // A lista explícita impede a publicação acidental de funções internas.
    for (const key of [
        "getCharacter",
        "getHouse",
        "hasGroup",
        "getMetadata",
        "setMetadata",
        "hasItem",
        "addItem",
        "removeItem",
        "listSpells",
        "grantSpell",
        "revokeSpell",
        "notify",
        "addExperience",
        "getBankAccount",
    ]) {
        api[key] = async (p, ...args) => {
            if (!p || p.connected === false || !Number.isInteger(p.id)) throw Error("INVALID_PLAYER")
            if (!methods[key]) throw Error("UNSUPPORTED: " + key)
            return methods[key](p, ...args)
        }
    }
    return api
}

// Serviços opcionais só entram na API quando o módulo está disponível.
module.exports = function ({ core, optional, amount, resource }) {
    if (!core?.characters?.active) throw Error("HMP_CORE_UNAVAILABLE")
    const active = (p) => {
        const c = core.characters.active(p)
        if (!c) throw Error("NO_ACTIVE_CHARACTER")
        return c.id
    }
    const methods = { getCharacter: (p) => core.characters.active(p) }
    if (core.groups?.has) methods.hasGroup = (p, k, g) => core.groups.has(p, k, g)
    if (core.metadata?.getCharacter && core.metadata.setCharacter) {
        methods.getMetadata = (p, k) => core.metadata.getCharacter(active(p), k)
        methods.setMetadata = (p, k, v) => core.metadata.setCharacter(active(p), k, v)
    }
    const inv = optional("hmp-inventory")?.inventory
    for (const name of ["has", "add", "remove"])
        if (inv?.[name]) methods[name + "Item"] = (p, k, n = 1, opts) => inv[name](p, k, amount(n), opts)
    const grants = optional("hmp-spells")?.grants
    if (grants?.list) methods.listSpells = (p) => grants.list(p)
    if (grants?.grant) methods.grantSpell = (p, k) => grants.grant(p, k, { resource: resource })
    if (grants?.revoke) methods.revokeSpell = (p, k) => grants.revoke(p, k, { resource: resource })
    const houses = optional("hmp-houses")?.membership
    if (houses?.get) methods.getHouse = async (p) => (await houses.get(p))?.house ?? null
    const ui = optional("hmp-ui")
    if (ui?.notify) methods.notify = (p, msg) => ui.notify(p, msg)
    const progression = optional("hmp-progression")?.progression
    if (progression?.add)
        methods.addExperience = (p, n, reference) => {
            if (!reference?.trim()) throw Error("REFERENCE_REQUIRED")
            return progression.add(p, amount(n), { reference, resource: resource })
        }
    const accounts = optional("hmp-banking")?.accounts
    if (accounts?.personal) methods.getBankAccount = (p) => accounts.personal(p)
    return methods
}

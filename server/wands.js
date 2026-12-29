// A preferência é separada do prop. O cliente nunca escolhe um caminho de mesh.
module.exports = function (api, catalog, config, version) {
    const byId = new Map(catalog.map((w) => [w.id, w]))
    const [major, minor] = String(version).replace(/^v/, "").split(".").map(Number)
    const keyed = major > 1 || (major === 1 && minor >= 16)
    Object.assign(api, {
        listWands: () => catalog.map((w) => ({ ...w, configured: !!config.meshes[w.id] })),
        getWand: (p) => api.getMetadata(p, "framezero.wand"),
        selectWand: (p, id) => {
            if (!byId.has(id)) throw Error("UNKNOWN_WAND")
            return api.setMetadata(p, "framezero.wand", id)
        },
        showWand: async (p) => {
            const id = await api.getWand(p)
            const mesh = byId.has(id) && config.meshes[id]
            if (!mesh?.path?.startsWith("/Game/")) throw Error("MESH_NOT_CONFIGURED")
            if (!keyed || !p.equipProp) throw Error("PROP_UNAVAILABLE")
            p.equipProp(mesh.path, { key: "fz_wand", socket: "WandSocket", offset: mesh.offset })
        },
        hideWand: (p) => {
            if (!keyed || !p.clearProp) throw Error("PROP_UNAVAILABLE")
            p.clearProp("fz_wand")
        },
    })
    return keyed
}

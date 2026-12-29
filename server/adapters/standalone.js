// Estado temporário por sessão. A saída libera os dados do jogador.
module.exports = function ({ onLeave, amount }) {
    const states = new Map()
    onLeave((p) => states.delete(p.id))
    function session(p) {
        if (!states.has(p.id)) states.set(p.id, { items: new Map(), meta: new Map(), spells: new Set() })
        return states.get(p.id)
    }
    const standalone = {
        getCharacter: (p) => ({ id: p.id, name: p.nickname }),
        getHouse: (p) => p.house ?? null,
        getMetadata: (p, k) => session(p).meta.get(k),
        setMetadata: (p, k, v) => {
            session(p).meta.set(k, v)
            return v
        },
        hasItem: (p, k, n = 1) => (session(p).items.get(k) || 0) >= amount(n),
        addItem: (p, k, n = 1) => {
            const items = session(p).items
            items.set(k, amount((items.get(k) || 0) + amount(n)))
            return n
        },
        removeItem: (p, k, n = 1) => {
            if (!standalone.hasItem(p, k, n)) return 0
            const items = session(p).items
            items.set(k, items.get(k) - n)
            return n
        },
        listSpells: (p) => [...session(p).spells],
        grantSpell: (p, k) => {
            const s = session(p).spells
            const before = s.size
            s.add(k)
            return before !== s.size
        },
        revokeSpell: (p, k) => session(p).spells.delete(k),
    }
    return standalone
}

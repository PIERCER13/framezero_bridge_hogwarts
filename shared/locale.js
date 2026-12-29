// Compatibilidade com códigos antigos e fallback para inglês.
const languages = {
    pt: require("../locales/pt.json"),
    en: require("../locales/en.json"),
    es: require("../locales/es.json"),
    fr: require("../locales/fr.json"),
    pl: require("../locales/pl.json"),
}
module.exports = (lang, key, values = {}) => {
    const code = { ptbr: "pt", "pt-BR": "pt", eng: "en" }[lang] || lang
    const message = languages[code]?.[key] ?? languages.en[key] ?? key
    return message.replace(/\{(\w+)\}/g, (token, k) => (Object.hasOwn(values, k) ? String(values[k]) : token))
}

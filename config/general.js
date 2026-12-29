/*
 FRAMEZERO BRIDGE - CONFIGURAÇÃO GERAL / GENERAL SETTINGS
 [PT] Arquivo aberto. Reinicie o servidor após editar.
 [EN] Open file. Restart the server after editing.
*/
module.exports = {
    lang: "pt", // pt | en | es | fr | pl
    framework: "auto", // auto | standalone | foundations | private | custom
    privateBase:require("./private"),
    resources: {
        // [PT] * mantém o sufixo. Um nome exato tem prioridade.
        // [EN] * keeps the suffix. Exact names take priority.
        "hmp-*": "hmp-*",
        // "hmp-core":"my_core",
        // "hmp-ui":false,
    },
    meshes: require("./wands"),
}

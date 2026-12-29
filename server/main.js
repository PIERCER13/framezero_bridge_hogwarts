const create = require("./bridge.js")
const api = create({
    config: require("../config/general"),
    adapters: require("../custom/server"),
    catalog: require("../data/wands.json"),
    resolve: (name) => Imports.get(name),
    version: typeof ExecutionEnvironment === "undefined" ? "" : ExecutionEnvironment.modVersion,
    onLeave: (fn) => Events.on("playerDisconnect", fn),
})
Exports.register("api", api)
const status = api.status()
console.log(require("../shared/locale")(require("../config/general").lang, "ready", status))

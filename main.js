const create = require("./bridge.js")
const api = create({
  config: require("./config.json"),
  catalog: require("./wands.json"),
  resolve: name => Imports.get(name),
  version: typeof ExecutionEnvironment === "undefined" ? "" : ExecutionEnvironment.modVersion,
  onLeave: fn => Events.on("playerDisconnect",fn)
})
Exports.register("api",api)
console.log("[Framezero] "+JSON.stringify(api.status()))

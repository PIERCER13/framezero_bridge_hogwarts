// Rejeita frações, valores negativos e inteiros imprecisos.
module.exports = function amount(n) {
    if (!Number.isSafeInteger(n) || n < 1) throw Error("INVALID_AMOUNT")
    return n
}

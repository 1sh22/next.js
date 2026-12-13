/* global WeakRef */
// Runs in a plain Node.js process, because `next/jest` has already patched
// `setImmediate` in the Jest one.
const nodeCrypto = require('node:crypto')
const nodeTimers = require('node:timers')
const nodeTimersPromises = require('node:timers/promises')

const { nextTick } = process
const { setImmediate, clearImmediate } = globalThis

// What the next Jest test file does: a fresh copy of Next.js and fresh realm
// globals, but the same `node:crypto`, `node:timers` and `crypto` objects.
function installInNewRealm() {
  Object.assign(globalThis, { setImmediate, clearImmediate })
  process.nextTick = nextTick
  delete globalThis[Symbol.for('next.fast-set-immediate.originals')]
  for (const id in require.cache) delete require.cache[id]
  module.children.length = 0

  require('next/dist/server/node-environment-baseline')
  require('next/dist/server/node-environment-extensions/web-crypto')
  require('next/dist/server/node-environment-extensions/node-crypto')
  require('next/dist/server/node-environment-extensions/fast-set-immediate.external')
}

const patchedFunctions = () => ({
  'crypto.getRandomValues': crypto.getRandomValues,
  'crypto.randomUUID': crypto.randomUUID,
  'node:crypto randomUUID': nodeCrypto.randomUUID,
  'node:crypto randomBytes': nodeCrypto.randomBytes,
  'node:crypto randomFillSync': nodeCrypto.randomFillSync,
  'node:crypto randomInt': nodeCrypto.randomInt,
  'node:crypto generatePrimeSync': nodeCrypto.generatePrimeSync,
  'node:crypto generateKeyPairSync': nodeCrypto.generateKeyPairSync,
  'node:crypto generateKeySync': nodeCrypto.generateKeySync,
  'node:timers setImmediate': nodeTimers.setImmediate,
  'node:timers clearImmediate': nodeTimers.clearImmediate,
  'node:timers/promises setImmediate': nodeTimersPromises.setImmediate,
  'process.nextTick': process.nextTick,
})

async function main() {
  installInNewRealm()
  const earlier = Object.entries(patchedFunctions()).map(([name, fn]) => [
    name,
    new WeakRef(fn),
  ])

  installInNewRealm()

  // A `WeakRef` keeps its target alive until the current job ends.
  await new Promise((resolve) => setImmediate(resolve))
  global.gc()

  console.log(
    JSON.stringify({
      retained: earlier.filter(([, ref]) => ref.deref()).map(([name]) => name),
      resolved: await nodeTimersPromises.setImmediate('value'),
      randomBytes: nodeCrypto.randomBytes(8).length,
    })
  )
}

main()

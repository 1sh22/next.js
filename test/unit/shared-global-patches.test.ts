import { execFile } from 'node:child_process'
import path from 'node:path'
import { promisify } from 'node:util'

describe('patches of objects shared between realms', () => {
  it('releases the functions installed by an earlier realm', async () => {
    const { stdout } = await promisify(execFile)(process.execPath, [
      '--expose-gc',
      path.join(__dirname, 'shared-global-patches/install-in-two-realms.js'),
    ])

    expect(JSON.parse(stdout)).toEqual({
      retained: [],
      resolved: 'value',
      randomBytes: 8,
    })
  })
})

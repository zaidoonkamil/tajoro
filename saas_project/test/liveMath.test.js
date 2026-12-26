import test from 'node:test'
import assert from 'node:assert/strict'
import { MAX_SWING, carouselPose, stagePose, swingStep, throwPath } from '../src/utils/liveMath.js'

test('a knocked tag swings within its string and comes to rest', () => {
  let tag = { angle: 0, speed: 900 }
  for (let i = 0; i < 600; i += 1) {
    tag = swingStep(tag, 0, 1 / 60)
    assert.ok(Math.abs(tag.angle) <= MAX_SWING)
  }
  assert.ok(Math.abs(tag.angle) < 0.15 && Math.abs(tag.speed) < 2)
})

test('a tag stays finite under the hardest scroll and after a dropped frame', () => {
  let tag = { angle: 0, speed: 0 }
  for (let i = 0; i < 300; i += 1) tag = swingStep(tag, i % 2 ? 2600 : -2600, i % 7 ? 0.016 : 3, 122)
  assert.ok(Number.isFinite(tag.angle) && Math.abs(tag.angle) <= MAX_SWING)
})

test('the opening carousel ends exactly where the stage stands', () => {
  for (const offset of [-3, -1, 0, 1, 3]) {
    const pose = carouselPose(offset, 7, 1, 220)
    const rest = stagePose(offset)
    for (const key of ['x', 'z', 'turn']) assert.ok(Math.abs(pose[key] - rest[key]) < 1e-9, `${key} at ${offset}`)
    assert.equal(pose.rise, 0)
  }
})

test('a throw starts at the photo, ends in the bag and goes up first', () => {
  for (const [dx, dy] of [[80, 500], [-120, -200], [0, 0]]) {
    const path = throwPath(dx, dy, 90)
    assert.ok(Math.abs(path[0].x) < 1e-9 && Math.abs(path[0].y) < 1e-6)
    assert.ok(Math.abs(path.at(-1).x - dx) < 1e-9 && Math.abs(path.at(-1).y - dy) < 1e-6)
    assert.ok(Math.min(...path.map((point) => point.y)) < Math.min(0, dy) - 60)
  }
})

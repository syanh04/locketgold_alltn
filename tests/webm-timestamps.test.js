import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectPackets } from '../scripts/check-webm-timestamps.js';

test('kiểm tra DTS riêng cho từng luồng dù các gói xen kẽ', () => {
  assert.deepEqual(inspectPackets([
    { stream_index: 0, dts_time: '0.000' }, { stream_index: 1, dts_time: '0.015' },
    { stream_index: 0, dts_time: '0.033' }, { stream_index: 1, dts_time: '0.035' },
  ]), [
    { stream: 0, packets: 2, missing: 0, nonIncreasing: 0 },
    { stream: 1, packets: 2, missing: 0, nonIncreasing: 0 },
  ]);
});

test('phát hiện DTS trùng, giảm và thiếu', () => {
  const [result] = inspectPackets(['0.1', '0.1', '0.05', 'N/A'].map(dts_time => ({ stream_index: 0, dts_time })));
  assert.equal(result.nonIncreasing, 2);
  assert.equal(result.missing, 1);
});

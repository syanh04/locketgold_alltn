import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

// Check decode timestamps per stream; presentation timestamps may be reordered.
export function inspectPackets(packets) {
  const streams = new Map();
  for (const packet of packets) {
    if (!Number.isInteger(packet.stream_index)) throw new Error('Thiếu chỉ số luồng');
    const state = streams.get(packet.stream_index) ?? { packets: 0, missing: 0, nonIncreasing: 0, previous: null };
    state.packets++;
    const timestamp = typeof packet.dts_time !== 'string' || !packet.dts_time.trim() || packet.dts_time === 'N/A' ? NaN : Number(packet.dts_time);
    if (!Number.isFinite(timestamp)) state.missing++;
    else {
      if (state.previous !== null && timestamp <= state.previous) state.nonIncreasing++;
      state.previous = timestamp;
    }
    streams.set(packet.stream_index, state);
  }
  return [...streams].map(([stream, { previous, ...state }]) => ({ stream, ...state }));
}

export function main(args, env = process.env) {
  if (args.length !== 1) { console.error('Cách dùng: node scripts/check-webm-timestamps.js <video.webm>'); return 2; }
  const result = spawnSync(env.FFPROBE_BIN || 'ffprobe', ['-v', 'error', '-show_packets', '-show_entries', 'packet=stream_index,dts_time', '-of', 'json', args[0]], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  if (result.error || result.status !== 0) { console.error('Không đọc được video bằng ffprobe. Kiểm tra FFPROBE_BIN và tệp đầu vào.'); return 2; }
  try {
    const packets = JSON.parse(result.stdout).packets;
    if (!Array.isArray(packets) || !packets.length) throw new Error('Không có gói dữ liệu');
    const streams = inspectPackets(packets);
    console.log(JSON.stringify({ streams }, null, 2));
    return streams.some(stream => stream.missing || stream.nonIncreasing) ? 1 : 0;
  } catch { console.error('Không thể phân tích kết quả ffprobe.'); return 2; }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));

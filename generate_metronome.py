"""Generate a seamless 120 BPM metronome WAV using only Python's standard library."""

import math
import struct
import wave
from pathlib import Path

RATE = 44_100
BPM = 120
BEATS = 12
DURATION = BEATS * 60 / BPM
OUTPUT = Path(__file__).with_name("metronome-120bpm.wav")

samples = bytearray()
for i in range(round(RATE * DURATION)):
    since_beat = (i / RATE) % (60 / BPM)
    if since_beat < 0.045:
        envelope = math.exp(-since_beat * 105)
        value = 0.75 * envelope * math.sin(2 * math.pi * 1000 * since_beat)
    else:
        value = 0
    samples.extend(struct.pack("<h", round(value * 32767)))

with wave.open(str(OUTPUT), "wb") as wav:
    wav.setnchannels(1)
    wav.setsampwidth(2)
    wav.setframerate(RATE)
    wav.writeframes(samples)

print(f"Created {OUTPUT} ({BEATS} beats in {DURATION:g} seconds, {BPM} BPM)")

#!/usr/bin/env python3
"""Generate the Dhyana (meditation) loop audio bundled with the app.

  python3 scripts/generate-dhyana-audio.py        # writes assets/audio/*.mp3

Every file is built to loop seamlessly: reverb tails and drone decays are
wrapped around (circular), so the end of the file flows into its start.

* om-deep         - fully synthesised deep male "AUM" (formant additive
                    synthesis + sub-octave layer for a heavy voice). Ours to ship.
* tanpura, bell   - synthesised ambience. Ours to ship.
* mantra-*        - PLACEHOLDER chants: macOS `say` (Rishi, Indian-English male),
                    slowed + pitched down + reverb, over a tanpura bed. Apple's
                    licence does not cover shipping system-voice output in a
                    commercial app - replace these with recordings from a
                    priest/singer (same file names) before release.

Needs: numpy, ffmpeg, macOS `say`.
"""
import os
import subprocess
import sys
import tempfile

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'audio')
rng = np.random.default_rng(108)


# ---------------------------------------------------------------- helpers

def circular_reverb(x, seconds=2.8, mix=0.32, damp=3.2):
    """Convolve with a decaying-noise impulse; wrap the tail to the start."""
    n = int(SR * seconds)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-damp * t)
    # darker tail: simple one-pole low-pass on the IR
    for i in range(1, n):
        ir[i] = 0.6 * ir[i] + 0.4 * ir[i - 1]
    ir /= np.sqrt(np.sum(ir ** 2))
    L = len(x)
    size = 1 << int(np.ceil(np.log2(L + n)))
    wet = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: L + n]
    wet_c = wet[:L].copy()
    wet_c[: n] += wet[L : L + n][: min(n, L)] if L >= n else 0
    return (1 - mix) * x + mix * wet_c * 0.9


def normalize(x, peak=0.89):
    return x * (peak / (np.max(np.abs(x)) + 1e-9))


def write_mp3(name, x):
    os.makedirs(OUT, exist_ok=True)
    x = normalize(x)
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    path = os.path.join(OUT, f'{name}.mp3')
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
         '-codec:a', 'libmp3lame', '-b:a', '128k', path],
        input=pcm, check=True)
    print(f'  {name}.mp3  {len(x) / SR:5.1f}s  {os.path.getsize(path) // 1024} KB')


def lerp_formants(a, b, w):
    return [(fa + (fb - fa) * w, ba + (bb - ba) * w, ga + (gb - ga) * w) for (fa, ba, ga), (fb, bb, gb) in zip(a, b)]


# Vowel formants (Hz, bandwidth, gain) for a low male voice
F_A = [(700, 110, 1.0), (1120, 120, 0.55), (2450, 170, 0.22), (3300, 250, 0.08)]
F_U = [(320, 70, 1.0), (800, 90, 0.32), (2250, 160, 0.08), (3200, 250, 0.03)]
F_M = [(240, 60, 1.0), (900, 200, 0.05), (2200, 300, 0.015), (3000, 300, 0.005)]


def envelope_at(freqs, formants):
    env = np.zeros_like(freqs)
    for f, bw, g in formants:
        env += g / (1 + ((freqs - f) / (bw / 2)) ** 2)
    return env


# ------------------------------------------------------------------- Om

def om_chant(dur=8.0, f0=96.0, seed=0):
    r = np.random.default_rng(seed)
    n = int(SR * dur)
    t = np.arange(n) / SR
    # pitch: gentle fall at the end, slow vibrato, a little jitter
    vib = 1 + 0.004 * np.sin(2 * np.pi * 4.6 * t + r.uniform(0, 6))
    drift = 1 + 0.01 * np.interp(t, [0, 0.4, dur * 0.8, dur], [-1.0, 0, 0, -0.6])
    jitter = 1 + 0.0015 * np.convolve(r.standard_normal(n), np.ones(800) / 800, 'same')
    f_inst = f0 * vib * drift * jitter
    phase = 2 * np.pi * np.cumsum(f_inst) / SR

    # A -> U -> M timeline (seconds)
    a_end, u_start, u_end, m_start = 1.7, 2.3, 3.2, 3.9
    frames = 200
    ft = np.linspace(0, dur, frames)
    max_h = int(4500 / f0)
    amps = np.zeros((frames, max_h))
    for i, tt in enumerate(ft):
        if tt < a_end:
            fm = F_A
        elif tt < u_start:
            fm = lerp_formants(F_A, F_U, (tt - a_end) / (u_start - a_end))
        elif tt < u_end:
            fm = F_U
        elif tt < m_start:
            fm = lerp_formants(F_U, F_M, (tt - u_end) / (m_start - u_end))
        else:
            fm = F_M
        k = np.arange(1, max_h + 1)
        src = 1.0 / k ** 1.05  # glottal source roll-off
        amps[i] = src * envelope_at(k * f0, fm)

    y = np.zeros(n)
    for h in range(max_h):
        a = np.interp(t, ft, amps[:, h])
        y += a * np.sin((h + 1) * phase)
    # heavy voice: sub-octave throat layer, follows the vowel loudness
    loud = np.interp(t, ft, amps.sum(axis=1))
    loud /= loud.max()
    y += 0.55 * loud * (np.sin(0.5 * phase) + 0.3 * np.sin(phase * 1.5 + 0.3))
    # breath at onset
    breath = r.standard_normal(n) * np.exp(-((t - 0.05) / 0.12) ** 2) * 0.02
    y += np.convolve(breath, np.ones(30) / 30, 'same')
    # amplitude envelope: swell in, hold, long hum fade
    amp = np.interp(t, [0, 0.35, 1.0, m_start, dur - 1.2, dur], [0, 0.9, 1.0, 0.85, 0.5, 0.0])
    return y * amp


def make_om():
    parts = [om_chant(8.0, 96.0, 1), om_chant(8.2, 95.0, 2), om_chant(7.9, 96.8, 3)]
    # second, detuned voice for depth
    parts2 = [om_chant(8.0, 96.0 * 1.004, 11), om_chant(8.2, 95.0 * 0.996, 12), om_chant(7.9, 96.8 * 1.003, 13)]
    x = np.concatenate(parts) + 0.45 * np.concatenate(parts2)
    x = circular_reverb(x, seconds=3.5, mix=0.38, damp=2.2)
    write_mp3('om-deep', x)


# --------------------------------------------------------------- tanpura

def pluck(freq, dur, bright=1.0, seed=0):
    r = np.random.default_rng(seed)
    n = int(SR * dur)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(1, 40):
        f = freq * k * (1 + 0.0004 * k)  # slight stiffness
        if f > 9000:
            break
        # jawari: upper partials swell then decay - the tanpura "buzz"
        swell = 1 + 1.6 * bright * np.exp(-((t - 0.6 - 0.02 * k) / 0.5) ** 2) * (k > 4)
        y += (1 / k ** 0.9) * swell * np.exp(-t * (0.45 + 0.04 * k)) * np.sin(2 * np.pi * f * t + r.uniform(0, 6))
    return y


def tanpura(length, sa=98.0, seed=0):
    n = int(SR * length)
    x = np.zeros(n)
    pattern = [sa * 0.75, sa, sa, sa / 2]  # Pa, Sa, Sa, low Sa
    plucks = max(4, int(round(length / 1.3)))
    plucks -= plucks % 4
    step = n // plucks
    ring = int(SR * 6)
    for i in range(plucks):
        p = pluck(pattern[i % 4], 6.0, seed=seed + i)
        start = i * step
        idx = (np.arange(ring) + start) % n  # circular - seamless loop
        np.add.at(x, idx, p)
    return circular_reverb(x, seconds=2.5, mix=0.3)


def make_tanpura():
    write_mp3('tanpura', tanpura(20.8, seed=5))


def make_bell():
    n = int(SR * 12)
    t = np.arange(12 * SR) / SR
    x = np.zeros(n)
    ratios = [0.5, 1.0, 1.183, 1.506, 2.0, 2.514, 2.662, 3.011, 4.166]
    for strike, base in [(0.0, 392.0), (6.0, 392.0)]:
        y = np.zeros(n)
        for j, rr in enumerate(ratios):
            y += (1 / (1 + j * 0.6)) * np.exp(-t * (0.25 + 0.18 * j)) * np.sin(2 * np.pi * base * rr * t)
        x += np.roll(y, int(strike * SR))
    x = circular_reverb(x, seconds=3.0, mix=0.35)
    write_mp3('temple-bell', x)


# ---------------------------------------------------------------- mantras

MANTRAS = {
    # file id: phonetic text for the TTS voice (placeholder - see docstring)
    'mantra-shiva': 'Om. Namah Shivaaya.',
    'mantra-narayana': 'Om. Namo Naaraayanaaya.',
    'mantra-ganesha': 'Om. Gum. Ganapatayay. Namaha.',
    'mantra-venkatesa': 'Om. Namo. Venkatayshaaya.',
    'mantra-rama': 'Shree Raama. Jaya Raama. Jaya Jaya Raama.',
    'mantra-hanuman': 'Om. Shree. Hanumatay. Namaha.',
    'mantra-krishna': 'Hare Krishna, Hare Krishna, Krishna Krishna, Hare Hare. Hare Raama, Hare Raama, Raama Raama, Hare Hare.',
    'mantra-lakshmi': 'Om. Shreem. Mahaa Lakshmyai. Namaha.',
    'mantra-durga': 'Om. Doom. Durgaayai. Namaha.',
    'mantra-saraswati': 'Om. Aim. Saraswatyai. Namaha.',
    'mantra-sai': 'Om. Saai. Raam.',
    'mantra-subrahmanya': 'Om. Sharavana. Bhavaaya. Namaha.',
}


def tts_male_deep(text, tmp):
    aiff = os.path.join(tmp, 'v.aiff')
    wav = os.path.join(tmp, 'v.wav')
    subprocess.run(['say', '-v', 'Rishi', '-r', '120', '-o', aiff, text], check=True)
    # asetrate trick: lower pitch ~3 semitones and slow it into a chant
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', aiff,
                    '-af', f'asetrate={int(SR * 0.84)},aresample={SR},lowpass=f=5000,'
                           'chorus=0.6:0.9:45|60:0.35|0.3:0.25|0.4:2|1.3',
                    '-ac', '1', '-ar', str(SR), wav], check=True)
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', wav, '-f', 's16le', '-ac', '1', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype='<i2').astype(np.float64) / 32768
    # trim silence
    idx = np.where(np.abs(x) > 0.01)[0]
    return x[max(0, idx[0] - 200): idx[-1] + 2000] if len(idx) else x


def make_mantras():
    with tempfile.TemporaryDirectory() as tmp:
        for name, text in MANTRAS.items():
            v = normalize(tts_male_deep(text, tmp), 0.8)
            gap = int(SR * 0.9)
            unit = np.concatenate([v, np.zeros(gap)])
            reps = max(2, int(np.ceil(18 * SR / len(unit))))
            voice = np.tile(unit, reps)
            voice = circular_reverb(voice, seconds=2.6, mix=0.3)
            bed = tanpura(len(voice) / SR, seed=sum(map(ord, name)))
            bed = np.resize(bed, len(voice))
            write_mp3(name, normalize(voice, 0.85) + 0.22 * normalize(bed, 1.0))


if __name__ == '__main__':
    which = sys.argv[1:] or ['om', 'tanpura', 'bell', 'mantras']
    print('Writing to', os.path.abspath(OUT))
    if 'om' in which:
        make_om()
    if 'tanpura' in which:
        make_tanpura()
    if 'bell' in which:
        make_bell()
    if 'mantras' in which:
        make_mantras()

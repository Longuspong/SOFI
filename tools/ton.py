#!/usr/bin/env python3
"""Rechnet alle Geräusche des Spiels aus und legt sie in assets/audio ab. Keine Aufnahmen, keine fremden Dateien.

Aufruf:  python3 tools/ton.py              alle
         python3 tools/ton.py hit crit     nur diese
         python3 tools/ton.py --liste      Länge, Lautheit und Klangschwerpunkt anzeigen
Braucht numpy, scipy und ffmpeg. Nur zum Neuerzeugen nötig, das Spiel selbst lädt die fertigen Dateien.

Jedes Geräusch hat drei Schichten: Anschlag (Knacken, Rauschen), Körper (Eigentöne von Blech, Holz oder Glas) und
Ausklang (kurzer Raum). Handy-Lautsprecher geben unter etwa 200 Hz fast nichts wieder, deshalb hat jeder tiefe Schlag
auch einen hörbaren Körper zwischen 200 und 600 Hz.
"""
import os, subprocess, sys, wave
import numpy as np
from scipy import signal as sg

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "audio")
SOUNDS = {}
AMB = {}


def sound(level, name=None):
    """level = Lautheit im Spiel in dB (0 = ganz vorn)"""
    def deco(f):
        SOUNDS[name or f.__name__] = (f, level)
        return f
    return deco


def ambient(level):
    def deco(f):
        AMB[f.__name__] = (f, level)
        return f
    return deco


# ---------------------------------------------------------------- Baukasten

def T(d):
    return np.arange(int(d * SR)) / SR


def note(s):
    k = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}[s[0]]
    if s[1] == "#":
        k += 1
    if s[1] == "b":
        k -= 1
    return 440.0 * 2 ** ((k + 12 * (int(s[-1]) + 1) - 69) / 12)


def ex(d, tau, a=0.001):
    """Anschlag und Ausklang"""
    t = T(d)
    return np.minimum(t / max(a, 1e-5), 1.0) * np.exp(-np.maximum(t - a, 0) / tau)


def bell_env(d, p=1.0):
    return np.sin(np.pi * np.minimum(T(d) / d, 1)) ** p


def glide(f0, f1, d, bend=1.0):
    """Tonhöhe von f0 nach f1, bend > 1 = erst langsam, dann schnell"""
    x = (T(d) / d) ** bend
    return f0 * (f1 / f0) ** x


def phase(f, d):
    f = np.broadcast_to(np.asarray(f, float), T(d).shape)
    return 2 * np.pi * np.cumsum(f) / SR


def sine(f, d):
    return np.sin(phase(f, d))


def tri(f, d):
    p = phase(f, d)
    return sum((-1) ** k * np.sin((2 * k + 1) * p) / (2 * k + 1) ** 2 for k in range(6)) * 0.81


def saw(f, d, n=24):
    p = phase(f, d)
    top = float(np.max(np.asarray(f)))
    n = max(1, min(n, int(16000 / top)))
    return sum(np.sin(k * p) / k for k in range(1, n + 1)) * 0.6


def square(f, d, n=15):
    p = phase(f, d)
    top = float(np.max(np.asarray(f)))
    return sum(np.sin(k * p) / k for k in range(1, max(2, min(n, int(16000 / top))) + 1, 2)) * 0.9


def noise(d, seed=0):
    return np.random.default_rng(seed + 7).uniform(-1, 1, len(T(d)))


def flt(x, kind, f, order=2):
    f = np.clip(f, 20, SR * 0.45)
    return sg.sosfilt(sg.butter(order, f, kind, fs=SR, output="sos"), x)


def lp(x, f, o=2):
    return flt(x, "low", f, o)


def hp(x, f, o=2):
    return flt(x, "high", f, o)


def bp(x, a, b, o=1):
    return flt(x, "band", (a, b), o)


def sweep_bp(x, f, q=2.0):
    """Bandpass, dessen Mitte der Kurve f folgt (in kleinen Blöcken)"""
    out = np.zeros_like(x)
    zi = np.zeros(2)
    n = 64
    for i in range(0, len(x), n):
        w = 2 * np.pi * min(f[min(i, len(f) - 1)], SR * 0.45) / SR
        al = np.sin(w) / (2 * q)
        b = np.array([al, 0, -al]) / (1 + al)
        a = np.array([1, -2 * np.cos(w) / (1 + al), (1 - al) / (1 + al)])
        out[i:i + n], zi = sg.lfilter(b, a, x[i:i + n], zi=zi)
    return out


def modes(freqs, taus, amps, d, seed=1):
    """Eigentöne eines angeschlagenen Körpers"""
    r = np.random.default_rng(seed)
    return sum(a * sine(f, d) * ex(d, t, 0.0006) * (1 - 0.1 * r.random()) for f, t, a in zip(freqs, taus, amps))


def clang(f, d, tau, bright=1.0, seed=1):
    """Blech: unharmonische Teiltöne"""
    ratio = [1, 1.51, 2.32, 3.18, 4.47, 5.83]
    return modes([f * r for r in ratio], [tau / (1 + 0.5 * i) for i in range(6)], [1, .7, .6 * bright, .5 * bright, .35 * bright, .25 * bright], d, seed)


def wood(f, d, tau=0.045):
    """Holzstab: Grundton und ein hoher Teilton, der sofort weg ist"""
    return sine(f, d) * ex(d, tau, 0.0008) + 0.35 * sine(f * 3.93, d) * ex(d, tau * 0.28, 0.0004) + 0.12 * bp(noise(d, int(f)), 1500, 5000) * ex(d, 0.004)


def glass(f, d, tau=0.25, a=0.003):
    return sine(f, d) * ex(d, tau, a) + 0.4 * sine(f * 2.0, d) * ex(d, tau * .6, a) + 0.22 * sine(f * 3.01, d) * ex(d, tau * .35, a) + 0.1 * sine(f * 5.4, d) * ex(d, tau * .15, a)


def thump(f0, f1, tau, d, grit=0.0):
    """Schlag mit fallendem Ton. Der zweite Teilton trägt ihn auf kleinen Lautsprechern."""
    f = f1 + (f0 - f1) * np.exp(-T(d) / (tau * 0.35))
    x = 0.7 * sine(f, d) + 0.9 * sine(f * 2.0, d) + 0.7 * sine(f * 3.0, d) + 0.35 * sine(f * 4.0, d)
    return np.tanh(x * (1 + grit)) * ex(d, tau, 0.0012)


def soft_end(x, d=0.006):
    """Ein Signal, das mitten im Ausklang abreißt, knackt. Deshalb die letzten Millisekunden ausblenden."""
    n = min(len(x), int(d * SR))
    x = np.array(x, float)
    x[-n:] *= np.linspace(1, 0, n)
    return x


def mix(d, *parts):
    """parts = (Beginn in s, Signal, Stärke)"""
    out = np.zeros(int(d * SR) + 1)
    for at, x, g in parts:
        x = soft_end(x)
        i = int(at * SR)
        m = min(len(x), len(out) - i)
        if m > 0:
            out[i:i + m] += x[:m] * g
    return out


def room(x, tau=0.12, wet=0.18, dark=3500, extra=0.35, seed=3):
    """kleiner Raum: Nachhall aus abklingendem Rauschen"""
    x = np.concatenate([soft_end(x), np.zeros(int(extra * SR))])
    ir = lp(noise(tau * 5, seed), dark) * np.exp(-T(tau * 5) / tau)
    ir[:int(0.004 * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2))
    return x + wet * sg.fftconvolve(x, ir)[:len(x)]


def crush(x, step, bits=5):
    y = np.repeat(x[::step], step)[:len(x)]
    q = 2 ** (bits - 1)
    return np.round(y * q) / q


def crackle(d, rate, seed, lo=1500, hi=8000):
    """Knistern: zufällige kurze Funken"""
    r = np.random.default_rng(seed)
    x = np.zeros(len(T(d)))
    for i in np.nonzero(r.random(len(x)) < rate / SR)[0]:
        n = int(SR * r.uniform(0.001, 0.005))
        x[i:i + n] += (r.uniform(-1, 1, n) * np.exp(-np.arange(n) / (n * 0.3)) * r.uniform(0.3, 1))[:len(x) - i]
    return bp(x, lo, hi)


# ---------------------------------------------------------------- Bedienung

@sound(-15)
def tap():
    return wood(740, 0.09, 0.016) + 0.3 * wood(1480, 0.09, 0.008)


@sound(-15)
def open():
    return room(mix(0.2, (0, wood(note("E5"), 0.12, 0.03), 0.8), (0.05, wood(note("B5"), 0.15, 0.045), 1)), 0.06, 0.15, extra=0.1)


@sound(-16)
def close():
    return room(mix(0.2, (0, wood(note("B5"), 0.12, 0.025), 0.8), (0.05, wood(note("E5"), 0.15, 0.04), 1)), 0.06, 0.15, extra=0.1)


@sound(-13)
def deny():
    a = lp(square(196, 0.08), 1400) * ex(0.08, 0.05, 0.003)
    b = lp(square(174.6, 0.14), 1200) * ex(0.14, 0.06, 0.003)
    return mix(0.26, (0, a, 1), (0.095, b, 1))


@sound(-14)
def tick():
    return modes([310, 1460, 2350, 3900], [0.018, 0.012, 0.009, 0.005], [0.9, .6, .4, .3], 0.09) + 0.4 * bp(noise(0.09, 5), 2000, 7000) * ex(0.09, 0.003)


# ---------------------------------------------------------------- Welt

@sound(-26)
def step():
    return lp(noise(0.09, 2), 900) * ex(0.09, 0.016, 0.004) + 0.5 * thump(190, 120, 0.018, 0.09)


@sound(-25)
def step_metal():
    return clang(330, .12, .022, .6) * .5 + lp(noise(.12, 6), 1500) * ex(.12, .01, .002) + .4 * thump(230, 150, .02, .12)


@sound(-11)
def travel():
    d = 0.85
    f = 350 * (1 + 8 * bell_env(d, 1.5))
    whoosh = sweep_bp(noise(d, 11), f, 1.4) * bell_env(d, 1.3)
    return room(mix(1.2, (0, whoosh, 1.5), (0.12, glass(note("D5"), 0.6, 0.12), .3), (0.24, glass(note("A5"), 0.6, 0.14), .3), (0.36, glass(note("D6"), 0.7, 0.2), .32)), 0.2, 0.3)


@sound(-10)
def chest():
    latch = modes([420, 1130, 2120, 3300], [.03, .02, .012, .008], [1, .7, .5, .3], 0.12) + 0.5 * bp(noise(0.12, 4), 1500, 6000) * ex(0.12, 0.005)
    lid = thump(240, 150, 0.05, 0.2)
    parts = [(0, latch, .8), (0.06, lid, .7)]
    for i, n in enumerate(["D5", "F#5", "A5", "D6"]):
        parts.append((0.14 + i * 0.065, glass(note(n), 0.7, 0.16 + 0.03 * i), 0.42))
    parts.append((0.3, hp(noise(0.5, 8), 6000) * ex(0.5, 0.14, 0.05), 0.08))
    return room(mix(1.05, *parts), 0.18, 0.25)


@sound(-11)
def beacon():
    rise = sine(glide(300, note("D5"), 0.16), 0.16) * bell_env(0.16) * 0.4
    c = sum(glass(note(n), 1.3, 0.42, 0.012) * g for n, g in [("D5", 1), ("A5", .7), ("E6", .4)])
    return room(mix(1.5, (0, rise, 1), (0.13, c, .6)), 0.3, 0.4)


@sound(-7)
def encounter():
    hit = thump(170, 62, 0.16, 0.6, 1.0) + 0.5 * lp(noise(0.6, 9), 2500) * ex(0.6, 0.05)
    stab = sum(saw(note(n) * k, 0.55) for n in ["B3", "D4", "F#4", "B4"] for k in (0.997, 1.003))
    stab = lp(stab, 2600) * ex(0.55, 0.16, 0.008)
    up = sweep_bp(noise(0.14, 12), glide(500, 4500, 0.14), 1.5) * (T(0.14) / 0.14) ** 2
    return room(mix(0.85, (0, up, 1.2), (0.13, hit, 1), (0.13, stab, .17)), 0.16, 0.25)


@sound(-9)
def alert():
    def blip(f, d):
        return lp(tri(glide(f, f * 1.12, d), d) + 0.35 * square(glide(f, f * 1.12, d), d), 5000) * ex(d, d * .5, 0.002)
    return room(mix(0.34, (0, blip(784, 0.07), .9), (0.085, blip(1175, 0.2), 1)), 0.07, 0.2, extra=0.12)


@sound(-9)
def gate():
    d = 0.85
    t = T(d)
    ratchet = (0.35 + 0.65 * (np.sin(2 * np.pi * 15 * t) > 0.2)) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.05)
    slide = bp(noise(d, 21), 160, 900) * lp(ratchet, 60) + 0.18 * lp(saw(74, d), 700) * ratchet
    end = clang(150, 0.5, 0.12, 0.7) + thump(150, 70, 0.09, 0.5) + 0.4 * bp(noise(0.5, 3), 800, 3500) * ex(0.5, 0.012)
    return room(mix(1.35, (0, slide, .9), (0.83, end, 1)), 0.2, 0.3)


@sound(-7)
def quake():
    d = 1.7
    t = T(d)
    a = np.minimum(1, t / 0.25) * np.minimum(1, (d - t) / 0.7) * (0.75 + 0.25 * np.sin(2 * np.pi * 7.3 * t + np.sin(t * 9)))
    low = lp(noise(d, 31), 150, 2) * 4 + bp(noise(d, 32), 180, 520) * 0.9
    return mix(d, (0, low * a, 1), (0.1, crackle(d - 0.1, 26, 5, 300, 2200) * a[int(0.1 * SR):], 1.1))


@sound(-3)
def crash():
    d = 2.4
    t = T(d)
    f = 180 + 5200 * np.exp(-t / 0.35)
    blast = sweep_bp(noise(d, 41), f, 0.5) * ex(d, 0.42, 0.004) + 0.8 * lp(noise(d, 42), 420) * ex(d, 0.6, 0.004) * 2
    parts = [(0, blast, 1.2), (0, thump(150, 45, 0.35, 1.2, 1.5), 1)]
    r = np.random.default_rng(6)
    for i in range(12):
        parts.append((0.12 + 1.7 * r.random() ** 1.6, clang(r.uniform(180, 720), 0.6, r.uniform(0.05, 0.16), 1, i), r.uniform(0.10, 0.34)))
    return room(mix(d, *parts), 0.4, 0.35, 2500, 0.8)


@sound(-9)
def win():
    def brass(n, d):
        f = note(n)
        x = sum(saw(f * k, d) for k in (0.998, 1.002)) * 0.5
        return lp(x, min(6 * f, 5200)) * np.minimum(1, T(d) / 0.018) * np.minimum(1, (d - T(d)) / min(0.09, d * .5)) * (0.72 + 0.28 * np.exp(-T(d) / 0.08))
    parts = []
    for at, n, d in [(0, "D5", .11), (.13, "D5", .11), (.26, "A5", .24), (.52, "F#5", .12), (.65, "A5", .12), (.78, "D6", .85)]:
        parts += [(at, brass(n, d), .5), (at, glass(note(n) * 2, 0.5, 0.12), .14)]
    for at, ch, d in [(0, ["D4", "F#4", "A4"], .24), (.26, ["G3", "B3", "D4"], .25), (.52, ["A3", "C#4", "E4"], .25), (.78, ["D3", "A3", "D4", "F#4"], .95)]:
        parts += [(at, brass(n, d), .2) for n in ch]
    for at in (0, .26, .52, .78):
        parts.append((at, thump(160, 75, 0.09, 0.3), .5))
    parts.append((.78, hp(noise(1.0, 13), 5500) * ex(1.0, 0.3, 0.003), .11))
    return room(mix(1.85, *parts), 0.26, 0.28, 5000, 0.5)


@sound(-11)
def lose():
    parts = []
    for at, n, d in [(0, "F#4", .5), (.32, "E4", .5), (.64, "D4", .55), (1.0, "B3", 1.1)]:
        f = note(n)
        x = lp(tri(f, d) + 0.25 * saw(f, d), 1500) * ex(d, d * .45, 0.02)
        parts += [(at, x, .8), (at, glass(f * 2, d, .16), .12)]
    for n in ["B2", "F#3", "B3", "D4"]:
        d = 1.5
        parts.append((0.6, lp(saw(note(n), d), 800) * bell_env(d, .7), .12))
    return room(mix(2.1, *parts), 0.3, 0.35, 2600, 0.5)


# ---------------------------------------------------------------- Kampf: Treffer und Schüsse

@sound(-13)
def hit():
    d = 0.2
    return thump(230, 120, 0.035, d, 0.6) * .9 + clang(520, d, 0.035, 0.8) * .32 + bp(noise(d, 51), 900, 4500) * ex(d, 0.008) * .7


@sound(-10)
def hit_heavy():
    d = 0.32
    return room(thump(180, 75, 0.07, d, 1.0) + clang(265, d, 0.07, 0.8) * .32 + bp(noise(d, 52), 500, 3200) * ex(d, 0.014) * .8, 0.05, 0.15, extra=0.1)


@sound(-14)
def shot():
    d = 0.2
    x = bp(noise(d, 53), 600, 6500) * ex(d, 0.014) * 1.2 + lp(noise(d, 54), 1500) * ex(d, 0.045) * .8 + thump(300, 110, 0.028, d, 1) * .7
    return room(np.tanh(x * 1.6), 0.04, 0.12, extra=0.08)


@sound(-15)
def laser():
    d = 0.2
    f = 420 + 1900 * np.exp(-T(d) / 0.045)
    x = lp(saw(f, d, 8) + 0.5 * sine(f * 1.505, d), 5200)
    return x * ex(d, 0.055, 0.002) + 0.2 * hp(noise(d, 55), 4000) * ex(d, 0.006)


@sound(-14)
def pop():
    d = 0.14
    return sine(glide(240, 900, d, .6), d) * ex(d, 0.028, 0.003) + 0.35 * bp(noise(d, 56), 500, 2600) * ex(d, 0.02) + .3 * thump(200, 110, .03, d)


@sound(-19)
def pew():
    d = 0.11
    return tri(560 + 1000 * np.exp(-T(d) / 0.028), d) * ex(d, 0.03, 0.0015) + 0.12 * hp(noise(d, 57), 3500) * ex(d, 0.004)


@sound(-13)
def zap():
    d = 0.3
    r = np.random.default_rng(58)
    gate_ = np.repeat(r.random(40) > 0.35, int(d * SR / 40) + 1)[:len(T(d))].astype(float)
    x = lp(hp(square(97, d, 31) + noise(d, 58) * .7, 900), 5500) * lp(gate_, 400) * ex(d, 0.11, 0.001) * 1.6
    return np.tanh(x * 1.5) * .8 + 0.16 * sine(1318, d) * ex(d, 0.06)


@sound(-8)
def crit():
    d = 0.5
    ping = glass(note("A6"), d, 0.11, 0.0008) * .5 + glass(note("E7"), d, 0.07, 0.0008) * .28
    return room(thump(210, 80, 0.07, d, 1.4) * .9 + clang(430, d, 0.05) * .3 + ping * .55 + hp(noise(d, 59), 4500) * ex(d, 0.028) * .35, 0.09, 0.18, 6000, 0.1)


@sound(-9)
def down():
    d = 0.62
    t = T(d)
    f = glide(430, 58, d, 0.8) * (1 + 0.05 * t / d * np.sin(2 * np.pi * 11 * t))
    fall = lp(saw(f, d) + 0.4 * square(f * .5, d), 2100) * np.minimum(1, t / .01) * (1 - t / d) ** .5
    end = thump(170, 60, 0.1, 0.4, 1) + clang(190, 0.4, 0.09, .8) * .4 + bp(noise(0.4, 61), 400, 2600) * ex(.4, .02) * .6
    return room(mix(1.0, (0, fall, .55), (0.05, crackle(.45, 60, 9), .5), (0.5, end, 1)), 0.13, 0.22)


# ---------------------------------------------------------------- Kampf: Fähigkeiten

@sound(-11)
def spin():
    d = 0.55
    t = T(d)
    am = 0.55 + 0.45 * np.sin(phase(10 + 12 * t / d, d))
    x = sweep_bp(noise(d, 62), 500 + 1700 * bell_env(d), 1.6) * am * bell_env(d, .7)
    return x * 1.6 + 0.10 * clang(610, d, .12) * am


@sound(-6)
def slam():
    d = 0.6
    x = thump(210, 52, 0.17, d, 1.6) + lp(noise(d, 63), 1100) * ex(d, 0.07) * .9 + bp(noise(d, 64), 1500, 5000) * ex(d, 0.01) * .5 + clang(150, d, .1, .5) * .25
    return room(np.tanh(x * 1.2), 0.14, 0.22, 2600)


@sound(-13)
def charge():
    d = 0.45
    t = T(d)
    f = glide(200, 830, d, 1.4) * (1 + 0.012 * np.sin(2 * np.pi * 17 * t))
    x = lp(saw(f, d, 10) + saw(f * 1.5, d, 6) * .5, 3200) * (t / d) ** 1.2 * np.minimum(1, (d - t) / 0.02)
    return room(mix(.6, (0, x, .5), (.43, glass(1660, .16, .05), .4)), 0.07, 0.16, extra=.12)


@sound(-12)
def beam():
    d = 0.75
    t = T(d)
    x = saw(196, d, 20) + saw(197.6, d, 20) + saw(294, d, 14) * .7
    x = sweep_bp(x, 700 + 1900 * np.exp(-t / 0.25), .7)
    return x * (0.75 + 0.25 * np.sin(2 * np.pi * 31 * t)) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.18) + .12 * hp(noise(d, 65), 5000) * ex(d, .05)


@sound(-13)
def shield():
    d = 0.7
    parts = [(i * 0.028, glass(f, d - i * .03, 0.16, .006) * (1 + .15 * np.sin(2 * np.pi * 6 * T(d - i * .03))), .4) for i, f in enumerate([660, 880, 1320, 1760])]
    parts.append((0, sweep_bp(noise(.3, 66), glide(600, 3600, .3), 2) * bell_env(.3), .6))
    return room(mix(d, *parts), 0.14, 0.25, 6000, .15)


@sound(-14)
def jam():
    r = np.random.default_rng(67)
    x = np.concatenate([square(r.uniform(180, 1900), .034) * (r.random() > .2) for _ in range(9)])
    d = len(x) / SR
    n = noise(d + .001, 68)[:len(x)]
    return lp(crush(x * .7 + n * .35, 5, 4), 5200) * np.linspace(1, .35, len(x))


@sound(-9)
def root():
    d = 0.6
    t = T(d)
    rate = 34 + 62 * bell_env(d)
    p = (np.cumsum(rate) / SR) % 1
    pulses = np.diff(p, prepend=0) < -.5
    x = sg.fftconvolve(pulses.astype(float), modes([290, 540, 980, 1650], [.012, .009, .006, .003], [1, .8, .6, .3], .06))[:len(t)]
    return room(mix(.8, (0, x * bell_env(d, .5), .55), (.05, lp(noise(d, 69), 700) * ex(d, .16, .03), .6), (.02, thump(160, 70, .11, .4, .8), .8)), .1, .2)


@sound(-10)
def whip():
    d = 0.17
    swish = sweep_bp(noise(d, 71), glide(500, 5000, d, 1.6), 2) * (T(d) / d) ** 1.4
    crack = hp(noise(.12, 72), 1500) * ex(.12, .008) + sine(glide(1900, 500, .12), .12) * ex(.12, .018) * .6
    return room(mix(.36, (0, swish, 1.1), (d - .01, crack, 1)), .07, .2, 5000, .12)


@sound(-13)
def heal():
    parts = [(i * .07, glass(note(n), .8, .2, .01), .4) for i, n in enumerate(["A4", "D5", "F#5", "A5"])]
    parts.append((0, hp(noise(.6, 73), 5000) * bell_env(.6, 2), .06))
    return room(mix(1.0, *parts), .22, .35, 5000, .2)


@sound(-13)
def bloom():
    parts = [(i * .02, wood(note(n), .5, .13), .4) for i, n in enumerate(["D4", "A4", "D5", "F#5"])]
    parts += [(.06 + i * .055, glass(note(n), .5, .1, .004), .13) for i, n in enumerate(["A5", "D6", "E6", "A6"])]
    return room(mix(.8, *parts), .2, .32, 5000, .2)


@sound(-11)
def start():
    drum = thump(190, 82, .13, .5, .8) + lp(noise(.5, 74), 1600) * ex(.5, .03) * .5
    st = sum(saw(note(n) * k, .6) for n in ["B3", "F#4", "B4"] for k in (.997, 1.003))
    st = lp(st, 3200) * ex(.6, .2, .01)
    return room(mix(1.0, (0, drum, .8), (.15, drum, .8), (.3, drum, 1), (.3, st, .2)), .16, .24)


# ---------------------------------------------------------------- Kampf: Fangen

@sound(-12)
def throw():
    d = .32
    return sweep_bp(noise(d, 75), glide(420, 2100, d), 1.8) * bell_env(d, .8) * 1.5 + .16 * sine(glide(280, 760, d), d) * bell_env(d)


@sound(-9)
def capsule_hit():
    d = .5
    return room(clang(690, d, .11, 1) * .5 + thump(260, 130, .05, d, .5) * .7 + bp(noise(d, 76), 1800, 7000) * ex(d, .006) * .5, .09, .2, 5000, .1)


@sound(-7)
def caught():
    snap = modes([520, 1240, 2300], [.03, .02, .01], [1, .7, .5], .12) + .5 * bp(noise(.12, 77), 1500, 6000) * ex(.12, .004)
    parts = [(0, snap, .7)]
    for at, n, g in [(.12, "D5", .8), (.23, "A5", .8), (.34, "B5", .8), (.47, "D6", 1)]:
        parts += [(at, glass(note(n), .9, .22), .4 * g), (at, wood(note(n) / 2, .3, .07), .4 * g)]
    parts += [(.47, glass(note(n), 1.0, .32, .006), .2) for n in ["F#5", "A5"]]
    return room(mix(1.5, *parts), .22, .3, 5500, .3)


@sound(-9)
def escape():
    r = np.random.default_rng(78)
    parts = [(0, bp(noise(.3, 79), 700, 7000) * ex(.3, .035), 1), (0, thump(280, 120, .05, .3, 1), .7)]
    parts += [(.02 + .22 * r.random(), glass(r.uniform(1500, 4200), .2, .035, .0005), .22) for _ in range(9)]
    parts.append((.05, tri(glide(880, 210, .38), .38) * ex(.38, .16, .01), .35))
    return room(mix(.7, *parts), .1, .2)


# ---------------------------------------------------------------- Kampf: Elemente

@sound(-10)
def proc_fire():
    d = .6
    t = T(d)
    f = 350 + 2700 * np.exp(-((t - .1) / .13) ** 2)
    x = sweep_bp(noise(d, 81), f, .6) * np.minimum(1, t / .03) * np.exp(-t / .19) * 1.8
    return x + crackle(d, 45, 82, 900, 6000) * np.exp(-t / .3) * .8 + thump(150, 70, .1, d) * .5


@sound(-11)
def proc_electro():
    d = .42
    r = np.random.default_rng(83)
    out = np.zeros(len(T(d)))
    for at in (0, .055, .13, .19, .28):
        k = .08
        x = lp(hp(square(r.uniform(85, 130), k, 41) + noise(k, int(at * 1000)) * .8, 1000), 5500) * ex(k, .022, .0005) * 1.6
        i = int(at * SR)
        out[i:i + len(x)] += x[:len(out) - i] * (1 - at * 1.4)
    return np.tanh(out * 1.5) * .8 + .22 * sine(glide(2400, 900, d), d) * ex(d, .05)


@sound(-8)
def proc_terra():
    d = .6
    return room(mix(d, (0, thump(150, 55, .15, d, 1.2), 1), (0, crackle(d, 110, 84, 250, 1900) * ex(d, .2, .004), 2.4), (.09, thump(210, 95, .06, .4, .6), .5)), .08, .15, 1800, .1)


@sound(-10)
def proc_chaos():
    d = .62
    t = T(d)
    up = (t / .4) ** 2 * (t < .4) + np.exp(-(t - .4) / .07) * (t >= .4)
    x = sum(saw(f, d, 12) for f in (233, 247, 349, 370)) * .25
    x = sweep_bp(x, glide(400, 2600, d), .8) * (1 + .5 * np.sin(2 * np.pi * 43 * t))
    return room(x * up * 1.4 + mix(d, (.4, thump(200, 60, .07, .22, 1), .5))[:len(t)], .12, .25, 3000, .15)


# ---------------------------------------------------------------- Stimmen in der Funkbox: kurze Silben, keine Sprache

def syllable(f0, formants, d=.085, breath=.05, seed=0):
    t = T(d)
    src = saw(f0 * (1 + .06 * np.sin(np.pi * t / d)), d, 40) + breath * noise(d, seed)
    x = sum(sweep_bp(src, np.full(len(t), f), q) * g for f, q, g in formants)
    return x * np.minimum(1, t / .012) * np.minimum(1, (d - t) / .035)


VOWELS = [[(720, 6, 1), (1200, 7, .7), (2600, 8, .25)], [(480, 6, 1), (1800, 8, .55), (2500, 8, .3)], [(420, 6, 1), (820, 6, .7), (2400, 8, .15)], [(320, 6, 1), (2100, 9, .45), (2900, 9, .25)]]
for i, v in enumerate(VOWELS):
    SOUNDS["voice_%d" % i] = ((lambda v=v, i=i: syllable(196, v, seed=i)), -17)
for i, f in enumerate([880, 1175, 988]):
    SOUNDS["voice_ai_%d" % i] = ((lambda f=f: lp(tri(f, .06) + .3 * square(f, .06), 4200) * ex(.06, .03, .003)), -20)


# ---------------------------------------------------------------- Umgebung, läuft als Schleife

def loop(d, *layers, tail=2.0):
    """Schichten der Länge d + tail; das Ende wird unter den Anfang gelegt, dadurch hört man keine Naht"""
    n, m = int(d * SR), int(tail * SR)
    x = sum(layers)[:n + m]
    fade = np.linspace(0, 1, m)
    out = x[:n].copy()
    out[:m] = out[:m] * np.sqrt(fade) + x[n:n + m] * np.sqrt(1 - fade)
    return out


def slow(d, seed, rate=.18, lo=.3):
    """langsames Auf und Ab zwischen lo und 1"""
    r = np.random.default_rng(seed)
    k = int(d * rate * 2) + 4
    pts = r.random(k)
    return lo + (1 - lo) * np.interp(np.linspace(0, k - 1, len(T(d))), np.arange(k), pts)


def wind(d, seed, lo=180, hi=900):
    return bp(noise(d, seed), lo, hi) * slow(d, seed + 1, .22, .25) + .35 * bp(noise(d, seed + 2), hi, hi * 3) * slow(d, seed + 3, .3, .05)


def birds(d, seed, every=2.6, top=1.0):
    """Zwitschern: kurze gleitende Pfiffe in kleinen Gruppen"""
    r = np.random.default_rng(seed)
    out = np.zeros(len(T(d)))
    at = r.uniform(.3, 1.5)
    while at < d - 1.6:
        base, n, g, far = r.uniform(1900, 3600) * top, r.integers(2, 6), r.uniform(.25, 1), r.uniform(.15, .5)
        up = r.choice([.82, 1.22, 1.4])
        grp = np.zeros(int(1.4 * SR))
        for k in range(n):
            q = r.uniform(.05, .1)
            x = sine(glide(base, base * up, q), q) * bell_env(q, 1.2)
            i = int(k * r.uniform(.10, .15) * SR)
            grp[i:i + len(x)] += x[:len(grp) - i]
        grp = room(grp, .25, far, 5000, 0)
        i = int(at * SR)
        out[i:i + len(grp)] += grp[:len(out) - i] * g
        at += r.exponential(every) + .5
    return out


def hum(d, f, n=9, seed=0):
    r = np.random.default_rng(seed)
    return sum(sine(f * k * (1 + r.uniform(-.0008, .0008)), d) * g for k, g in zip(range(1, n), [.5, 1, .8, .5, .4, .2, .15, .1, .05]))


@ambient(-31)
def amb_forest():
    d = 26
    return loop(d - 2, wind(d, 101, 250, 1100) * .5, birds(d, 104, 2.0) * .55, birds(d, 105, 3.6, .62) * .4)


@ambient(-33)
def amb_field():
    d = 24
    t = T(d)
    crickets = sine(4150, d) * (np.sin(2 * np.pi * 21 * t) > .3) * (np.sin(2 * np.pi * .43 * t + .8 * np.sin(t * .7)) > .15)
    return loop(d - 2, wind(d, 111, 200, 800) * .8, lp(crickets, 6000) * .035, birds(d, 114, 5.0, .75) * .3)


@ambient(-32)
def amb_sun():
    d = 24
    r = np.random.default_rng(120)
    chimes = np.zeros(len(T(d)))
    at = 1.0
    while at < d - 3:
        x = room(glass(note(r.choice(["D5", "E5", "A5", "B5", "F#5"])), 1.6, .5, .01), .5, .5, 5000, .6) * r.uniform(.2, .8)
        i = int(at * SR)
        chimes[i:i + len(x)] += x[:len(chimes) - i]
        at += r.exponential(2.2) + .6
    return loop(d - 2, wind(d, 121, 220, 900) * .7, chimes * .13, birds(d, 124, 4.0) * .3)


@ambient(-31)
def amb_ruins():
    d = 24
    r = np.random.default_rng(130)
    metal = np.zeros(len(T(d)))
    for _ in range(5):
        x = room(clang(r.uniform(110, 240), 1.4, .3, .5) * bell_env(1.4, .4), .6, .8, 1500, .6)
        i = int(r.uniform(1, d - 4) * SR)
        metal[i:i + len(x)] += x[:len(metal) - i] * r.uniform(.3, 1)
    howl = sweep_bp(noise(d, 131), 380 + 260 * slow(d, 132, .25, 0), 9) * slow(d, 133, .2, .1)
    return loop(d - 2, wind(d, 134, 140, 620), howl * 2.0, metal * .10)


@ambient(-31)
def amb_cave():
    d = 24
    r = np.random.default_rng(140)
    drops = np.zeros(len(T(d)))
    at = .6
    while at < d - 3:
        f = r.uniform(900, 2100)
        x = room(sine(glide(f, f * 1.7, .07), .07) * ex(.07, .016, .002), .55, 1.2, 3500, 1.6) * r.uniform(.25, 1)
        i = int(at * SR)
        drops[i:i + len(x)] += x[:len(drops) - i]
        at += r.exponential(1.2) + .2
    return loop(d - 2, lp(noise(d, 141), 260) * slow(d, 142, .15, .5) * 1.6, drops * .5, hum(d, 55, 6, 3) * .05 * slow(d, 143, .1, .2))


@ambient(-34)
def amb_ship():
    d = 20
    return loop(d - 2, hum(d, 60, 9, 1) * .16 * slow(d, 151, .3, .7), bp(noise(d, 152), 300, 1500) * .28, lp(noise(d, 153), 200) * 1.2, crackle(d, .5, 154, 2000, 7000) * .5)


@ambient(-31)
def amb_wreck():
    d = 22
    fire = crackle(d, 14, 161, 700, 5000) * .7 + bp(noise(d, 162), 200, 700) * slow(d, 163, 1.2, .3) * .4
    return loop(d - 2, wind(d, 164, 180, 800) * .7, fire * .8, birds(d, 166, 7.0, .8) * .18)


# ---------------------------------------------------------------- Ausgabe

def loudness(x):
    """Lautheit in dB nach der K-Kurve (betont, was das Ohr betont), lauteste 60 ms"""
    y = flt(x, "high", 60, 2)
    y = y + .58 * flt(y, "high", 1600, 1)
    n = int(.06 * SR)
    p = np.convolve(y ** 2, np.ones(n) / n, "same") if len(y) < SR * 4 else np.array([np.mean(y ** 2)])
    return 10 * np.log10(np.max(p) + 1e-12)


def finish(x, level, fade=True):
    x = flt(np.nan_to_num(np.asarray(x, float)), "high", 45, 2)
    x = x - 0.62 * flt(x, "low", 170, 1)   # Tiefen zurücknehmen, sonst frisst der unhörbare Bass die Lautstärke
    x = x / (np.max(np.abs(x)) + 1e-9)
    if fade:
        # Stille am Ende abschneiden, weich auslaufen
        keep = np.nonzero(np.abs(x) > .0015)[0]
        x = x[:min(len(x), keep[-1] + int(.02 * SR))]
        n = min(len(x) // 3, int(.02 * SR))
        x[-n:] *= np.linspace(1, 0, n)
    x *= 10 ** ((level - 2 - loudness(x)) / 20)
    top = np.max(np.abs(x))
    if top > .7:
        # weich begrenzen statt übersteuern
        x = np.where(np.abs(x) > .7, np.sign(x) * (.7 + .27 * np.tanh((np.abs(x) - .7) / .27)), x)
    return x


def save_wav(path, x):
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def one(name):
    if name in SOUNDS:
        f, level = SOUNDS[name]
        x = finish(f(), level)
        save_wav(os.path.join(OUT, name + ".wav"), x)
    else:
        f, level = AMB[name]
        x = finish(f(), level, False)
        tmp = os.path.join(OUT, name + ".tmp.wav")
        save_wav(tmp, x)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-ar", "32000", "-ac", "1", "-c:a", "libvorbis", "-q:a", "2", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", os.path.join(OUT, name + ".ogg")], check=True)
        os.remove(tmp)
    sp = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2
    fr = np.fft.rfftfreq(len(x), 1 / SR)
    return "%-13s %5.2f s  Lautheit %6.1f  Spitze %.2f  Schwerpunkt %5d Hz  über 200 Hz %3d %%" % (
        name, len(x) / SR, loudness(x), np.max(np.abs(x)), np.sum(sp * fr) / np.sum(sp), 100 * np.sum(sp[fr > 200]) / np.sum(sp))


if __name__ == "__main__":
    from multiprocessing import Pool
    os.makedirs(OUT, exist_ok=True)
    names = [a for a in sys.argv[1:] if not a.startswith("--")] or list(SOUNDS) + list(AMB)
    with Pool(4) as p:
        for line in p.imap(one, names):
            print(line)

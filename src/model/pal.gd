class_name Pal
extends RefCounted
## Farben aller 3D-Modelle. Der Alpha-Wert trägt den Werkstoff bzw. den Leuchtkanal
## (Kennzahl / 32), damit der Shader ohne Texturen auskommt.
## Kennzahlen 0–15: Werkstoff · 16–31: Leuchtkanal.

enum M { PAINT = 0, METAL = 1, WOOD = 2, LEAF = 3, GLASS = 4, RUBBER = 5, STONE = 6, CLOTH = 7 }
## Leuchtkanäle: ON leuchtet immer, EYE blinzelt, CHARGE folgt der Ladung, HEAT der Hitze,
## STEP_0 … STEP_7 gehen nacheinander mit der Ladung an.
enum G { ON = 16, EYE = 17, CHARGE = 18, HEAT = 19, ALERT = 20, STEP_0 = 21 }


static func c(hex: String, mat: int = M.PAINT) -> Color:
	var col := Color.html(hex)
	col.a = (float(mat) + 0.5) / 32.0
	return col


static func glow(hex: String, channel: int = G.ON) -> Color:
	return c(hex, channel)


## Leuchtsegment i (0–7): geht an, sobald die Ladung (i + 1) / 8 erreicht.
static func step(hex: String, i: int) -> Color:
	return c(hex, G.STEP_0 + clampi(i, 0, 7))


static func light(col: Color, amount := 0.14) -> Color:
	var r := col.lerp(Color(1, 1, 1, col.a), amount)
	r.a = col.a
	return r


static func dark(col: Color, amount := 0.2) -> Color:
	var r := col.lerp(Color(0.09, 0.12, 0.24, col.a), amount)
	r.a = col.a
	return r


static func mix(a: Color, b: Color, t: float) -> Color:
	var r := a.lerp(b, t)
	r.a = a.a
	return r


# ---------- Factory 10: Stahl, Gelb, Warnstreifen ----------
static var STEEL := c("cbd5e4", M.METAL)
static var STEEL_MID := c("98a5bb", M.METAL)
static var STEEL_DARK := c("66748f", M.METAL)
static var GRAPHITE := c("3e4a64", M.METAL)
static var BLACK := c("27314a", M.RUBBER)
static var YELLOW := c("f7c52f")
static var YELLOW_DARK := c("cf961a")
static var ORANGE := c("ee7a2b")
static var RED := c("d8433a")
static var WHITE := c("f4f6fa")
static var CHROME := c("eef3fb", M.METAL)

# ---------- Solaris: Holz, Blatt, Creme, Blüte ----------
static var WOOD := c("c99762", M.WOOD)
static var WOOD_LIGHT := c("e3bd8b", M.WOOD)
static var BARK := c("8a5f3f", M.WOOD)
static var BARK_DARK := c("5f4030", M.WOOD)
static var LEAF := c("56b25b", M.LEAF)
static var LEAF_LIGHT := c("93d267", M.LEAF)
static var LEAF_DARK := c("2f8653", M.LEAF)
static var CREAM := c("f6ecd6")
static var CREAM_DARK := c("d9c6a2")
static var GOLD := c("eebb3a")
static var PINK := c("f291b6")
static var PINK_DARK := c("d45f92")
static var VIOLET := c("a56bdb")
static var VIOLET_DARK := c("7446ab")
static var CORAL := c("f2725c")
static var TEAL := c("2aa79b")

# ---------- Monarc ----------
static var SLATE := c("6f8fb0", M.METAL)
static var SLATE_LIGHT := c("a4bfd6", M.METAL)
static var SLATE_DARK := c("3f5876", M.METAL)
static var CAPE := c("2456b8", M.CLOTH)
static var CAPE_DARK := c("1b3f8c", M.CLOTH)

# ---------- Leuchtfarben ----------
static var EYE_F10 := glow("ffe9a0", G.EYE)
static var EYE_SOL := glow("fff3b8", G.EYE)
static var EYE_CYAN := glow("a8f0ff", G.EYE)
static var GLOW_CYAN := glow("7fe6ff")
static var GLOW_AMBER := glow("ffc94a")
static var GLOW_RED := glow("ff5a48")
static var GLOW_GREEN := glow("a6f27c")

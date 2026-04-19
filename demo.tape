# Ai-Astra 60-second demo — VHS tape script
# Requires: https://github.com/charmbracelet/vhs
# Regenerate real GIF with:  vhs demo.tape  (outputs docs/demo.gif)

Output docs/demo.gif

Set FontSize    14
Set Width       900
Set Height      520
Set Theme       "GitHub Dark"
Set Padding     20
Set TypingSpeed 45ms
Set PlaybackSpeed 1

# ── Act 1: init ──────────────────────────────────────────────
Type "npx ai-astra init --claude"
Enter
Sleep 4s

# ── Act 2: list ──────────────────────────────────────────────
Type "astra list"
Enter
Sleep 5s

# ── Act 3: run (money shot — structured prompt) ──────────────
Type "astra run debugging.root-cause-analysis --adapter claude"
Enter
Sleep 8s

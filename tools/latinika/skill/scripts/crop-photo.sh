#!/bin/bash
# crop-photo.sh ΦΩΤΟ [ΦΑΚΕΛΟΣ] [N=6] [ΣΤΡΟΦΗ=auto|0|90|180|270]
#   Κόβει τη φωτογραφία του φυλλαδίου (iPhone JPG/HEIC) σε N οριζόντιες λωρίδες,
#   με μικρή επικάλυψη ώστε καμία γραμμή να μη μείνει κομμένη στη μέση.
#   Το μοντέλο διαβάζει ΜΙΑ φορά την καθεμία (Read), με τη σειρά: strip-1 = κορυφή.
#
#   ⭐ XXXII (30/11/26): η δουλειά γίνεται στο crop-photo.swift (CoreGraphics). Το παλιό
#   `sips -r` + `sips -c --cropOffset` σε macOS 26 έκοβε ΛΑΘΟΣ: offset 0 = κέντρο, οι άλλες
#   λωρίδες σε πλάγιες συντεταγμένες, η τελευταία = όλη η σελίδα — και το `sips -g orientation`
#   έλεγε <nil> ενώ το JPG είχε EXIF 6. Το Swift διαβάζει το EXIF με ImageIO, ψήνει τη στροφή
#   στα pixel και κόβει με CGRect (πάνω-αριστερά αρχή).
#   auto: EXIF 3/6/8 → 180/90/270· χωρίς σημαία και πλάτος > ύψος → 90 (XXVI).
#   Λωρίδες ανάποδα; δώσε 4ο όρισμα 270.
set -euo pipefail
IMG="${1:?χρήση: crop-photo.sh ΦΩΤΟ [ΦΑΚΕΛΟΣ] [N] [ΣΤΡΟΦΗ]}"
OUT="${2:-${TMPDIR:-/tmp}/latinika-photo}"
N="${3:-6}"
mkdir -p "$OUT"
exec swift "$(cd "$(dirname "$0")" && pwd)/crop-photo.swift" "$IMG" "$OUT" "$N" "${4:-auto}"

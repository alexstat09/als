// crop-photo.swift ΦΩΤΟ ΦΑΚΕΛΟΣ N ΣΤΡΟΦΗ(0|90|180|270|auto)
// XXXII (30/11/26): το `sips --cropOffset` σε macOS 26 κόβει ΛΑΘΟΣ — offset 0 = κέντρο,
// και μετά από `sips -r` μετράει σε ΠΛΑΓΙΕΣ συντεταγμένες· οι λωρίδες έβγαιναν ανακατεμένες
// και η τελευταία = όλη η σελίδα. Εδώ: CoreGraphics ζωγραφίζει την εικόνα ΟΡΘΙΑ σε νέο
// bitmap (EXIF + στροφή ψημένα στα pixel) και κόβει με CGRect. Καμία εξάρτηση.
import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let a = CommandLine.arguments
guard a.count >= 5 else { print("χρήση: crop-photo.swift ΦΩΤΟ ΦΑΚΕΛΟΣ N ΣΤΡΟΦΗ"); exit(2) }
let src = URL(fileURLWithPath: a[1]), out = URL(fileURLWithPath: a[2]), n = Int(a[3]) ?? 6
guard let isrc = CGImageSourceCreateWithURL(src as CFURL, nil),
      let img = CGImageSourceCreateImageAtIndex(isrc, 0, nil) else { print("✗ δεν διαβάζεται: \(a[1])"); exit(1) }
let props = CGImageSourceCopyPropertiesAtIndex(isrc, 0, nil) as? [CFString: Any] ?? [:]
let exif = (props[kCGImagePropertyOrientation] as? Int) ?? 1
var deg = 0
switch a[4] {
case "auto":
  switch exif { case 3: deg = 180; case 6: deg = 90; case 8: deg = 270
  default: deg = img.width > img.height ? 90 : 0 }   // όρθια σελίδα με πλάγια pixel χωρίς σημαία (XXVI)
default: deg = Int(a[4]) ?? 0
}
let (W, H) = (deg == 90 || deg == 270) ? (img.height, img.width) : (img.width, img.height)
let cs = CGColorSpaceCreateDeviceRGB()
guard let ctx = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: 0, space: cs,
                          bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { exit(1) }
// στροφή δεξιόστροφα κατά deg (όπως το sips -r)
ctx.translateBy(x: CGFloat(W) / 2, y: CGFloat(H) / 2)
ctx.rotate(by: -CGFloat(deg) * .pi / 180)
ctx.draw(img, in: CGRect(x: -CGFloat(img.width) / 2, y: -CGFloat(img.height) / 2, width: CGFloat(img.width), height: CGFloat(img.height)))
guard let up = ctx.makeImage() else { exit(1) }
let step = H / n, ov = step / 10
print("όρθια: \(W)×\(H) (EXIF \(exif), στροφή \(deg)°) → \(n) λωρίδες ~\(step + ov)px, επικάλυψη \(ov)px")
for i in 0..<n {
  let y = max(0, i * step - (i > 0 ? ov : 0))
  var hh = step + (i > 0 ? ov : 0) + (i < n - 1 ? ov : 0)
  if y + hh > H { hh = H - y }
  guard let strip = up.cropping(to: CGRect(x: 0, y: y, width: W, height: hh)) else { exit(1) }
  // σμίκρυνση ώστε η μεγάλη πλευρά ≤ 1600 (μεγαλύτερο το κόβει έτσι κι αλλιώς το μοντέλο)
  let s = min(1.0, 1600.0 / Double(max(W, hh)))
  let w2 = Int(Double(W) * s), h2 = Int(Double(hh) * s)
  let c2 = CGContext(data: nil, width: w2, height: h2, bitsPerComponent: 8, bytesPerRow: 0, space: cs,
                     bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  c2.interpolationQuality = .high
  c2.draw(strip, in: CGRect(x: 0, y: 0, width: w2, height: h2))
  let f = out.appendingPathComponent("strip-\(i + 1).png")
  let d = CGImageDestinationCreateWithURL(f as CFURL, UTType.png.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(d, c2.makeImage()!, nil)
  CGImageDestinationFinalize(d)
  print("  \(f.path)   (y=\(y), h=\(hh))")
}

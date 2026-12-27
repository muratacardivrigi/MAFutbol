// Simge üretir: swift scripts/simge.swift  → docs/simge-*.png + AppIcon.icns
import AppKit
func ciz(_ n: Int, mac: Bool, _ yol: String) {
    let r = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: n, pixelsHigh: n, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState(); NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: r)
    let b = CGFloat(n), k = mac ? b * 0.098 : 0, kare = NSRect(x: k, y: k, width: b - 2 * k, height: b - 2 * k), g = kare.width
    let zemin = mac ? NSBezierPath(roundedRect: kare, xRadius: g * 0.225, yRadius: g * 0.225) : NSBezierPath(rect: kare)
    zemin.addClip()
    NSGradient(colors: [NSColor(srgbRed: 0.05, green: 0.58, blue: 0.53, alpha: 1), NSColor(srgbRed: 0.11, green: 0.31, blue: 0.85, alpha: 1), NSColor(srgbRed: 0.49, green: 0.13, blue: 0.81, alpha: 1)])!.draw(in: kare, angle: -50)
    let m = NSPoint(x: kare.midX, y: kare.midY), R = g * 0.33
    NSShadow().then { $0.shadowBlurRadius = g * 0.05; $0.shadowOffset = NSSize(width: 0, height: -g * 0.02); $0.shadowColor = .black.withAlphaComponent(0.4); $0.set() }
    let top = NSBezierPath(ovalIn: NSRect(x: m.x - R, y: m.y - R, width: 2 * R, height: 2 * R)); NSColor.white.setFill(); top.fill()
    NSShadow().set(); top.addClip()
    func p(_ a: CGFloat, _ u: CGFloat) -> NSPoint { let t = a * .pi / 180; return NSPoint(x: m.x + cos(t) * u, y: m.y + sin(t) * u) }
    let koyu = NSColor(srgbRed: 0.06, green: 0.09, blue: 0.15, alpha: 1); koyu.set()
    let bes = NSBezierPath(); for i in 0..<5 { let q = p(90 + CGFloat(i) * 72, R * 0.38); i == 0 ? bes.move(to: q) : bes.line(to: q) }; bes.close(); bes.fill()
    for i in 0..<5 {
        let a = 90 + CGFloat(i) * 72
        let c = NSBezierPath(); c.lineWidth = R * 0.075; c.move(to: p(a, R * 0.36)); c.line(to: p(a, R * 0.72)); c.line(to: p(a + 36, R * 0.86)); c.move(to: p(a, R * 0.72)); c.line(to: p(a - 36, R * 0.86)); c.stroke()
        let d = NSBezierPath(); d.move(to: p(a, R * 0.70)); d.line(to: p(a + 19, R * 0.86)); d.line(to: p(a + 15, R * 1.1)); d.line(to: p(a - 15, R * 1.1)); d.line(to: p(a - 19, R * 0.86)); d.close(); d.fill()
    }
    NSGraphicsContext.restoreGraphicsState(); try! r.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: yol))
}
extension NSShadow { func then(_ f: (NSShadow) -> Void) { f(self) } }
ciz(180, mac: false, "docs/simge-180.png"); ciz(512, mac: false, "docs/simge-512.png")
try? FileManager.default.createDirectory(atPath: "AppIcon.iconset", withIntermediateDirectories: true)
for s in [16, 32, 128, 256, 512] { ciz(s, mac: true, "AppIcon.iconset/icon_\(s)x\(s).png"); ciz(s * 2, mac: true, "AppIcon.iconset/icon_\(s)x\(s)@2x.png") }

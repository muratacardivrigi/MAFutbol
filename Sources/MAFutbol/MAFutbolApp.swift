import SwiftUI
import WebKit

// Mac penceresi. Ekranların tamamı docs/ klasöründeki sayfadır (iPhone ve iPad ile aynı);
// deploy.sh onu Resources/web içine kopyalar, uygulama internetteki adrese bağlı DEĞİLDİR.

/// Sayfa dosyalarını uygulamanın içinden verir. file:// yerine sabit bir adres: favoriler kalıcı saklanır.
final class SayfaDosyalari: NSObject, WKURLSchemeHandler {
    static let sema = "mafutbol"
    private let kok: URL = (Bundle.main.resourceURL ?? Bundle.main.bundleURL).appendingPathComponent("web", isDirectory: true)
    private let tur = ["html": "text/html", "js": "text/javascript", "css": "text/css", "png": "image/png", "webmanifest": "application/manifest+json"]

    func webView(_ webView: WKWebView, start gorev: any WKURLSchemeTask) {
        guard let u = gorev.request.url else { return gorev.didFailWithError(URLError(.badURL)) }
        let ad = u.lastPathComponent.isEmpty || u.lastPathComponent == "/" ? "index.html" : u.lastPathComponent
        // Yalnız düz dosya adı: klasör dışına çıkılamaz.
        guard let t = tur[(ad as NSString).pathExtension], let veri = try? Data(contentsOf: kok.appendingPathComponent(ad)),
              let y = HTTPURLResponse(url: u, statusCode: 200, httpVersion: "HTTP/1.1",
                                      headerFields: ["Content-Type": t.hasPrefix("text") ? t + "; charset=utf-8" : t, "Cache-Control": "no-store"])
        else { return gorev.didFailWithError(URLError(.fileDoesNotExist)) }
        gorev.didReceive(y); gorev.didReceive(veri); gorev.didFinish()
    }
    func webView(_ webView: WKWebView, stop gorev: any WKURLSchemeTask) {}
}

@MainActor
final class Sayfa: NSObject, ObservableObject, WKNavigationDelegate {
    let gorunum: WKWebView

    override init() {
        let a = WKWebViewConfiguration()
        a.setURLSchemeHandler(SayfaDosyalari(), forURLScheme: SayfaDosyalari.sema)
        a.userContentController.addScriptMessageHandler(MacTakvimi(), contentWorld: .page, name: "takvim")
        gorunum = WKWebView(frame: .zero, configuration: a)
        super.init()
        gorunum.navigationDelegate = self
        gorunum.allowsBackForwardNavigationGestures = true
        gorunum.underPageBackgroundColor = NSColor(red: 0.05, green: 0.07, blue: 0.09, alpha: 1)
        ac()
    }
    private func ac() { gorunum.load(URLRequest(url: URL(string: "\(SayfaDosyalari.sema)://uygulama/index.html")!)) }
    func calistir(_ js: String) { gorunum.evaluateJavaScript(js, completionHandler: nil) }

    // Sayfa kendi adresinden başka yere gidemez.
    func webView(_ webView: WKWebView, decidePolicyFor e: WKNavigationAction) async -> WKNavigationActionPolicy {
        e.request.url?.scheme == SayfaDosyalari.sema ? .allow : .cancel
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { ac() }
}

struct SayfaKutusu: NSViewRepresentable {
    let sayfa: Sayfa
    func makeNSView(context: Context) -> WKWebView { sayfa.gorunum }
    func updateNSView(_ v: WKWebView, context: Context) {}
}

@main
struct MAFutbolApp: App {
    @StateObject private var sayfa = Sayfa()
    private let sekmeler = [("Maçlar", "mac"), ("Takvim", "takvim"), ("Ligler", "lig"), ("Puan Durumu", "puan"), ("Takımlarım", "takim")]

    var body: some Scene {
        Window("Futbol", id: "ana") {
            SayfaKutusu(sayfa: sayfa)
                .ignoresSafeArea()
                .frame(minWidth: 400, minHeight: 600)
                .preferredColorScheme(.dark)
        }
        .windowStyle(.hiddenTitleBar)
        .defaultSize(width: 860, height: 1000)
        .commands {
            CommandGroup(replacing: .newItem) {}
            CommandGroup(replacing: .appSettings) { Button("Ayarlar…") { sayfa.calistir("Futbol.ayarlar()") }.keyboardShortcut(",") }
            CommandMenu("Futbol") {
                ForEach(Array(sekmeler.enumerated()), id: \.offset) { i, s in
                    Button(s.0) { sayfa.calistir("Futbol.sekme('\(s.1)')") }.keyboardShortcut(KeyEquivalent(Character("\(i + 1)")))
                }
                Divider()
                Button("Yenile") { sayfa.calistir("Futbol.yenile()") }.keyboardShortcut("r")
            }
        }
    }
}

import SwiftUI
import WebKit

// Mac penceresi. Ekranların tamamı docs/ klasöründeki sayfadır (iPhone ve iPad ile aynı);
// deploy.sh onu Resources/web içine kopyalar, uygulama internetteki adrese bağlı DEĞİLDİR.

/// Sayfa dosyalarını uygulamanın içinden verir. file:// yerine sabit bir adres: favoriler kalıcı saklanır.
final class SayfaDosyalari: NSObject, WKURLSchemeHandler {
    static let sema = "mafutbol"
    private let kok: URL = (Bundle.main.resourceURL ?? Bundle.main.bundleURL).appendingPathComponent("web", isDirectory: true)
    private let tur = ["html": "text/html", "js": "text/javascript", "css": "text/css", "png": "image/png", "jpg": "image/jpeg", "webmanifest": "application/manifest+json"]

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
        a.preferences.inactiveSchedulingPolicy = .none   // görünmezken de takvim denetimi çalışsın
        a.setURLSchemeHandler(SayfaDosyalari(), forURLScheme: SayfaDosyalari.sema)
        a.userContentController.addScriptMessageHandler(MacTakvimi(), contentWorld: .page, name: "takvim")
        gorunum = WKWebView(frame: .zero, configuration: a)
        super.init()
        gorunum.navigationDelegate = self
        gorunum.allowsBackForwardNavigationGestures = true
        gorunum.underPageBackgroundColor = NSColor(red: 0.05, green: 0.07, blue: 0.09, alpha: 1)
        ac()
        DistributedNotificationCenter.default().addObserver(forName: ArkaPlan.haber, object: nil, queue: .main) { [weak self] _ in MainActor.assumeIsolated { self?.denetle() } }
    }
    private func ac() { gorunum.load(URLRequest(url: URL(string: "\(SayfaDosyalari.sema)://uygulama/index.html")!)) }
    /// Günlük iş uygulamayı açık bulunca denetimi burası yapar; sonuç aynı kayda yazılır.
    private func denetle() {
        Task {
            let r = try? await gorunum.callAsyncJavaScript("return JSON.stringify(await Futbol.denetle())", contentWorld: .page) as? String
            let k = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Library/Logs/MAFutbol.log")
            guard let d = try? FileHandle(forWritingTo: k) else { return }
            defer { try? d.close() }
            _ = try? d.seekToEnd(); try? d.write(contentsOf: Data("\(Date().formatted(.iso8601)) açık uygulama: \(r ?? "yanıt yok")\n".utf8))
        }
    }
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

/// Her gün launchd çağırır (deploy.sh kurar): pencere açmadan maç saatlerini yeniler, takvimi düzeltir ve kapanır.
/// Uygulama zaten açıksa işi ona bırakır; aynı kayıtlara iki süreç birden dokunmaz.
@MainActor
final class ArkaPlan: NSObject, NSApplicationDelegate {
    nonisolated static let haber = Notification.Name("app.mafutbol.denetle")
    private var sayfa: Sayfa?

    static func calistir() {
        sleep(15)   // oturum yeni açıldıysa internet gelsin
        if NSRunningApplication.runningApplications(withBundleIdentifier: "app.mafutbol").contains(where: { $0 != .current }) {
            DistributedNotificationCenter.default().postNotificationName(haber, object: nil, userInfo: nil, deliverImmediately: true)
            return yaz("uygulama açık, denetim ona bırakıldı")
        }
        let u = NSApplication.shared, d = ArkaPlan(); u.setActivationPolicy(.prohibited); u.delegate = d; withExtendedLifetime(d) { u.run() }
    }
    private static func yaz(_ s: String) { print(Date().formatted(.iso8601), s); fflush(stdout) }

    func applicationDidFinishLaunching(_ n: Notification) {
        let s = Sayfa(); sayfa = s
        Task { try? await Task.sleep(for: .seconds(300)); Self.yaz("süre doldu"); exit(1) }
        Task {
            while s.gorunum.isLoading { try? await Task.sleep(for: .milliseconds(200)) }
            do { let r = try await s.gorunum.callAsyncJavaScript("return JSON.stringify(await Futbol.denetle())", contentWorld: .page); Self.yaz(r as? String ?? "yanıt yok") }
            catch { Self.yaz("hata: \(error.localizedDescription)"); exit(1) }
            try? await Task.sleep(for: .seconds(2)); exit(0)   // kayıtlar diske insin
        }
    }
    // Denetim sürerken uygulama açılmak istenirse yerini ona bırakır.
    func applicationShouldHandleReopen(_ u: NSApplication, hasVisibleWindows: Bool) -> Bool {
        let p = Process(); p.executableURL = URL(fileURLWithPath: "/usr/bin/open"); p.arguments = ["-n", Bundle.main.bundlePath]; try? p.run(); exit(0)
    }
}

@main
enum Giris {
    @MainActor static func main() { if CommandLine.arguments.contains("--arkaplan") { ArkaPlan.calistir() } else { MAFutbolApp.main() } }
}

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

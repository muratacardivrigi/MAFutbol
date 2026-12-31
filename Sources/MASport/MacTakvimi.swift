import EventKit
import WebKit

/// Sayfada seçilen maçları ve günlük özetleri Apple Takvim'deki ayrı "MASport" takvimine yazar; iCloud öbür cihazlara taşır.
/// Yalnız kendi takvimindeki, notunda kendi işareti olan ve henüz başlamamış kayıtlara dokunur.
@MainActor
final class MacTakvimi: NSObject, WKScriptMessageHandlerWithReply {
    private struct Mac { let no: String, bas: Date, dk: [Double], sure: Double, ad: String, not: String, yer: String }
    private let depo = EKEventStore()
    private static let ad = "MASport", eskiAd = "MAFutbol", isaret = "MASport kodu: ", eskiIsaret = ["MAFutbol kodu: ", "MAFutbol no: "], kayit = "takvimKimligi"

    func userContentController(_ c: WKUserContentController, didReceive ileti: WKScriptMessage) async -> (Any?, String?) {
        guard ileti.frameInfo.isMainFrame, ileti.frameInfo.securityOrigin.protocol == SayfaDosyalari.sema,
              let g = ileti.body as? [String: Any], let l = g["maclar"] as? [[String: Any]] else { return (["hata": "istek"], nil) }
        let maclar = l.compactMap { m -> Mac? in
            guard let no = m["i"] as? String, let t = m["t"] as? Double, let dk = m["dk"] as? [Double], let sure = m["sure"] as? Double, let ad = m["ad"] as? String else { return nil }
            return Mac(no: no, bas: Date(timeIntervalSince1970: t / 1000), dk: dk, sure: sure, ad: ad, not: m["not"] as? String ?? "", yer: m["yer"] as? String ?? "")
        }
        guard (try? await depo.requestFullAccessToEvents()) == true else { return (["hata": "izin"], nil) }
        do {
            let t = try takvim()
            try yaz(maclar, t, tam: g["tam"] as? Bool ?? false, kaldir: Set((g["kaldir"] as? [String] ?? []).map(Self.kod)))
            return (["sayi": maclar.count, "icloud": Self.icloudMu(t.source)], nil)
        } catch { depo.reset(); return (["hata": "yazma"], nil) }
    }

    // Notta rakam kalmasın: iPhone 9 haneli maç numarasını telefon numarası sanıp "Ara" düğmesi gösteriyor.
    private static func kod(_ no: String) -> String { String(no.map { $0.isASCII && $0.isNumber ? Array("ABCDEFGHIJ")[$0.wholeNumberValue!] : $0 }) }
    /// Kaydın kodu; eski sürümlerin işaretleri de tanınır, kayıt yeniden yazılırken düzelir.
    private static func kodOku(_ not: String?) -> String? {
        for i in [isaret] + eskiIsaret { if let r = not?.range(of: i) { return kod(not![r.upperBound...].trimmingCharacters(in: .whitespacesAndNewlines)) } }
        return nil
    }
    private static func icloudMu(_ s: EKSource?) -> Bool { s?.sourceType == .calDAV && s?.title.lowercased() == "icloud" }

    /// Uygulamanın adı değişti: eski takvim olduğu gibi kalır, yalnız adı yenilenir. Kullanıcının verdiği ada dokunulmaz.
    private func adDuzelt(_ t: EKCalendar) -> EKCalendar { if t.title == Self.eskiAd { t.title = Self.ad; try? depo.saveCalendar(t, commit: true) }; return t }
    private func takvim() throws -> EKCalendar {
        let d = UserDefaults.standard
        if let k = d.string(forKey: Self.kayit), let t = depo.calendar(withIdentifier: k) { return adDuzelt(t) }
        let var_ = depo.calendars(for: .event).filter { [Self.ad, Self.eskiAd].contains($0.title) && $0.allowsContentModifications }
        if let t = var_.first(where: { Self.icloudMu($0.source) }) ?? var_.first { d.set(t.calendarIdentifier, forKey: Self.kayit); return adDuzelt(t) }
        let t = EKCalendar(for: .event, eventStore: depo)
        t.title = Self.ad; t.cgColor = NSColor.systemGreen.cgColor
        t.source = depo.sources.first(where: Self.icloudMu) ?? depo.defaultCalendarForNewEvents?.source ?? depo.sources.first { $0.sourceType == .local }
        try depo.saveCalendar(t, commit: true); d.set(t.calendarIdentifier, forKey: Self.kayit)
        return t
    }

    private func yaz(_ maclar: [Mac], _ t: EKCalendar, tam: Bool, kaldir: Set<String>) throws {
        let simdi = Date(), aralik = depo.predicateForEvents(withStart: simdi, end: simdi.addingTimeInterval(400 * 86400), calendars: [t])
        var eski: [String: EKEvent] = [:]
        for e in depo.events(matching: aralik) where e.startDate > simdi {
            guard let no = Self.kodOku(e.notes) else { continue }
            if eski[no] != nil { try depo.remove(e, span: .thisEvent, commit: false) } else { eski[no] = e }
        }
        for m in maclar {
            let e = eski.removeValue(forKey: Self.kod(m.no)) ?? EKEvent(eventStore: depo), once = m.dk.map { -$0 * 60 }.sorted(), son = m.bas.addingTimeInterval(m.sure * 60), not = m.not + "\n" + Self.isaret + Self.kod(m.no)
            if e.calendar != nil, e.title == m.ad, e.startDate == m.bas, e.endDate == son, e.notes == not, (e.location ?? "") == m.yer, (e.alarms ?? []).map(\.relativeOffset).sorted() == once { continue }
            e.calendar = t; e.title = m.ad; e.startDate = m.bas; e.endDate = son
            e.location = m.yer.isEmpty ? nil : m.yer; e.notes = not; e.availability = .free; e.alarms = once.map { EKAlarm(relativeOffset: $0) }
            try depo.save(e, span: .thisEvent, commit: false)
        }
        for (no, e) in eski where tam || kaldir.contains(no) { try depo.remove(e, span: .thisEvent, commit: false) }
        try depo.commit()
    }
}

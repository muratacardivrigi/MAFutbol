// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "MASport",
    platforms: [.macOS(.v14)],
    targets: [.executableTarget(name: "MASport", path: "Sources/MASport")]
)

// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "MAFutbol",
    platforms: [.macOS(.v14)],
    targets: [.executableTarget(name: "MAFutbol", path: "Sources/MAFutbol")]
)

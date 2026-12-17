// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "brasil-cartao-nacional-de-saude-with-swift",
    platforms: [.macOS(.v10_15), .iOS(.v13), .tvOS(.v13), .watchOS(.v6)],
    products: [
        .library(name: "PublicProjectsBrasilCartaoNacionalDeSaude", targets: ["PublicProjectsBrasilCartaoNacionalDeSaude"]),
    ],
    targets: [
        .target(name: "PublicProjectsBrasilCartaoNacionalDeSaude", path: "implementations/swift/Sources/PublicProjectsBrasilCartaoNacionalDeSaude"),
        .testTarget(name: "PublicProjectsBrasilCartaoNacionalDeSaudeTests", dependencies: ["PublicProjectsBrasilCartaoNacionalDeSaude"], path: "implementations/swift/Tests/PublicProjectsBrasilCartaoNacionalDeSaudeTests"),
    ]
)

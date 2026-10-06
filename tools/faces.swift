import Vision
import AppKit
// prints: file  faceTop faceBottom faceCenterX (fractions; y from top) width height, or NONE width height
for path in CommandLine.arguments.dropFirst() {
    guard let img = NSImage(contentsOfFile: path), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { print(path, "ERR"); continue }
    let req = VNDetectFaceRectanglesRequest()
    try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
    let faces = (req.results ?? []).sorted { $0.boundingBox.width > $1.boundingBox.width }
    if let f = faces.first { let b = f.boundingBox; print(path, String(format: "%.3f %.3f %.3f", 1 - b.maxY, 1 - b.minY, b.midX), cg.width, cg.height) }
    else { print(path, "NONE", cg.width, cg.height) }
}

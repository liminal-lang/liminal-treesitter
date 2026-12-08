import XCTest
import SwiftTreeSitter
import TreeSitterLiminal

final class TreeSitterLiminalTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_liminal())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading Liminal grammar")
    }
}

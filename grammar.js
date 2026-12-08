/**
 * @file Treesitter parser for liminal-lang
 * @author Andy Huynh and Ryan Smaller
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: "liminal",

  rules: {
    // TODO: add the actual grammar rules
    source_file: $ => "hello"
  }
});

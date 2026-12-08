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
    source_file: $ => repeat($.valueExpression),

    valueExpression: $ => choice(
      'true',
      'false',
      'null',
      $.identifier,
      $.string_literal,
      $.char_literal,
      $.int_literal,
      $.float_literal,
    ),

    identifier: _ => /[\p{XID_Start}_][\p{XID_Continue}]*/,

    escape_sequence: $ => /\\(0|a|b|e|f|n|r|t|v|'|"|\\)/,

    string_literal: $ => /"(\\(0|a|b|e|f|n|r|t|v|'|"|\\)|[^"\\\n\r])*"/,

    char_literal: $ => /'(\\(0|a|b|e|f|n|r|t|v|'|"|\\)|[^'\\\n\r])'/,

    binary_digits: $ => /[01]+/,

    octal_digits: $ => /[0-7]+/,

    hex_digits: $ => /[0-9a-fA-F]+/,

    digits: $ => /[0-9]+/,

    exponent: $ => seq(
      /[eE][+-]?/,
      $.digits,
    ),

    int_suffix: $ => choice(
      "u8", "i8", "u16", "i16", "u32", "i32", "u64", "i64", "usize", "isize", "uptr", "iptr",
    ),

    float_suffix: $ => choice(
      "f32", "f64",
    ),

    digits_with_separators: $ => seq($.digits, repeat(seq( "'", $.digits))),

    int_literal: $ => choice(
      seq($.digits_with_separators, optional($.int_suffix)),
      seq("0b", $.binary_digits, repeat(seq( "'", $.binary_digits)), optional($.int_suffix)),
      seq("0o", $.octal_digits, repeat(seq( "'", $.octal_digits)), optional($.int_suffix)),
      seq("0x", $.hex_digits, repeat(seq( "'", $.hex_digits)), optional($.int_suffix)),
    ),

    float_literal: $ => choice(
      prec(2, seq(optional($.digits_with_separators), '.', $.digits_with_separators, optional($.exponent), optional($.float_suffix))), 
      prec(1, seq($.digits_with_separators, '.', optional($.digits_with_separators), optional($.exponent), optional($.float_suffix))),
      seq($.digits_with_separators, $.exponent),
      seq($.digits_with_separators, $.exponent, $.float_suffix),
      seq($.digits_with_separators, $.float_suffix),
    ),
  }
});

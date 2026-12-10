/**
 * @file Treesitter parser for liminal-lang
 * @author Andy Huynh and Ryan Smaller
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const binary_digits  = /[01]+/
const octal_digits   = /[0-7]+/
const decimal_digits = /[0-9]+/
const hex_digits     = /[0-9a-fA-F]+/

/** @param {RuleOrLiteral} pattern  */
const separated_digits         = (pattern) => seq(pattern, repeat(seq( "'", pattern)))
const separated_binary_digits  = separated_digits(binary_digits)
const separated_octal_digits   = separated_digits(octal_digits)
const separated_decimal_digits = separated_digits(decimal_digits)
const separated_hex_digits     = separated_digits(hex_digits)

const fractional_digits = choice(
  seq(separated_decimal_digits, ".", optional(separated_decimal_digits)),
  seq(".", separated_decimal_digits)
)

const exponent = seq(/[eE][+-]?/, separated_decimal_digits)

const int_suffix = choice(
  "u8", "i8", 
  "u16", "i16", 
  "u32", "i32", 
  "u64", "i64", 
  "usize", "isize", 
  "uptr", "iptr",
)

const float_suffix = choice("f32", "f64")

export default grammar({
  name: "liminal",

  rules: {
    // TODO: add the actual grammar rules
    source_file: $ => repeat($.valueExpression),

    valueExpression: $ => choice(
      "true",
      "false",
      "null",
      $.identifier,
      $.string_literal,
      $.char_literal,
      $.int_literal,
      $.float_literal,
    ),

    identifier: _ => /[\p{XID_Start}_][\p{XID_Continue}]*/u,

    escape_sequence: _ => token.immediate(/\\[0abefnrtv'"\\]/),
    
    string_content: _ => token.immediate(/[^\\\r\n"]+/),
    string_literal: $ => seq(
      '"',
      repeat(choice(
        $.escape_sequence,
        $.string_content,
      )),
      token.immediate('"')
    ),

    char_content: _ => token.immediate(/[^\\\r\n']/),
    char_literal: $ => seq(
      "'",
      choice(
        $.escape_sequence,
        $.char_content,
      ),
      token.immediate("'")
    ),

    int_literal: _ => token(seq(
      choice(
        seq(      separated_decimal_digits),
        seq("0b", separated_binary_digits),
        seq("0o", separated_octal_digits),
        seq("0x", separated_hex_digits),
      ),
      optional(int_suffix)
    )),

    float_literal: $ => token(choice(
      seq(fractional_digits, optional(exponent), optional(float_suffix)), 
      seq(separated_decimal_digits, exponent, optional(float_suffix)),
      seq(separated_decimal_digits, float_suffix),
    )),
  }
});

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
const separated_digits         = (pattern) => seq(pattern, repeat(seq( "'", pattern)));
const separated_binary_digits  = separated_digits(binary_digits);
const separated_octal_digits   = separated_digits(octal_digits);
const separated_decimal_digits = separated_digits(decimal_digits);
const separated_hex_digits     = separated_digits(hex_digits);

const fractional_digits = choice(
    seq(separated_decimal_digits, ".", optional(separated_decimal_digits)),
    seq(".", separated_decimal_digits)
);

const exponent = seq(/[eE][+-]?/, separated_decimal_digits);

const int_suffix = choice(
    "u8", "i8", 
    "u16", "i16", 
    "u32", "i32", 
    "u64", "i64", 
    "usize", "isize", 
    "uptr", "iptr",
);

const float_suffix = choice("f32", "f64");

export default grammar({
    name: "liminal",

    word: $ => $.identifier,

    rules: {
        // TODO: add the actual grammar rules
        source_file: $ => repeat($.statement),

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

        // ------------------
        // --- Statement ---
        // ------------------

        blockStatement: $ => seq(optional("unsafe"), "{", repeat($.statement), "}"),

        breakStatement: $ => seq("break", ";"),

        continueStatement: $ => seq("continue", ";"),

        deferStatement: $ => seq("defer", $.blockStatement, ";"),

        emptyStatement: $ => ";",

        expressionStatement: $ => seq($.expression, ";"),

        implStatement: $ => seq(
            "impl",
            optional($.genericDeclarator),
            $.expression,
            optional(seq("=>", $.expression)),
            "{",
                $.declaration,
                repeat(choice(
                    $.declaration,
                    $.implStatement,
                )),
            "}"
        ),

        returnStatement: $ => seq("return", $.expression, ";"),

        // ---------------------------
        // --- Statement --- Loops ---
        // ---------------------------

        doLoop: $ => seq("do", $.blockStatement, "while", $.parExpression, ";"),

        forInitDecl: $ => seq($.varDeclarator, "=", $.expression),
        forInit:     $ => seq($.forInitDecl, repeat(seq(",", $.forInitDecl))),
        forUpdate:   $ => seq($.expression, repeat(seq(",", $.expression))),

        forLoop:     $ => seq(
            "for", "(", 
                optional($.forInit), ";", 
                optional($.expression), ";", 
                optional($.forUpdate), 
            ")", 
            $.blockStatement),
        
        forEachLoop: $ => seq(
            "foreach", "(", 
                $.varDeclarator, "<-", $.expression, 
            ")", 
            $.blockStatement
        ),

        loopLoop: $ => seq("loop", $.blockStatement),

        whileLoop: $ => seq("while", $.parExpression, $.blockStatement),

        loopStatement: $ => choice(
            $.doLoop,
            $.forLoop,
            $.forEachLoop,
            $.loopLoop,
            $.whileLoop,
        ),

        // ------------------
        // --- Statement ---
        // ------------------

        // TODO: Add implStatement and varDecl
        statement: $ => choice(
            $.breakStatement,
            $.continueStatement,
            $.emptyStatement,
            $.expressionStatement,
            $.implStatement,
            $.loopStatement,
            $.returnStatement,
            $.varDecl,
        ),

        // ------------------
        // --- Expression ---
        // ------------------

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

        parExpression: $ => seq("(", $.expression, ")"),

        tupleInitExpression: $ => seq("(", $.expression, repeat(seq(",", $.expression)), optional(","), ")"),

        baseExpression: $ => choice(
            $.valueExpression,
            $.tupleInitExpression,
        ),

        expression: $ => $.baseExpression,

        // ------------
        // --- Decl ---
        // ------------

        mutability: _ => choice("const", "var", "comptime"),

        tupleDestructureName: $ => choice($.identifier, "_"),
        tupleDestructure:     $ => seq(
            "(", 
                $.tupleDestructure, 
                repeat(seq(",", $.tupleDestructure)), 
                optional(","), 
            ")",
        ),

        genericElement:     $ => seq($.identifier, ":", $.expression),
        genericDeclarator:  $ => seq(
            "<", 
                $.genericElement, 
                repeat(seq(",", $.genericElement)), 
                optional(","), 
            ">",
        ),

        varDecl: $ => seq(
            optional(choice("pub", "persist")),
            $.varDeclarator, "=",
            optional($.genericDeclarator),
            choice($.expression, "undefined"),
            ";",
        ),
        
        varDeclarator: $ => seq(
            $.mutability,
            choice($.identifier, $.tupleDestructure),
            optional(seq(":", $.expression)),
        ),

        declaration: $ => choice($.discardDecl, $.varDecl),

        discardDecl: $ => seq("_", "=", $.expression, ";") 
    }
});

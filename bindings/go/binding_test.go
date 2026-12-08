package tree_sitter_liminal_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_liminal "github.com/liminal-lang/liminal-treesitter/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_liminal.Language())
	if language == nil {
		t.Errorf("Error loading Liminal grammar")
	}
}

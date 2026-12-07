---
title: "The Scanner: Turning Text Into Something Meaningful"
date: 2026-12-07
tags: ["compilers", "lexer", "scanner", "programming-languages"]
---

As we explained in the [previous blog post](/writing/compilers-00-intro), most compilers start with the same stage. It's called the scanner, and some people call it the lexer. Either way, the scanner takes your raw source code and breaks it into a list of tokens, which are the meaningful chunks of the program.

Let's say you have this line:

```javascript
let message = "welcome to my blog post, I hope you enjoyed it";
```

The scanner walks through this line character by character and extracts tokens. For this line, you'd get something like:

```
LET, IDENT(message), ASSIGN, STRING("welcome to my blog post, I hope you enjoyed it"), SEMICOLON
```

Each token has a type and a literal, which is the actual text it came from. The same goes for other symbols, like `+` becoming `PLUS`.

Comments, spaces, tabs, and empty lines exist to make the code easy for humans to read, so the scanner usually skips them. Most languages work this way, but not all of them. Python uses indentation to define blocks, and Kotlin uses newlines to end statements, so in those languages the scanner has to keep that information.

The scanner also catches some errors. If you open a double quote and never close it, or you use a character that isn't part of the language, the scanner reports it right there.

## Writing a scanner

You can write your own scanner, and it's not that hard. First you declare the tokens and keywords your language supports:

```go
// token/token.go
package token

type TokenType string

type Token struct {
	Type    TokenType
	Literal string
}

const (
	ILLEGAL TokenType = "ILLEGAL"
	EOF     TokenType = "EOF"

	// Identifiers + literals
	IDENT  TokenType = "IDENT"
	INT    TokenType = "INT"
	STRING TokenType = "STRING"

	// Operators
	ASSIGN   TokenType = "="
	PLUS     TokenType = "+"
	MINUS    TokenType = "-"
	BANG     TokenType = "!"
	ASTERISK TokenType = "*"
	SLASH    TokenType = "/"
	LT       TokenType = "<"
	GT       TokenType = ">"
	EQ       TokenType = "=="
	NOT_EQ   TokenType = "!="

	// Delimiters
	COMMA     TokenType = ","
	SEMICOLON TokenType = ";"
	LPAREN    TokenType = "("
	RPAREN    TokenType = ")"
	LBRACE    TokenType = "{"
	RBRACE    TokenType = "}"

	// Keywords
	FUNCTION TokenType = "FUNCTION"
	LET      TokenType = "LET"
	RETURN   TokenType = "RETURN"
	IF       TokenType = "IF"
	ELSE     TokenType = "ELSE"
	TRUE     TokenType = "TRUE"
	FALSE    TokenType = "FALSE"
)

var keywords = map[string]TokenType{
	"fn":     FUNCTION,
	"let":    LET,
	"return": RETURN,
	"if":     IF,
	"else":   ELSE,
	"true":   TRUE,
	"false":  FALSE,
}

func LookupIdent(ident string) TokenType {
	if tok, ok := keywords[ident]; ok {
		return tok
	}
	return IDENT
}
```

Then you write the scanner itself, which walks the source code token by token:

```go
// lexer/lexer.go
package lexer

import "yourproject/token"

type Lexer struct {
	input        string
	position     int  // current position
	readPosition int  // next position
	ch           byte // current character
}

func New(input string) *Lexer {
	l := &Lexer{input: input}
	l.readChar()
	return l
}

func (l *Lexer) readChar() {
	if l.readPosition >= len(l.input) {
		l.ch = 0 // end of input
	} else {
		l.ch = l.input[l.readPosition]
	}
	l.position = l.readPosition
	l.readPosition++
}

func (l *Lexer) peekChar() byte {
	if l.readPosition >= len(l.input) {
		return 0
	}
	return l.input[l.readPosition]
}

func (l *Lexer) NextToken() token.Token {
	var tok token.Token

	l.skipWhitespace()

	switch l.ch {
	case '=':
		if l.peekChar() == '=' {
			ch := l.ch
			l.readChar()
			tok = token.Token{Type: token.EQ, Literal: string(ch) + string(l.ch)}
		} else {
			tok = newToken(token.ASSIGN, l.ch)
		}
	case '!':
		if l.peekChar() == '=' {
			ch := l.ch
			l.readChar()
			tok = token.Token{Type: token.NOT_EQ, Literal: string(ch) + string(l.ch)}
		} else {
			tok = newToken(token.BANG, l.ch)
		}
	case ';':
		tok = newToken(token.SEMICOLON, l.ch)
	case '(':
		tok = newToken(token.LPAREN, l.ch)
	case ')':
		tok = newToken(token.RPAREN, l.ch)
	case ',':
		tok = newToken(token.COMMA, l.ch)
	case '+':
		tok = newToken(token.PLUS, l.ch)
	case '-':
		tok = newToken(token.MINUS, l.ch)
	case '*':
		tok = newToken(token.ASTERISK, l.ch)
	case '/':
		tok = newToken(token.SLASH, l.ch)
	case '<':
		tok = newToken(token.LT, l.ch)
	case '>':
		tok = newToken(token.GT, l.ch)
	case '{':
		tok = newToken(token.LBRACE, l.ch)
	case '}':
		tok = newToken(token.RBRACE, l.ch)
	case '"':
		tok.Type = token.STRING
		tok.Literal = l.readString()
	case 0:
		tok.Type = token.EOF
		tok.Literal = ""
	default:
		if isLetter(l.ch) {
			tok.Literal = l.readIdentifier()
			tok.Type = token.LookupIdent(tok.Literal)
			return tok // readIdentifier already moved past the word
		} else if isDigit(l.ch) {
			tok.Type = token.INT
			tok.Literal = l.readNumber()
			return tok // readNumber already moved past the digits
		}
		tok = newToken(token.ILLEGAL, l.ch)
	}

	l.readChar()
	return tok
}
```


It's simple, right? That's why language hackers long ago decided to automate this step. Instead of writing the scanner by hand, you describe the tokens with regular expressions and a tool generates the scanner for you. Flex is a well-known tool for this, and it generates C code. The Kotlin compiler uses the same idea. Its lexer is generated from a [JFlex file](https://github.com/JetBrains/kotlin/blob/master/compiler/multiplatform-parsing/common/src/org/jetbrains/kotlin/kmp/lexer/Kotlin.flex), which is the Java version of Flex.

---
title: "Compilers & Interpreters: What Are We Even Talking About"
date: 2026-12-07
tags: ["compilers", "interpreters", "programming-languages"]
---

Since you're here, I'll assume you're already a software engineer and you've heard the word "compiler" more than enough. Today we'll look at it from a different perspective: the *language hacker* perspective, the way Robert Nystrom talks about it in *Crafting Interpreters*.

In this series we'll go through how compilers work underneath, starting with this introduction.

## What is a compiler?

A compiler is a program that takes source code as input and translates it into another form that can be executed, either directly by a machine or by a virtual machine. There are many kinds of compilers. They differ in design, architecture, and implementation, but they all do the same job: make the machine understand your source code.

Most of them share the same stages:

```
source → [scanner] → tokens → [parser] → AST → [back end] → output
```

The scanner and parser make up the **front end**: they understand the language's syntax. The **back end** produces the output. We'll come back to this split in later posts.

## The main categories

The categories below are not all the same kind of thing. Some describe what the output is, and others describe how the compiler works. Keep that in mind as you read them.

### 1. Interpreters

An interpreter doesn't produce a separate program. It parses the source into a tree (an AST) and then executes that tree directly. A simple tree-walking interpreter visits each node and evaluates it.

Interpreters don't read code line by line. The whole file is parsed first, which is why syntax errors show up before anything runs.

### 2. Transpilers

A transpiler translates code from one high-level language into another high-level language. TypeScript does this when it generates JavaScript. Kotlin/JS does the same when it generates JavaScript from Kotlin.

The output is still source code, which another toolchain runs. The target language already has a runtime and tooling, so the code generator can be simpler than one that emits machine code. The transpiler still needs its own parser and its own emitter.

### 3. Single-pass compilers

A single-pass compiler reads the source once. It scans, parses, and emits output in one go, without building the whole program in memory first.

This is an old design, from the days when memory was scarce. It explains a rule you may have hit in C: you need to declare a function before you call it. When the compiler reaches the call, it hasn't seen the definition yet, so you add a forward declaration. Pascal has the same constraint.

### 4. Bytecode compilers and virtual machines

This is the most common design today. The compiler translates source into **bytecode**, a compact, low-level instruction format. A **virtual machine (VM)** then executes that bytecode.

The main reason is portability. Suppose you have N languages and M CPU architectures. Without a VM, you need a separate back end for every language on every CPU, which is N × M back ends. With a VM, each language needs one front end that emits bytecode, and each CPU needs one VM. That's N + M pieces.

Real examples:

- **Java:** `javac` compiles `.java` files into `.class` files containing JVM bytecode, which the JVM runs.
- **Kotlin on the JVM:** compiles to the same JVM bytecode as Java, so the two can run together.
- **C#:** compiles to CIL (Common Intermediate Language), which the CLR (the .NET runtime) executes.
- **Python:** CPython compiles source to bytecode and runs it on its own VM. Python is often called an interpreter, but its design is closer to this category.

Many VMs also JIT-compile hot bytecode into machine code while the program runs. HotSpot in the JVM is a well-known example.

Here's the pipeline for `1 + 2 * 3`, illustrative only and not real compiler output:

```
tokens:    1  +  2  *  3
AST:       (+ 1 (* 2 3))
bytecode:  PUSH 1
           PUSH 2
           PUSH 3
           MUL
           ADD
```

## So which one is "the" compiler?

None of them is the best in every case. Each one is a set of trade-offs:

- Fast startup vs. fast execution
- Portability vs. native performance
- Simple implementation vs. aggressive optimization

A good engineer knows the options, compares the trade-offs, and picks the one that fits the use case.

In the next post, we'll start where every compiler starts: the scanner.

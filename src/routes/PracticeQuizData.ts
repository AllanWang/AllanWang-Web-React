export type PracticeQuestion = {
  readonly id: string;
  readonly section?: string;
  readonly sectionNote?: string;
  readonly question: string;
  readonly answer: string;
};

export type PracticeQuizConfig = {
  readonly courseId: string;
  readonly courseLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly note?: string;
  readonly questions: readonly PracticeQuestion[];
};

const COMP_202_QUIZ: PracticeQuizConfig = {
  courseId: 'comp202',
  courseLabel: 'Comp 202',
  title: 'Comp 202 Midterm Practice',
  subtitle: 'Melanie Lyman-Abramovitch • Kaleem Siddiqi • Dan Pomerantz',
  note: 'Questions marked with * were added as extra practice and are meant to be slightly harder.',
  questions: [
    {
      id: 'c202-1',
      section: 'True / False',
      question: `If you only expect numbers as command line arguments, you can change

\`\`\`java
public static void main(String[] args)
\`\`\`

to

\`\`\`java
public static void main(double[] args)
\`\`\`

and run the program.`,
      answer: `**False**

The \`main\` method always has parameter \`String[]\`. If you need a \`double\` from an argument at index \`i\`, use \`Double.parseDouble(args[i])\`.`,
    },
    {
      id: 'c202-2',
      section: 'True / False',
      question: `The following is a valid header for a \`main\` method (Valid → will compile and run):

\`\`\`java
public static void main(String[] commandArguments)
\`\`\``,
      answer: `**True**

Parameter variable names are completely up to you, as long as you reference \`commandArguments[0]\` instead of \`args[0]\`.`,
    },
    {
      id: 'c202-3',
      section: 'True / False',
      question: `You can put an \`if\`-block inside of another \`if\`-block.`,
      answer: `**True**

Example:

\`\`\`java
if (number > 0) { // number is positive
    if (number % 2 == 0) { // number is divisible by 2
        System.out.println("Number is even and positive");
    } else { // number is not divisible by 2
        System.out.println("Number is odd and positive");
    }
}
\`\`\``,
    },
    {
      id: 'c202-4',
      section: 'True / False',
      question: `A method can contain more than one \`return\` statement.`,
      answer: `**True**

A very common pattern is to return values immediately given a specific condition. This also removes the need for \`else\` branches since execution stops as soon as a \`return\` runs:

\`\`\`java
// get absolute value of integer
public static int absoluteValue(int number) {
    if (number > 0) return number; // number is already positive
    return -number; // negate value and return
}
\`\`\``,
    },
    {
      id: 'c202-5',
      section: 'True / False',
      question: `When iterating through the elements of an array via its index, you must use a *for* loop as opposed to a *while* loop.`,
      answer: `**False**

\`for\`, \`while\`, and \`do-while\` are three ways of looping. They have stylistic differences, but you can express any loop with any of them.`,
    },
    {
      id: 'c202-6',
      section: 'True / False',
      question: `\\* The following loop is invalid:

\`\`\`java
int i = 0;
for (; i < 10; i++)
    // do something in the loop
\`\`\``,
      answer: `**False**

The loop is valid. A \`for\` header requires two semicolons separating three components, but any of those components may be blank. It is equivalent to:

\`\`\`java
int i = 0;
while (i < 10) {
    // ...
    i++;
}
\`\`\``,
    },
    {
      id: 'c202-7',
      section: 'Multiple Choice',
      sectionNote: 'More than one choice may be valid per question.',
      question: `Which of the following are examples of compile-time errors?

<ol type="a">
  <li>Accessing an array at index <code>-1</code></li>
  <li>Dividing an integer by <code>0</code></li>
  <li>Passing an <code>int</code> value as input to a method that expects a <code>double</code> input argument</li>
  <li>Accessing a variable outside of its scope</li>
  <li>Omitting a semicolon at the end of a statement</li>
</ol>`,
      answer: `**d, e**

Compile-time errors are caught before running the program (syntax errors, scope violations, incompatible types).

<ol type="a">
  <li>Runtime error (<code>ArrayIndexOutOfBoundsException</code>)</li>
  <li>Runtime error (<code>ArithmeticException</code>)</li>
  <li>Valid — <code>int</code> widens automatically to <code>double</code> (the reverse requires a cast)</li>
</ol>`,
    },
    {
      id: 'c202-8',
      section: 'Short Answer',
      question: `What is the value of \`x\`?

\`\`\`java
double x = (double) (1/2) + (1/2) + (double)(1/2);
\`\`\``,
      answer: `**0 (or 0.0)**

Parentheses evaluate first: \`(1/2)\` is integer division, yielding \`0\`. Casting \`0\` to \`double\` gives \`0.0\`, so all three terms are \`0\`.`,
    },
    {
      id: 'c202-9',
      section: 'Short Answer',
      question: `The following method contains five variables. Which variables (if any) exist on the line marked \`****HERE****\`?

\`\`\`java
public static void method(String[] input) {
    int x = Integer.parseInt(input[0]);
    int y = Integer.parseInt(input[1]);
    if (x < y) {
        String s = "The first number is smaller";
    } else {
        String t = "The second number is smaller";
    }
    // ****HERE****
}
\`\`\``,
      answer: `**\`input\`, \`x\`, \`y\`**

Variables only exist within their closest enclosing braces \`{}\`. Both \`s\` and \`t\` go out of scope at the end of their respective \`if\` / \`else\` blocks.`,
    },
    {
      id: 'c202-10',
      section: 'Short Answer',
      question: `What prints when the following code executes?

\`\`\`java
public static void main(String[] args) {
    int x = 4;
    int y = 5;
    y = swap(x, y);
    System.out.println("x is " + x + " y is " + y);
}

public static int swap(int x, int y) {
    int temp = x;
    x = y;
    y = temp;
    return x;
}
\`\`\``,
      answer: `**\`x is 4 y is 5\`**

Java passes primitives by value, so reassigning \`x\` and \`y\` inside \`swap\` does not modify \`x\` or \`y\` in \`main\`. \`swap\` returns its local \`x\` (which was set to \`5\`), so \`y = swap(x, y)\` assigns \`5\` back to \`y\`.`,
    },
    {
      id: 'c202-11',
      section: 'Short Answer',
      question: `What prints when the following code executes?

\`\`\`java
public static void method() {
    int n = 5;
    if (n > 0) {
        System.out.print("one ");
        n = 0;
    }
    if (n <= 0) {
        System.out.print("two ");
    } else {
        System.out.print("three ");
    }
}
\`\`\``,
      answer: `**\`one two\`**

\`n > 0\` is true, so \`"one "\` prints and \`n\` becomes \`0\`. The second \`if\` is not an \`else if\`, so it still runs: \`n <= 0\` is true, printing \`"two "\` and skipping the \`else\`.`,
    },
    {
      id: 'c202-12',
      section: 'Short Answer',
      question: `For the code below:
1. How many times is the condition in the *inner* loop evaluated?
2. How many times does the text \`"Hello"\` get printed?

\`\`\`java
for (int i = 0; i < 5; i += 2) {
    for (int j = 0; j <= i; j++) {
        System.out.println("Hello");
    }
}
\`\`\``,
      answer: `**12 evaluations, 9 prints**

Outer \`i\` takes values \`0, 2, 4\`:
- Prints: \`1 + 3 + 5 = 9\` times.
- Inner condition evaluations include the final failing check on each pass: \`2 + 4 + 6 = 12\` evaluations.`,
    },
    {
      id: 'c202-13',
      section: 'Short Answer',
      question: `\\* What prints?

\`\`\`java
public static void main(String[] args) {
    int[] a = {1, 2, 3, 4, 5, 6};
    test(a);
    // Arrays.toString prints the values rather than the reference
    System.out.println(Arrays.toString(a));
}

static void test(int[] a) {
    for (int i = 0; i < a.length; i++)
        a[i] = a[(i + 1) % a.length];
}
\`\`\``,
      answer: `**\`[2, 3, 4, 5, 6, 2]\`**

Each index \`i\` copies \`a[i + 1]\`. By the final iteration (\`i = 5\`), \`a[0]\` has already been overwritten with \`2\`, so \`a[5]\` receives \`2\` instead of the original \`1\`.`,
    },
    {
      id: 'c202-14',
      section: 'Short Answer',
      question: `\\* What prints?

\`\`\`java
public static void main(String[] args) {
    int[] data = new int[]{1, 2, 3};
    if (test1(data) && test2(data) && test3(data)) {
        System.out.print(data[0]);
    } else {
        System.out.print(data[1]);
    }
    System.out.println(data[2]);
}

static boolean test1(int[] input1) {
    return ++input1[0] == input1[1];
}

static boolean test2(int[] input2) {
    return input2[1]++ == input2[2];
}

static boolean test3(int[] input3) {
    return input3[2]-- == 3;
}
\`\`\``,
      answer: `**\`33\`**

- Prefix \`++\` increments first: \`input1[0]\` becomes \`2 == input1[1]\` (\`true\`).
- Postfix \`++\` compares first: \`input2[1]\` is \`2 != 3\` (\`false\`), then increments \`input2[1]\` to \`3\`.
- Short-circuit \`&&\` skips \`test3\`.
- The \`else\` branch prints \`data[1]\` (\`3\`), then \`data[2]\` (\`3\`), giving \`33\`.`,
    },
  ],
};

const COMP_251_QUIZ: PracticeQuizConfig = {
  courseId: 'comp251',
  courseLabel: 'Comp 251',
  title: 'Comp 251 Practice',
  subtitle: 'Prof. Jérôme Waldispühl',
  questions: [
    {
      id: 'c251-1',
      question: `Hash the following values using linear probing into a table of size 5:

\`3, 11, 14, 23, 8\``,
      answer: `**\`23, 11, 8, 3, 14\`**

In linear probing, if a value's hashed slot (\`k mod 5\`) is already occupied, it moves into the next available slot (wrapping around).`,
    },
    {
      id: 'c251-2',
      question: `Execute \`MaxHeapify\` on the following array:

\`[24, 21, 23, 22, 36, 29]\``,
      answer: `At each stage, the value in **bold** at index \`i\` is compared to its children at \`2i\` and \`2i + 1\` (<u>underlined</u>). If either child is larger, swap with the largest child and continue down:

- [24, 21, **23**, 22, 36, <u>29</u>]
- [24, **21**, 29, <u>22</u>, <u>36</u>, 23]
- [**24**, <u>36</u>, <u>29</u>, 22, 21, 23]
- [36, **24**, 29, <u>22</u>, <u>21</u>, 23]
- **[36, 24, 29, 22, 21, 23]**`,
    },
    {
      id: 'c251-3',
      question: `Create an AVL tree by inserting the following keys in order:

\`3, 5, 7, 1, 5, 6\``,
      answer: `![AVL Tree](/practice/comp251/AVL.svg)

\`root ← 3\`, \`3.right ← 5\`, \`5.right ← 7\`, \`3.rotateLeft\`, \`3.left ← 1\`, \`7.left ← 5\`, \`5.right ← 6\`, \`5.rotateLeft\`, \`7.rotateRight\``,
    },
    {
      id: 'c251-4',
      question: `Create a Red-Black tree by inserting the following keys in order:

\`3, 5, 7, 1, 5, 6\``,
      answer: `![Red-Black Tree](/practice/comp251/RedBlack.svg)

\`root ← 3.black()\`, \`3.right ← 5.red()\`, \`5.right ← 7.red()\`, \`3.rotateLeft (3.red(), 5.black())\`, \`3.left ← 1.red()\`, \`3.black()\`, \`7.left ← 5.red()\`, \`5.right ← 6.red()\`, \`5.rotateLeft\`, \`7.rotateRight (6.black())\``,
    },
    {
      id: 'c251-5',
      question: `Using the greedy algorithm in class, find the biggest set of non-overlapping activities from the graph below.

![Greedy Activity](/practice/comp251/GreedyActivity.svg)`,
      answer: `**a<sub>1</sub>, a<sub>4</sub>, a<sub>7</sub>**`,
    },
    {
      id: 'c251-6',
      question: `Find the Huffman encoding for \`"abracadabra"\`.`,
      answer: `| Metric | a | b | c | d | r |
|---|---:|---:|---:|---:|---:|
| **Frequencies** | 5 | 2 | 1 | 1 | 2 |
| **Encodings** | \`0\` | \`110\` | \`100\` | \`101\` | \`111\` |`,
    },
    {
      id: 'c251-7',
      question: `Given the graph below, find the depths of each vertex with respect to vertex \`s\`.

![BFS Graph](/practice/comp251/BFS.svg)`,
      answer: `![BFS Depths Answer](/practice/comp251/BFSA.svg)`,
    },
    {
      id: 'c251-8',
      question: `With the same graph, compute the DFS start/finish times (assuming each edge is bidirectional).`,
      answer: `There is more than one valid answer depending on neighbor traversal order:

![DFS Times Answer](/practice/comp251/DFSA.svg)`,
    },
    {
      id: 'c251-9',
      question: `How is topological sort performed?`,
      answer: `Start with an empty list representing the sorted order. Pick an unvisited vertex and run DFS from it. Each time a vertex finishes, prepend it to the front of the list. When DFS finishes its reachable component, pick any remaining unvisited vertex and repeat until all vertices are visited.`,
    },
    {
      id: 'c251-10',
      question: `Find the strongly connected components of the following graph:

![SCC Graph](/practice/comp251/SCC.svg)`,
      answer: `**{a, b, e}, {f, g}, {c, d}, {h}**

Run \`DFS(G)\` to compute finish times \`f[u]\` for every vertex. Then run \`DFS(G^T)\` visiting vertices in decreasing order of \`f[u]\`. Each tree in the resulting DFS forest is one SCC.`,
    },
    {
      id: 'c251-11',
      question: `Use Kruskal's algorithm to find the MST of the following graph:

![Kruskal Graph](/practice/comp251/Kruskal.svg)`,
      answer: `Repeatedly pick the lightest edge that does not connect two already-connected vertices (no cycle) until all vertices are connected:

![Kruskal MST Answer](/practice/comp251/KruskalA.svg)`,
    },
    {
      id: 'c251-12',
      question: `What is the triangle inequality?`,
      answer: `For all $(u, v) \\in E$: **$\\delta(u, v) \\le \\delta(u, x) + \\delta(x, v)$**

With non-negative edge weights, the shortest path from $u$ to $v$ can never be longer than going from $u$ to $x$ and then from $x$ to $v$.`,
    },
    {
      id: 'c251-13',
      question: `What are some similarities and differences between Prim's algorithm and Dijkstra's algorithm?`,
      answer: `Both algorithms start from a source vertex $S$ with key $0$ (all others $\\infty$) and greedily pick the vertex with the smallest key.

- **Prim's:** Updates adjacent vertices using the weight of the single connecting edge. Produces a **Minimum Spanning Tree (MST)**.
- **Dijkstra's:** Updates adjacent vertices using the *cumulative* path distance from $S$ (\`dist[u] + w(u, v)\`). Produces a **Shortest-Path Tree** from $S$.`,
    },
    {
      id: 'c251-14',
      question: `Use Gale-Shapley to match the following two groups. The first column lists each member, followed by their preference order:

| Group 1 | 1st | 2nd | 3rd |
|---|---|---|---|
| **K** | B | C | A |
| **L** | A | C | B |
| **M** | A | B | C |

| Group 2 | 1st | 2nd | 3rd |
|---|---|---|---|
| **A** | K | L | M |
| **B** | L | M | K |
| **C** | M | L | K |`,
      answer: `**KC, LA, MB**

- Step 1: K→B, L→A, M→A (A prefers L over M) → \`KB, LA, M?\`
- Step 2: M→B (B prefers M over K) → \`K?, LA, MB\`
- Step 3: K→C → \`KC, LA, MB\` (done)`,
    },
    {
      id: 'c251-15',
      question: `Find the max flow of the graph below using Ford-Fulkerson:

![Ford-Fulkerson Graph](/practice/comp251/FF.svg)`,
      answer: `**19**

Repeatedly find an augmenting path in the residual graph, compute its bottleneck capacity, and augment until no path from $S$ to $T$ remains.

Example augmenting path sequences:
- \`SADT (8), SCDT (2), SCDABT (4), SADBT (2), SCDBT (3)\` → **19**
- \`SCDT (9), SABT (4), SADBT (6)\` → **19**`,
    },
    {
      id: 'c251-16',
      question: `Use Needleman-Wunsch to compute the alignment and minimum distance between:

\`ACTATA\` and \`CAAAT\`

Given $\\delta = 0$ for a match and $\\delta = 1$ otherwise.`,
      answer: `**\`ACTATA–\` / \`–C–AAAT\` (Distance = 4)**

| | – | A | C | T | A | T | A |
|---|---:|---:|---:|---:|---:|---:|---:|
| **–** | **0** | **1** | 2 | 3 | 4 | 5 | 6 |
| **C** | 1 | 1 | **1** | **2** | 3 | 4 | 5 |
| **A** | 2 | 1 | 2 | 2 | **2** | 3 | 4 |
| **A** | 3 | 2 | 2 | 3 | 3 | **3** | 3 |
| **A** | 4 | 3 | 3 | 3 | 3 | 4 | **3** |
| **T** | 5 | 4 | 4 | 3 | 4 | 3 | **4** |

Backtrack from bottom-right picking the minimum predecessor: left = deletion, diagonal = match/substitution, up = insertion.`,
    },
    {
      id: 'c251-17',
      question: `How does Bellman-Ford work and how does it differ from Dijkstra?`,
      answer: `Bellman-Ford supports **negative-weight edges** and detects reachable **negative cycles**. Both relax edges repeatedly, but Bellman-Ford runs $V - 1$ full passes over all edges—if any edge can still be relaxed on pass $V$, a negative-weight cycle exists and no shortest-path tree exists.`,
    },
    {
      id: 'c251-18',
      question: `How does Karatsuba multiplication compare to naïve multiplication?`,
      answer: `For two $n$-bit numbers $x, y$, split at $m = \\lceil n/2 \\rceil$:
$a = \\lfloor x/2^m \\rfloor$, $b = x \\bmod 2^m$, $c = \\lfloor y/2^m \\rfloor$, $d = y \\bmod 2^m$.

- **Naïve:** $2^{2m}ac + 2^m(bc + ad) + bd$ uses **4** recursive multiplications and 3 additions.
- **Karatsuba:** Rewrites the middle term as $ac + bd - (a - b)(c - d)$, requiring only **3** recursive multiplications ($ac$, $bd$, $(a - b)(c - d)$) at the cost of extra additions, reducing complexity to $O(n^{\\log_2 3}) \\approx O(n^{1.585})$.`,
    },
    {
      id: 'c251-19',
      question: `Use the Master Theorem to solve the following recurrences if possible (see [Comp 251 Notes](/notes/comp251)):

1. $T(n) = 3T(n/2) + n^2$
2. $T(n) = 2^n T(n/2) + n^n$
3. $T(n) = 2T(n/2) + n\\log n$
4. $T(n) = 4T(n/2) + cn$`,
      answer: `1. **$\\Theta(n^2)$** (Case 3)
2. **N/A** ($a = 2^n$ is not a constant)
3. **$\\Theta(n \\log^2 n)$** (Extended Case 2)
4. **$\\Theta(n^2)$** (Case 1)`,
    },
    {
      id: 'c251-20',
      question: `What are the aggregate method and the accounting method in amortized analysis?`,
      answer: `- **Aggregate method:** Compute the worst-case total cost $T(n)$ of a sequence of $n$ operations and divide evenly by $n$ ($T(n)/n$).
- **Accounting method:** Assign different amortized costs to operations—overcharging cheap operations to store "credit" that pays for expensive operations later.`,
    },
  ],
};

const COMP_273_QUIZ: PracticeQuizConfig = {
  courseId: 'comp273',
  courseLabel: 'Comp 273',
  title: 'Comp 273 Terms & Concepts',
  subtitle: 'Prof. Joseph Vybihal',
  questions: [
    {
      id: 'c273-1',
      question: `System Board Components`,
      answer: `| Component | Role |
|---|---|
| **Bus** | Links everything together |
| **RAM** | Storage for addresses and data |
| **Clock** | (Bus & CPU) regulates data movement |
| **PCI & ISA** | Peripherals (PCI faster) |
| **CPU** | Controls math, logic, data, movements & loops |
| **ALU** | LR inputs, A-Out output, status register — math ops |
| **IP, IC, IR** | Keeps track of current instruction |`,
    },
    {
      id: 'c273-2',
      question: `Data Types & Sizes`,
      answer: `| Type | Size |
|---|---|
| **Nibble** | 4 bits |
| **Byte** | 8 bits |
| **Word** | 16 bits |
| **Long Word** | 32 bits |
| **Quad Word** | 64 bits |`,
    },
    {
      id: 'c273-3',
      question: `Number Representations`,
      answer: `Binary (\`0b\`), Hexadecimal (\`0x\`), Octal (\`0\`), Decimal`,
    },
    {
      id: 'c273-4',
      question: `Two's Complement`,
      answer: `Invert all bits and add 1:

\`00111 → 11001\`

Provides a unique representation for \`0\` and supports subtraction via addition.`,
    },
    {
      id: 'c273-5',
      question: `IEEE Floating-Point Format`,
      answer: `| Name | Sign | Exponent | Mantissa | Total | Bias |
|---|---:|---:|---:|---:|---:|
| **Single** | 1 | 8 | 23 | 32 | $2^7 - 1$ (127) |
| **Double** | 1 | 11 | 52 | 64 | $2^{10} - 1$ (1023) |
| **Quad** | 1 | 15 | 111 | 128 | $2^{14} - 1$ (16383) |

*Note: mantissa omits the implicit leading \`1\`, and bias offsets the stored exponent.*`,
    },
    {
      id: 'c273-6',
      question: `Decimal Float to Binary Float`,
      answer: `Example: \`2.625\`

- Convert integer part (\`2 → 10\`)
- Repeatedly multiply fractional part by 2 and take the integer digit (\`0.625 → 1.25\`, \`0.25 → 0.5\`, \`0.5 → 1.0\`)
- Combine (\`2.625 → 10.101\`)
- Normalize exponent and drop leading \`1\` when writing the mantissa`,
    },
    {
      id: 'c273-7',
      question: `Flip-Flops`,
      answer: `- **D flip-flop:** Direct data storage
- **RS flip-flop:** Reset / Set
- **JK flip-flop:** Set / Toggle / Reset

See [Comp 273 Notes](/notes/comp273) for circuit diagrams.`,
    },
    {
      id: 'c273-8',
      question: `Plexers`,
      answer: `- **Encoder:** Single-bit inputs \`0..n\` → index value
- **Decoder:** Index value → \`n\` single-bit output branches
- **Multiplexer:** Many inputs + selector index → outputs selected input
- **Demultiplexer:** One input + selector index → routes input to selected output (others 0 or don't-care)`,
    },
    {
      id: 'c273-9',
      question: `CPU Loop Execution (Classical)`,
      answer: `1. \`MAR ← PC\`
2. \`PC ← PC + 1\`
3. \`AR ← MAR\`
4. \`DR ← RAM[AR]\`
5. \`MBR ← DR\`
6. \`IR ← MBR\`
7. \`CU ← IR(OP-Code)\``,
    },
    {
      id: 'c273-10',
      question: `Pipeline CPU Structure`,
      answer: `- \`Fetch → Load → ALU → Store\`
- Each stage executes concurrently on different instructions, increasing throughput.`,
    },
    {
      id: 'c273-11',
      question: `Micro-Programming Types`,
      answer: `- **Flat:** One instruction at a time
- **Pipeline:** Overlapped multi-stage execution of instructions
- **Cores:** Parallel execution across multiple processor cores`,
    },
    {
      id: 'c273-12',
      question: `Hazards, Faults & Stalls`,
      answer: `- **Hazard:** Potential danger to watch for (e.g., data/control dependency or possible divide-by-0)
- **Fault:** Error actually occurred (e.g., divide-by-0 trap)
- **Stall:** Pipeline cycle delayed waiting for data or resource readiness`,
    },
    {
      id: 'c273-13',
      question: `Co-Processor`,
      answer: `A specialized auxiliary processor containing only the hardware needed for its dedicated function (e.g., floating-point arithmetic).`,
    },
    {
      id: 'c273-14',
      question: `Improved Integer Multiplier Circuit`,
      answer: `- Multiplicand register (32 bits)
- Product register (64 bits) initialized with multiplier in the lower/leftmost 32 bits
- Conditionally add multiplicand to upper 32 bits of product, then shift product right
- Repeat 32 times; bits shifted past the upper 32 bits are finalized`,
    },
    {
      id: 'c273-15',
      question: `Multiprocessing — Types of Computers`,
      answer: `- **Single CPU:** One CPU chip (flat, pipelined, or hyper-threaded)
- **Multi-CPU:** Multiple CPU chips, each with its own data cache plus shared L2 cache
- **Single Core:** Optimized single CPU chip with bridge to system board
- **Multi-Core:** Single CPU chip housing multiple processor cores sharing a bus interface`,
    },
    {
      id: 'c273-16',
      question: `Private vs Shared Cache`,
      answer: `- **Private cache:** Closer to each core for faster access, but requires cache coherence (invalidation & snooping).
- **Shared cache:** Larger pooled capacity, but must handle contention when multiple cores access it concurrently.`,
    },
    {
      id: 'c273-17',
      question: `Two-Pass Assembly`,
      answer: `- **Pass 1:** Build symbol table mapping labels to offsets from base address \`x\`
- **Pass 2:** Resolve labels to addresses and emit machine instructions`,
    },
    {
      id: 'c273-18',
      question: `MIPS Virtual Memory`,
      answer: `- Layout (high → low): \`0x7fffffff\`, stack, heap, data, \`0x10000000\`, text, \`0x00400000\`, reserved
- \`$sp\` points to the top of the stack (decrease to push, increase to pop)
- \`$fp\` points to the start of the current subroutine's stack frame
- \`$gp\` points into \`.data\` for quick global access`,
    },
    {
      id: 'c273-19',
      question: `Subroutine Conventions`,
      answer: `- **Register convention:** Pass arguments in \`$a0–$a3\`, return in \`$v0–$v1\` — fast, limited registers
- **ANSI C stack convention:** Pass via stack (\`$sp\`) — supports arbitrary locals/args, slightly slower`,
    },
    {
      id: 'c273-20',
      question: `MIPS — Push & Pop`,
      answer: `\`\`\`plaintext
# Push
subi $sp, $sp, 8
sw   $s0, ($sp)
sw   $s1, 4($sp)

# Pop
lw   $s0, ($sp)
lw   $s1, 4($sp)
addi $sp, $sp, 8
\`\`\``,
    },
    {
      id: 'c273-21',
      question: `MIPS Function Calls`,
      answer: `\`\`\`plaintext
jal func        # jump to label and store return address in $ra

func:
    ...
    jr $ra      # return to caller
\`\`\``,
    },
    {
      id: 'c273-22',
      question: `I/O (Polling, Interrupt, DMA, Synchronous, Asynchronous)`,
      answer: `- **Polling:** Repeatedly check status until ready — blocks CPU, low hardware overhead
- **Interrupt:** Peripheral signals CPU when ready — requires interrupt hardware, frees CPU while waiting
- **DMA:** Direct Memory Access — transfers data directly to/from RAM over a bus without CPU intervention
- **Synchronous:** Transfer byte by byte (polling)
- **Asynchronous:** Program start address & length, continue other work until completion interrupt fires`,
    },
    {
      id: 'c273-23',
      question: `Amdahl's Law`,
      answer: `Overall speedup is limited by the fraction of work $f$ actually accelerated by a component with speedup $k$:

$$S = \\frac{1}{(1 - f) + f / k}$$`,
    },
  ],
};

export const PRACTICE_QUIZZES: ReadonlyMap<string, PracticeQuizConfig> = new Map([
  [COMP_202_QUIZ.courseId, COMP_202_QUIZ],
  [COMP_251_QUIZ.courseId, COMP_251_QUIZ],
  [COMP_273_QUIZ.courseId, COMP_273_QUIZ],
]);

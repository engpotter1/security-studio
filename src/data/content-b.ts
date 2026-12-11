import type { AlgorithmId } from "../lib/ciphers";
import type { AlgoContent, Localized } from "./types";

export const contentB: Partial<Record<AlgorithmId, Localized<AlgoContent>>> = {
  hill: {
    en: {
      name: "Hill Cipher",
      tagline: "Linear algebra as a cipher — a matrix swallows whole blocks of letters.",
      history:
        "Invented by Lester S. Hill in 1929 and published in the American Mathematical Monthly. It was the first practical cipher to process several symbols at once using matrix multiplication, and it influenced the design of modern block ciphers including the mixing layers of AES.",
      what: [
        "Hill takes the message in blocks of n letters, converts each block into a column vector of numbers, multiplies it by an n×n key matrix, and reduces every entry modulo 26. The result is the ciphertext block.",
        "Because each output letter depends on all n input letters of its block, single-letter frequency analysis is completely destroyed. This is polygraphic substitution — and it is the conceptual ancestor of the modern block cipher.",
      ],
      how: [
        { title: "Choose the matrix size n", body: "n = 2 processes letters in pairs (676 combinations), n = 3 in triples (17,576). Larger n means stronger diffusion and slower hand computation.", math: "M ∈ ℤ₂₆ⁿˣⁿ" },
        { title: "Split into blocks and pad", body: "Convert the message to letters only, then split it into blocks of n. If the last block is short, pad it with X.", math: "P = [p₁ p₂ … pₙ]ᵀ" },
        { title: "Multiply and reduce", body: "Each ciphertext letter is a dot product of one matrix row with the plaintext vector, taken modulo 26.", math: "C = M·P mod 26" },
        { title: "Decrypt with the inverse matrix", body: "Compute M⁻¹ modulo 26 using the adjugate matrix divided by the determinant — the determinant must be invertible mod 26.", math: "P = M⁻¹·C mod 26,  M⁻¹ = det(M)⁻¹ · adj(M)" },
      ],
      formula: {
        display: "C = M · P mod 26\nP = M⁻¹ · C mod 26\nM⁻¹ = det(M)⁻¹ · adj(M) mod 26,   gcd(det M, 26) = 1",
        caption: "Matrix multiplication over the ring ℤ₂₆",
        symbols: [
          { sym: "M", meaning: "the n×n key matrix with entries in ℤ₂₆" },
          { sym: "P", meaning: "plaintext block as a column vector" },
          { sym: "C", meaning: "ciphertext block as a column vector" },
          { sym: "det(M)", meaning: "determinant; must be coprime with 26" },
          { sym: "adj(M)", meaning: "adjugate (transposed cofactor) matrix" },
        ],
      },
      example: {
        plaintext: "HI THERE",
        keyLabel: "2×2 key matrix",
        keyValue: "M = [[3, 3], [2, 5]]",
        steps: [
          {
            "title": "Check the determinant",
            "body": "det = 3×5 − 3×2 = 15 − 6 = 9. Since gcd(9, 26) = 1, 9 has an inverse mod 26. It is 3, because 9×3 = 27 ≡ 1.",
            "math": "     ⎡3 3⎤\nM  = ⎣2 5⎦\n\ndet(M) = 3×5 − 3×2 = 9\n9⁻¹ ≡ 3  (mod 26)"
          },
          {
            "title": "Prepare the blocks",
            "body": "Remove the spaces and split the letters into pairs. A lone last letter is padded with X. Then turn each letter into its number.",
            "math": "HI   TH   ER   EX\n\nH=7 I=8   T=19 H=7   E=4 R=17   E=4 X=23"
          },
          {
            "title": "Encrypt HI",
            "body": "Write the block as a column under the key matrix and multiply. Row 1: 3×7 + 3×8 = 45, and 45 mod 26 = 19, which is T. Row 2: 2×7 + 5×8 = 54, and 54 mod 26 = 2, which is C.",
            "math": "     ⎡3 3⎤\nM  = ⎣2 5⎦\n        ×\n     ⎡7⎤\nP  = ⎣8⎦    (H, I)\n        =\n     ⎡3·7 + 3·8⎤   ⎡45⎤   ⎡19⎤\nC  = ⎣2·7 + 5·8⎦ = ⎣54⎦ ≡ ⎣ 2⎦   (mod 26)  →  T C"
          },
          {
            "title": "Continue with TH",
            "body": "T = 19 and H = 7. Row 1: 3×19 + 3×7 = 78, and 78 mod 26 = 0, which is A. Row 2: 2×19 + 5×7 = 73, and 73 mod 26 = 21, which is V.",
            "math": "     ⎡3 3⎤\nM  = ⎣2 5⎦\n        ×\n     ⎡19⎤\nP  = ⎣ 7⎦    (T, H)\n        =\n     ⎡3·19 + 3·7⎤   ⎡78⎤   ⎡ 0⎤\nC  = ⎣2·19 + 5·7⎦ = ⎣73⎦ ≡ ⎣21⎦   (mod 26)  →  A V"
          },
          {
            "title": "Finish the message",
            "body": "The same steps on ER give LP, and on the padded block EX give DT.",
            "math": "ER → [4, 17]ᵀ → [63, 93]ᵀ ≡ [11, 15]ᵀ → L P\nEX → [4, 23]ᵀ → [81, 123]ᵀ ≡ [3, 19]ᵀ → D T\n\nHI THERE → TC AV LP DT"
          },
          {
            "title": "Compute the inverse matrix",
            "body": "M⁻¹ = det⁻¹ · adj(M) mod 26 = 3 · [[5, −3], [−2, 3]] mod 26. Multiply each entry by 3 and reduce mod 26.",
            "math": "        ⎡ 5  −3⎤          ⎡15 17⎤\nM⁻¹ = 3·⎣−2   3⎦ mod 26 = ⎣20  9⎦"
          },
          {
            "title": "Decrypt to check",
            "body": "Multiply M⁻¹ by the block TC and HI comes back: 15×19 + 17×2 = 319, and 319 mod 26 = 7, which is H. 20×19 + 9×2 = 398, and 398 mod 26 = 8, which is I.",
            "math": "     ⎡15 17⎤\nM⁻¹= ⎣20  9⎦\n        ×\n     ⎡19⎤\nC  = ⎣ 2⎦    (T, C)\n        =\n     ⎡15·19 + 17·2⎤   ⎡319⎤   ⎡7⎤\nP  = ⎣20·19 +  9·2⎦ = ⎣398⎦ ≡ ⎣8⎦   (mod 26)  →  H I"
          }
        ],
        ciphertext: "TCAVLPDT",
      },
      strengths: [
        "Polygraphic: each ciphertext letter depends on the whole block, killing single-letter frequency analysis.",
        "Keyspace grows explosively — the number of invertible n×n matrices over ℤ₂₆ is enormous even for n = 3.",
        "Genuine linear algebra in practice: determinants, adjugates, modular inverses.",
        "Direct conceptual ancestor of the MixColumns diffusion layer in AES.",
      ],
      weaknesses: [
        "Completely linear — a known-plaintext attack solves the key matrix with n² equations using Gaussian elimination mod 26.",
        "Only 26 letters per block position, so patterns across blocks can still leak.",
        "A singular matrix (det ≡ 0 or not coprime with 26) is unusable; careless key generation fails silently.",
        "Padding with X reveals message length and leaves a fingerprint.",
      ],
      attacks: [
        { name: "Known-plaintext linear solve", desc: "n linearly independent plaintext/ciphertext block pairs give M directly by inverting the plaintext matrix mod 26.", cost: "instant with n blocks" },
        { name: "Digraph/trigraph frequency", desc: "For n=2, match the most common ciphertext pairs against the most common plaintext pairs.", cost: "minutes" },
        { name: "Chosen plaintext", desc: "Feeding the identity-like vectors e₁…eₙ reveals each column of the key matrix one at a time.", cost: "n encryptions" },
      ],
      verdict:
        "Hill is the most mathematically beautiful classical cipher and the most instructive warning: linearity is a fatal flaw. It shows exactly why modern ciphers must mix linear diffusion with non-linear confusion.",
      lab: {
        inputPlaceholder: "Type letters only; they will be blocked into vectors…",
        presets: [
          { label: "Pairs", value: "HILL CIPHER BLOCKS" },
          { label: "Odd length", value: "LINEAR ALGEBRA" },
          { label: "Long", value: "MATRIX MULTIPLICATION MODULO TWENTY SIX" },
        ],
      },
    },
    ar: {
      name: "شيفرة هيل",
      tagline: "الجبر الخطي كشيفرة — مصفوفة تبتلع كتلًا كاملة من الحروف.",
      history:
        "اخترعها ليستر هيل عام 1929 ونشرها في مجلة American Mathematical Monthly. وكانت أول شيفرة عملية تعالج عدة رموز دفعة واحدة بضرب المصفوفات، وأثّرت في تصميم الشيفرات الكتلية الحديثة بما فيها طبقات الخلط في AES.",
      what: [
        "هيل بتاخد الرسالة في كتل من n حروف، وتحوّل كل كتلة لمتجه عمودي من الأرقام، وتضربه في مصفوفة مفتاح n×n، وكل رقم في الناتج بناخد له باقي القسمة على 26. الناتج هو كتلة النص المشفّر.",
        "وعشان كل حرف في الناتج بيعتمد على كل حروف الكتلة اللي دخلت، تحليل تكرار الحرف الواحد بينهار تمامًا. وهي أصل فكرة الشفرات الكتلية الحديثة."
      ],
      how: [
        {
          "title": "اختار حجم المصفوفة n",
          "body": "n = 2 بيعالج الحروف أزواج (676 احتمال)، و n = 3 بيعالجها تلاتات (17,576). وكل ما n تكبر الخلط بيقوى والحساب باليد بيتعب.",
          "math": "M ∈ ℤ₂₆ⁿˣⁿ"
        },
        {
          "title": "قسّم لكتل واحشي",
          "body": "خلّي الرسالة حروف بس وقسّمها كتل طول كل واحدة n. لو آخر كتلة ناقصة كمّلها بحرف X.",
          "math": "P = [p₁ p₂ … pₙ]ᵀ"
        },
        {
          "title": "اضرب واختصر",
          "body": "كل حرف مشفّر هو حاصل ضرب صف من المصفوفة في متجه الرسالة، وبناخد الباقي mod 26.",
          "math": "C = M·P mod 26"
        },
        {
          "title": "فك التشفير بالمصفوفة العكسية",
          "body": "احسب M⁻¹ mod 26 بالمصفوفة المصاحبة مقسومة على المحدد، ولازم المحدد يكون ليه معكوس mod 26.",
          "math": "P = M⁻¹·C mod 26,  M⁻¹ = det(M)⁻¹ · adj(M)"
        }
      ],
      formula: {
        display: "C = M · P mod 26\nP = M⁻¹ · C mod 26\nM⁻¹ = det(M)⁻¹ · adj(M) mod 26,   gcd(det M, 26) = 1",
        caption: "ضرب مصفوفات فوق الحلقة ℤ₂₆",
        symbols: [
          { sym: "M", meaning: "مصفوفة المفتاح n× بعناصر من ℤ₂₆" },
          { sym: "P", meaning: "كتلة النص الأصلي كمتجه عمودي" },
          { sym: "C", meaning: "كتلة النص المشفَّر كمتجه عمودي" },
          { sym: "det(M)", meaning: "المحدد؛ يجب أن يكون أوليًا نسبيًا مع 26" },
          { sym: "adj(M)", meaning: "المصفوفة المصاحبة (منقولة مصفوفة العوامل المرافقة)" },
        ],
      },
      example: {
        plaintext: "HI THERE",
        keyLabel: "مصفوفة مفتاح 2×2",
        keyValue: "M = [[3, 3], [2, 5]]",
        steps: [
          {
            "title": "اتأكد من المحدد",
            "body": "det = 3×5 − 3×2 = 15 − 6 = 9. و gcd(9, 26) = 1، يعني لـ 9 معكوس mod 26 وهو 3، لأن 9×3 = 27 ≡ 1.",
            "math": "     ⎡3 3⎤\nM  = ⎣2 5⎦\n\ndet(M) = 3×5 − 3×2 = 9\n9⁻¹ ≡ 3  (mod 26)"
          },
          {
            "title": "جهّز الكتل",
            "body": "شيل المسافات وقسّم الحروف أزواج. الحرف الأخير لوحده بنكمّله بـ X. وبعدين نحوّل كل حرف لرقمه.",
            "math": "HI   TH   ER   EX\n\nH=7 I=8   T=19 H=7   E=4 R=17   E=4 X=23"
          },
          {
            "title": "شفّر HI",
            "body": "حط الكتلة كعمود (تحت مصفوفة المفتاح) واضرب. الصف الأول: 3×7 + 3×8 = 45، وباقي القسمة على 26 يطلع 19 يعني T. الصف التاني: 2×7 + 5×8 = 54، والباقي 2 يعني C.",
            "math": "     ⎡3 3⎤\nM  = ⎣2 5⎦\n        ×\n     ⎡7⎤\nP  = ⎣8⎦    (H, I)\n        =\n     ⎡3·7 + 3·8⎤   ⎡45⎤   ⎡19⎤\nC  = ⎣2·7 + 5·8⎦ = ⎣54⎦ ≡ ⎣ 2⎦   (mod 26)  →  T C"
          },
          {
            "title": "كمّل مع TH",
            "body": "T = 19 و H = 7. الصف الأول: 3×19 + 3×7 = 78 والباقي 0 يعني A. الصف التاني: 2×19 + 5×7 = 73 والباقي 21 يعني V.",
            "math": "     ⎡3 3⎤\nM  = ⎣2 5⎦\n        ×\n     ⎡19⎤\nP  = ⎣ 7⎦    (T, H)\n        =\n     ⎡3·19 + 3·7⎤   ⎡78⎤   ⎡ 0⎤\nC  = ⎣2·19 + 5·7⎦ = ⎣73⎦ ≡ ⎣21⎦   (mod 26)  →  A V"
          },
          {
            "title": "خلّص الرسالة",
            "body": "نفس الخطوات على ER بتدّي LP، وعلى الكتلة المحشية EX بتدّي DT.",
            "math": "ER → [4, 17]ᵀ → [63, 93]ᵀ ≡ [11, 15]ᵀ → L P\nEX → [4, 23]ᵀ → [81, 123]ᵀ ≡ [3, 19]ᵀ → D T\n\nHI THERE → TC AV LP DT"
          },
          {
            "title": "احسب المصفوفة العكسية",
            "body": "M⁻¹ = det⁻¹ · adj(M) mod 26 = 3 · [[5, −3], [−2, 3]] mod 26. نضرب كل عنصر في 3 ونختصر mod 26.",
            "math": "        ⎡ 5  −3⎤          ⎡15 17⎤\nM⁻¹ = 3·⎣−2   3⎦ mod 26 = ⎣20  9⎦"
          },
          {
            "title": "فك التشفير للتأكد",
            "body": "نضرب M⁻¹ في كتلة TC فترجع HI: 15×19 + 17×2 = 319 والباقي 7 يعني H، و 20×19 + 9×2 = 398 والباقي 8 يعني I.",
            "math": "     ⎡15 17⎤\nM⁻¹= ⎣20  9⎦\n        ×\n     ⎡19⎤\nC  = ⎣ 2⎦    (T, C)\n        =\n     ⎡15·19 + 17·2⎤   ⎡319⎤   ⎡7⎤\nP  = ⎣20·19 +  9·2⎦ = ⎣398⎦ ≡ ⎣8⎦   (mod 26)  →  H I"
          }
        ],
        ciphertext: "TCAVLPDT",
      },
      strengths: [
        "متعددة الرموز: كل حرف مشفَّر يعتمد على الكتلة كلها، فينهار تحليل تكرار الحرف الواحد.",
        "فضاء المفاتيح ينفجر نموًا — عدد المصفوفات القابلة للعكس n×n فوق ℤ₂₆ هائل حتى عند n = 3.",
        "جبر خطي حقيقي عمليًا: محددات ومصفوفات مصاحبة ومعكوسات نمطية.",
        "السلف المباشر لطبقة MixColumns الانتشارية في AES.",
      ],
      weaknesses: [
        "خطية تمامًا — هجوم النص المعروف يحل مصفوفة المفتاح بـ n² معادلة باستخدام الحذف الغاوسي mod 26.",
        "26 حرفًا فقط في كل موضع، فالأنماط بين الكتل قد تتسرب.",
        "المصفوفة غير القابلة للعكس (det ≡ 0 أو غير أولي نسبيًا مع 26) لا تصلح، وتوليد المفاتيح المهمل يفشل بصمت.",
        "الحشو بحرف X يكشف طول الرسالة ويترك بصمة.",
      ],
      attacks: [
        { name: "الحل الخطي بالنص المعروف", desc: "n من أزواج الكتل المستقلة خطيًا تعطي M مباشرة بعكس مصفوفة النص الأصلي mod 26.", cost: "فوري بـ n كتل" },
        { name: "تحليل تكرار الأزواج والثلاثيات", desc: "عند n=2 طابق أكثر الأزواج تكرارًا في النص المشفَّر مع أكثرها في النص الأصلي.", cost: "دقائق" },
        { name: "النص المختار", desc: "إدخال المتجهات الأساسية e₁…eₙ يكشف كل عمود من مصفوفة المفتاح واحدًا واحدًا.", cost: "n عمليات تشفير" },
      ],
      verdict:
        "هيل أجمل الشيفرات الكلاسيكية رياضيًا وأكثرها تحذيرًا تعليميًا: الخطية عيب قاتل. وهي تُظهر بالضبط لماذا يجب أن تمزج الشيفرات الحديثة بين الانتشار الخطي والتشويش غير الخطي.",
      lab: {
        inputPlaceholder: "اكتب أحرفًا فقط وسيتم تكتيلها في متجهات…",
        presets: [
          { label: "أزواج", value: "HILL CIPHER BLOCKS" },
          { label: "طول فردي", value: "LINEAR ALGEBRA" },
          { label: "طويل", value: "MATRIX MULTIPLICATION MODULO TWENTY SIX" },
        ],
      },
    },
  },

  /* ============================== 10 · XOR ============================== */
  sha2: {
    en: {
      name: "SHA-2 Hashing (SHA-256 / SHA-512)",
      tagline: "A one-way fingerprint — 256 or 512 bits you can compute but never reverse.",
      history:
        "Designed by the NSA and published by NIST in 2001 as the SHA-2 family (FIPS 180-4). SHA-256 works on 32-bit words, SHA-512 on 64-bit words; the two share the same design and differ in block size, round count and output length. SHA-2 secures TLS certificates, password storage, Git commit identities, Bitcoin mining and blockchain addresses. Its predecessor SHA-1 was broken with a practical collision in 2017; SHA-256 and SHA-512 remain unbroken.",
      what: [
        "SHA-2 is not a cipher — it is a cryptographic hash function. There is no key and no decryption. It maps a message of any length to a fixed digest that behaves like a fingerprint: the same input always gives the same output, and any change to the input changes roughly half of the output bits.",
        "The family has two engines in this studio. SHA-256 compresses 512-bit blocks with 64 rounds of 32-bit arithmetic and returns 64 hex characters. SHA-512 compresses 1024-bit blocks with 80 rounds of 64-bit arithmetic and returns 128 hex characters. Longer digests cost more but give a wider margin against collision search.",
        "Three properties make it cryptographic: pre-image resistance (you cannot go backwards from hash to message), second pre-image resistance (you cannot find another message with the same hash), and collision resistance (you cannot find any two messages that share a hash).",
      ],
      how: [
        { title: "Pick the variant", body: "SHA-256 for 32-bit platforms, short signatures and Bitcoin; SHA-512 for 64-bit platforms, where it is often faster and gives a 512-bit digest.", math: "SHA-256 → 256 bits ,  SHA-512 → 512 bits" },
        { title: "Pad the message", body: "Append a single 1 bit, then zeros, then the original bit length as a 64-bit (SHA-256) or 128-bit (SHA-512) big-endian integer, so the total is a multiple of 512 or 1024 bits.", math: "L ‖ 1 ‖ 0…0 ‖ len ≡ 0 (mod 512 or 1024)" },
        { title: "Split into blocks and expand the schedule", body: "Sixteen words per block are stretched to 64 (SHA-256) or 80 (SHA-512) words using rotations and XORs.", math: "Wₜ = Wₜ₋₁₆ + σ₀(Wₜ₋₁₅) + Wₜ₋₇ + σ₁(Wₜ₋₂)" },
        { title: "Run the compression rounds", body: "Eight working variables a…h are mixed with the schedule and the fixed constants Kₜ using Ch, Maj, Σ₀ and Σ₁ — 64 rounds for SHA-256, 80 for SHA-512.", math: "T₁ = h + Σ₁(e) + Ch(e,f,g) + Kₜ + Wₜ\nT₂ = Σ₀(a) + Maj(a,b,c)" },
        { title: "Feed forward", body: "Add the compressed block into the running state H, then repeat for the next block. After the last block, H is the digest.", math: "H = H + [a…h] mod 2³² (or 2⁶⁴)" },
      ],
      formula: {
        display: "SHA-256 : {0,1}* → {0,1}²⁵⁶   64 rounds, 512-bit blocks\nSHA-512 : {0,1}* → {0,1}⁵¹²   80 rounds, 1024-bit blocks\nh = H(m)               ← NOT reversible\nΣ₀(a) = ROTR²(a) ⊕ ROTR¹³(a) ⊕ ROTR²²(a)        (SHA-256)\nΣ₀(a) = ROTR²⁸(a) ⊕ ROTR³⁴(a) ⊕ ROTR³⁹(a)      (SHA-512)\nCh(e,f,g) = (e ∧ f) ⊕ (¬e ∧ g)",
        caption: "A compression function iterated over 512-bit (SHA-256) or 1024-bit (SHA-512) blocks",
        symbols: [
          { sym: "m", meaning: "the input message of arbitrary length" },
          { sym: "h", meaning: "the digest: 64 hex characters (256) or 128 hex characters (512)" },
          { sym: "Wₜ", meaning: "the message schedule: 64 words (256) or 80 words (512)" },
          { sym: "Kₜ", meaning: "fixed round constants from the cube roots of the first primes" },
          { sym: "ROTRⁿ", meaning: "circular right rotation by n bits" },
          { sym: "Ch / Maj", meaning: "'choose' and 'majority' non-linear bit functions" },
        ],
      },
      example: {
        plaintext: "abc",
        keyLabel: "Key",
        keyValue: "none (keyless hash)",
        steps: [
          { title: "Measure the input", body: "'abc' is 3 bytes = 24 bits — the same message for both variants.", math: "L = 24" },
          { title: "Pad to one block", body: "SHA-256 pads to 512 bits: 0x80, then zeros, then the 8-byte length 0x18. SHA-512 pads to 1024 bits with a 16-byte length field.", math: "61 62 63 80 00…00 18" },
          { title: "Load the first words", body: "The block starts with the ASCII of 'abc' packed big-endian, then the length word at the end.", math: "W₀ = 0x61626380 (SHA-256)" },
          { title: "Initialise the state", body: "Eight constants taken from the fractional parts of the square roots of the first primes — 32-bit for SHA-256, 64-bit for SHA-512.", math: "H₀ = 6a09e667 … (SHA-256)" },
          { title: "Compress", body: "One block means 64 rounds for SHA-256 and 80 rounds for SHA-512, then the feed-forward addition.", math: "H ← H + compression(block)" },
          { title: "Read the digests", body: "Both values are the official FIPS test vectors for 'abc' — matching them proves the implementation is correct.", math: "SHA-256: ba7816bf 8f01cfea … f20015ad\nSHA-512: ddaf35a1 93617aba … 54ca49f" },
        ],
        ciphertext: "SHA-256: ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad\nSHA-512: ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f",
      },
      strengths: [
        "Fixed-size output for any input, in two sizes: 256 bits for speed and size, 512 bits for the widest margin.",
        "Avalanche effect: changing one bit of input flips about half of the output bits.",
        "Collision resistant — no practical collision has ever been found for either variant, unlike MD5 and SHA-1.",
        "Ubiquitous and hardware-accelerated: TLS, Git, Bitcoin, and the core of PBKDF2 and other password KDFs.",
      ],
      weaknesses: [
        "It is not encryption — there is no way to decrypt a hash, by design.",
        "Fast hashing is a liability for passwords: billions of guesses per second on GPUs, so salts and slow KDFs are mandatory.",
        "No built-in integrity key — use HMAC-SHA256 or HMAC-SHA512 if you need authentication.",
        "Theoretical length-extension attacks affect raw Merkle–Damgård usage.",
      ],
      attacks: [
        { name: "Brute force / rainbow tables", desc: "Hash every candidate until one matches. Effective only against weak, short or unsalted inputs.", cost: "2²⁵⁶ / 2⁵¹² — infeasible" },
        { name: "Collision search (birthday)", desc: "Find any two inputs with the same digest. Expected work is 2¹²⁸ for SHA-256 and 2²⁵⁶ for SHA-512.", cost: "2¹²⁸ / 2²⁵⁶ operations" },
        { name: "Length extension", desc: "Given H(secret ‖ msg), compute H(secret ‖ msg ‖ padding ‖ extra) without knowing the secret.", cost: "trivial — hence HMAC" },
      ],
      verdict:
        "SHA-2 is the workhorse of modern trust. It cannot protect confidentiality, but it provides the integrity, identity and proof-of-work the internet runs on — and having both 256 and 512 in one place lets you show the difference in word size and round count directly.",
      lab: {
        inputPlaceholder: "Type anything — even one changed character rewrites the whole digest…",
        presets: [
          { label: "FIPS vector", value: "abc" },
          { label: "Empty-ish", value: " " },
          { label: "Sentence", value: "The quick brown fox jumps over the lazy dog" },
        ],
      },
    },
    ar: {
      name: "تجزئة SHA-2 (SHA-256 / SHA-512)",
      tagline: "بصمة أحادية الاتجاه — 256 أو 512 بت تحسبها ولا تعكسها أبدًا.",
      history:
        "صممتها وكالة الأمن القومي ونشرها معهد NIST عام 2001 ضمن عائلة SHA-2 (المعيار FIPS 180-4). SHA-256 بتشتغل بكلمات 32 بت، وSHA-512 بكلمات 64 بت، والاتنين نفس التصميم ويختلفوا في حجم الكتلة وعدد الجولات وطول الناتج. وSHA-2 بتأمّن شهادات TLS وتخزين كلمات المرور وهوية التزامات Git وتعدين البيتكوين وعناوين البلوكتشين. وقد كُسرت سلفتها SHA-1 بتصادم عملي عام 2017، بينما ما زالت SHA-256 و SHA-512 صامدة.",
      what: [
        "SHA-2 مش شفرة، دي دالة تجزئة (Hash). مفيش مفتاح ومفيش فك تشفير: بتاخد أي رسالة وبتطلّع بصمة طولها ثابت.",
        "العائلة فيها محركين في الاستوديو ده. SHA-256 بتضغط كتل 512 بت في 64 جولة بحساب 32 بت وترجّع 64 رمز سداسي عشر. وSHA-512 بتضغط كتل 1024 بت في 80 جولة بحساب 64 بت وترجّع 128 رمز. البصمة الأطول بتكلف أكتر بس بتدي هامش أوسع ضد بحث التصادم.",
        "وفيه تلات خصائص بتخلّيها تشفيرية: مقاومة الصورة الأولى (مستحيل ترجع من البصمة للرسالة)، ومقاومة الصورة الثانية (صعب تلاقي رسالة تانية بنفس البصمة)، ومقاومة التصادم (صعب تلاقي رسالتين مختلفتين بنفس البصمة).",
      ],
      how: [
        { title: "اختار النسخة", body: "SHA-256 للمنصات 32 بت والتوقيعات القصيرة والبيتكوين، وSHA-512 للمنصات 64 بت حيث بتكون أسرع غالبًا وبتدي بصمة 512 بت.", math: "SHA-256 → 256 bits ,  SHA-512 → 512 bits" },
        { title: "احشي الرسالة", body: "ضيف بت قيمته 1 وبعده أصفار، وبعدها طول الرسالة كرقم 64 بت (لـ SHA-256) أو 128 بت (لـ SHA-512) بترتيب big-endian، بحيث الطول الكلي يبقى من مضاعفات 512 أو 1024 بت.", math: "L ‖ 1 ‖ 0…0 ‖ len ≡ 0 (mod 512 or 1024)" },
        { title: "قسّم لكتل ووسّع الجدول", body: "ست عشرة كلمة في كل كتلة بتتمدّ لـ64 كلمة (SHA-256) أو 80 كلمة (SHA-512) بالتدوير و XOR.", math: "Wₜ = Wₜ₋₁₆ + σ₀(Wₜ₋₁₅) + Wₜ₋₇ + σ₁(Wₜ₋₂)" },
        { title: "نفّذ جولات الضغط", body: "تمانية متغيرات a…h بتتخلط مع الجدول والثوابت Kₜ باستخدام Ch و Maj و Σ₀ و Σ₁ — 64 جولة لـ SHA-256 و80 لـ SHA-512.", math: "T₁ = h + Σ₁(e) + Ch(e,f,g) + Kₜ + Wₜ\nT₂ = Σ₀(a) + Maj(a,b,c)" },
        { title: "اجمع على الحالة", body: "ضيف الكتلة بعد الخلط على الحالة H وكرر للكتلة اللي بعدها. بعد آخر كتلة H هي البصمة.", math: "H = H + [a…h] mod 2³² (or 2⁶⁴)" },
      ],
      formula: {
        display: "SHA-256 : {0,1}* → {0,1}²⁵⁶   64 rounds, 512-bit blocks\nSHA-512 : {0,1}* → {0,1}⁵¹²   80 rounds, 1024-bit blocks\nh = H(m)               ← NOT reversible\nΣ₀(a) = ROTR²(a) ⊕ ROTR¹³(a) ⊕ ROTR²²(a)        (SHA-256)\nΣ₀(a) = ROTR²⁸(a) ⊕ ROTR³⁴(a) ⊕ ROTR³⁹(a)      (SHA-512)\nCh(e,f,g) = (e ∧ f) ⊕ (¬e ∧ g)",
        caption: "دالة ضغط تُكرَّر على كتل 512 بت (SHA-256) أو 1024 بت (SHA-512)",
        symbols: [
          { sym: "m", meaning: "رسالة المدخل بأي طول" },
          { sym: "h", meaning: "الملخص: 64 رمز سداسي عشر (256) أو 128 رمز (512)" },
          { sym: "Wₜ", meaning: "جدول الرسالة: 64 كلمة (256) أو 80 كلمة (512)" },
          { sym: "Kₜ", meaning: "ثوابت جولات مأخوذة من الجذور التكعيبية للأعداد الأولية" },
          { sym: "ROTRⁿ", meaning: "تدوير دائري لليمين بمقدار n بت" },
          { sym: "Ch / Maj", meaning: "دالتا «الاختيار» و«الأغلبية» غير الخطيتين" },
        ],
      },
      example: {
        plaintext: "abc",
        keyLabel: "المفتاح",
        keyValue: "لا يوجد (تجزئة بلا مفتاح)",
        steps: [
          { title: "قس المدخل", body: "كلمة 'abc' طولها 3 بايت = 24 بت، ونفس الرسالة للنسختين.", math: "L = 24" },
          { title: "احشي لحد كتلة واحدة", body: "SHA-256 بتحشي لـ512 بت: 0x80 وأصفار وبعدها حقل الطول 8 بايت 0x18. وSHA-512 بتحشي لـ1024 بت بحقل طول 16 بايت.", math: "61 62 63 80 00…00 18" },
          { title: "حمّل أول الكلمات", body: "الكتلة بتبدأ برموز 'abc' بترتيب big-endian، وكلمة الطول في الآخر.", math: "W₀ = 0x61626380 (SHA-256)" },
          { title: "جهّز الحالة الأولى", body: "تمانية ثوابت من الأجزاء الكسرية للجذور التربيعية لأول الأعداد الأولية — 32 بت لـ SHA-256 و64 بت لـ SHA-512.", math: "H₀ = 6a09e667 … (SHA-256)" },
          { title: "اضغط", body: "كتلة واحدة معناها 64 جولة لـ SHA-256 و80 جولة لـ SHA-512 وبعدها جمع على الحالة.", math: "H ← H + compression(block)" },
          { title: "اقرا البصمتين", body: "القيمتين دول متجهات اختبار FIPS الرسمية لـ'abc'، ومطابقتهم دليل إن التنفيذ صح.", math: "SHA-256: ba7816bf 8f01cfea … f20015ad\nSHA-512: ddaf35a1 93617aba … 54ca49f" },
        ],
        ciphertext: "SHA-256: ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad\nSHA-512: ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f",
      },
      strengths: [
        "ناتج بحجم ثابت لأي مدخل، وبحجمين: 256 بت للسرعة والحجم، و512 بت لأوسع هامش.",
        "تأثير الانهيار الجليدي: تغيير بت واحد في المدخل يقلب نص بتات الناتج.",
        "مقاومة للتصادم — لم يُعثر على أي تصادم عملي لأي من النسختين، بخلاف MD5 و SHA-1.",
        "منتشرة ومسرّعة عتاديًا: TLS وGit والبيتكوين ونواة PBKDF2 وغيرها من دوال اشتقاق كلمات المرور.",
      ],
      weaknesses: [
        "ليست تشفيرًا — لا توجد أي طريقة لفك التجزئة، وهذا مقصود بالتصميم.",
        "سرعة التجزئة خطر على كلمات المرور: مليارات التخمينات في الثانية على GPUs، لذا التمليح والدوال البطيئة إلزامية.",
        "لا يوجد مفتاح سلامة مدمج — استخدم HMAC-SHA256 أو HMAC-SHA512 إذا احتجت توثيقًا.",
        "هجمات امتداد الطول النظرية تصيب استخدام Merkle–Damgård الخام.",
      ],
      attacks: [
        { name: "البحث الشامل وجداول قوس قزح", desc: "جزّئ كل مرشح حتى تجد مطابقًا. ولا ينجح إلا مع المدخلات الضعيفة أو القصيرة أو غير المملحة.", cost: "2²⁵⁶ / 2⁵¹² — مستحيل" },
        { name: "بحث التصادم (عيد الميلاد)", desc: "إيجاد أي مدخلين لهما نفس الملخص. الجهد المتوقع 2¹²⁸ لـ SHA-256 و2²⁵⁶ لـ SHA-512.", cost: "2¹²⁸ / 2²⁵⁶ عملية" },
        { name: "امتداد الطول", desc: "بمعرفة H(secret ‖ msg) يمكن حساب H(secret ‖ msg ‖ padding ‖ extra) دون معرفة السر.", cost: "تافه — ولهذا وُجد HMAC" },
      ],
      verdict:
        "SHA-2 هي عمود الثقة الحديث. لا تحمي السرية، لكنها توفر السلامة والهوية وإثبات العمل اللي الإنترنت قايم عليه — ووجود النسختين 256 و512 في مكان واحد بيوريك الفرق في حجم الكلمة وعدد الجولات على طول.",
      lab: {
        inputPlaceholder: "اكتب أي شيء — حتى تغيير حرف واحد يعيد كتابة الملخص كله…",
        presets: [
          { label: "متجه FIPS", value: "abc" },
          { label: "فراغ تقريبًا", value: " " },
          { label: "جملة", value: "The quick brown fox jumps over the lazy dog" },
        ],
      },
    },
  },
  jefferson: {
    en: {
      name: "Jefferson Disk / Cylinder",
      tagline: "A cylinder of scrambled alphabets — Thomas Jefferson's wheel cipher, a century ahead of its time.",
      history:
        "Invented around 1795 by Thomas Jefferson and independently reinvented by Étienne Bazeries in 1891, the wheel cipher stacked dozens of disks, each carrying the alphabet in a different scrambled order. Jefferson apparently never used his own device, and the design sat forgotten until the US Army adopted a near-identical system as the M-94 in 1922 — which served into World War II.",
      what: [
        "The Jefferson disk is a polyalphabetic substitution cipher with a physical twist: instead of one alphabet or a repeating keyword of shifts, you own a set of disks — here 20 — each printed with the alphabet in its own scrambled order. The secret key is the order in which the disks are stacked on the axle.",
        "Each letter of the message uses the next disk in the stack: you rotate that disk until the plaintext letter shows, then read off the letter a fixed number of positions away on the same disk — 7 positions forward here. Decryption reads 7 positions back. Because every disk scrambles the alphabet differently, the same plaintext letter encrypts to a different letter almost every time.",
      ],
      how: [
        { title: "Turn the keyword into a disk order", body: "Each keyword letter (A=0…Z=25) picks a disk by its number modulo 20. The sequence of disks is the working stack.", math: "KEY: CIPHER → 2, 8, 15, 7, 4, 17 → disks 3, 9, 16, 8, 5, 18" },
        { title: "Find the plaintext letter on its disk", body: "Take the next message letter and locate its position (0-25) on the next disk in the order.", math: "R on disk 3 → position 19" },
        { title: "Read 7 positions forward", body: "The ciphertext letter is the one sitting 7 places ahead on the same disk, wrapping around the wheel.", math: "(19 + 7) mod 26 = 0 → disk 3 letter at 0" },
        { title: "Decrypt by reading backwards", body: "Find the ciphertext letter on the same disk and step 7 positions back to recover the plaintext.", math: "(0 − 7 + 26) mod 26 = 19 → R" },
      ],
      formula: {
        display: "C = Dₖ[(pos(P, Dₖ) + 7) mod 26]\nP = Dₖ[(pos(C, Dₖ) − 7 + 26) mod 26]",
        caption: "Every disk is its own scrambled alphabet; the keyword chooses which disk encrypts each letter",
        symbols: [
          { sym: "Dₖ", meaning: "the disk selected for this letter by the keyword" },
          { sym: "pos(X, Dₖ)", meaning: "position of letter X on disk Dₖ (0-25)" },
          { sym: "7", meaning: "the fixed row distance between plaintext and ciphertext on a disk" },
          { sym: "k", meaning: "index cycling through the keyword-derived disk order" },
        ],
      },
      example: {
        plaintext: "RETREAT",
        keyLabel: "Keyword",
        keyValue: "CIPHER",
        steps: [
          { title: "Build the disk order", body: "CIPHER becomes the numbers 2, 8, 15, 7, 4, 17 — so disks 3, 9, 16, 8, 5, 18 are stacked in that order.", math: "C=2  I=8  P=15  H=7  E=4  R=17" },
          { title: "Encrypt R on disk 3", body: "R sits at position 19 on disk 3; stepping 7 forward lands on position 0, whose letter is the output.", math: "R: (19 + 7) mod 26 = 0 → disk 3[0]" },
          { title: "Encrypt E on disk 9", body: "The second letter uses the second disk, a completely different scrambled alphabet — so this E has no relation to any other E.", math: "E: disk 9, (pos + 7) mod 26" },
          { title: "Watch the repeats scatter", body: "RETREAT has R, E and T twice each, but each copy meets a different disk, so the ciphertext shows no repeated pattern.", math: "R,E,T,R,E,T → six different letters" },
          { title: "Cycle the order", body: "The 7th letter wraps back to the first disk in the stack, so the period equals the keyword length.", math: "letter 7 → disk 3 again" },
        ],
        ciphertext: "(depends on the 20 fixed disks — try it live below)",
      },
      strengths: [
        "With 36 real disks there are 36! possible stack orders — far beyond brute force by hand.",
        "Each disk is an independent scrambled alphabet, so single-letter frequency analysis fails outright.",
        "The key (disk order) is compact: a short keyword or a numbered list is all two parties must share.",
        "So far ahead of its time that a 1922 US Army redesign of the same idea served into the 1940s.",
      ],
      weaknesses: [
        "The stack repeats with the keyword's period, so long messages leak that period to statistical tests.",
        "Known-plaintext attacks are devastating: one aligned plaintext-ciphertext pair reveals disk identities and order.",
        "With only 20 distinct disks, repeated use of the same keyword narrows the possibilities fast.",
        "Physical security was everything — capture the cylinder and the whole system is gone.",
      ],
      attacks: [
        { name: "Known-plaintext alignment", desc: "Given one plaintext-ciphertext pair, test each known disk at each position; the matching disk reveals itself and the offset row.", cost: "seconds on a computer" },
        { name: "Period discovery", desc: "Index of coincidence and Kasiski-style distance tests expose the keyword length; the message then splits into independent single-disk strips.", cost: "minutes, automated" },
        { name: "Per-strip frequency analysis", desc: "Each fixed-disk strip is a monoalphabetic substitution on that disk's alphabet and yields to standard frequency analysis.", cost: "minutes per strip" },
      ],
      verdict:
        "Jefferson's wheel was brilliant — strong enough that the US military reinvented and fielded it 130 years later — but its repeating stack and known-plaintext fragility make it a museum piece today. It remains one of the most elegant physical cipher machines ever conceived.",
      lab: {
        inputPlaceholder: "Type a message; the keyword chooses which disk encrypts each letter…",
        presets: [
          { label: "Military", value: "RETREAT AT SUNSET" },
          { label: "Historical", value: "THE WHEEL CIPHER OF THOMAS JEFFERSON" },
          { label: "Repeats", value: "MEET ME AT THE SECRET MEETING" },
        ],
      },
    },
    ar: {
      name: "قرص / أسطوانة جيفرسون",
      tagline: "أسطوانة من الأبجديات المخلوطة — شيفرة العجلة التي اخترعها توماس جيفرسون قبل عصره بقرن.",
      history:
        "اخترعها توماس جيفرسون حوالي عام 1795، وأعاد اكتشافها إتيان بازري مستقلًا عام 1891: عشرات الأقراص مكدسة على محور، كل قرص يحمل الأبجدية بترتيب مخلوط مختلف. يبدو أن جيفرسون لم يستخدم جهازه قط، فبقيت الفكرة منسية حتى اعتمد الجيش الأمريكي نظامًا شبه مطابق لها عام 1922 باسم M-94، وظل في الخدمة حتى الحرب العالمية الثانية.",
      what: [
        "قرص جيفرسون شفرة استبدال متعددة الأبجديات بلمسة مادية: بدل جدول واحد، فيه كومة أقراص، وكل قرص عليه الأبجدية بترتيب مخلوط مختلف.",
        "كل حرف في الرسالة بيستخدم القرص اللي بعده في الكومة: بتلف القرص لحد ما الحرف الأصلي يظهر، وبعدين بتاخد الحرف اللي بعده بـ 7 مواضع. وعشان كل حرف على قرص مختلف، تكرار الحروف بيتبعثر."
      ],
      how: [
        {
          "title": "حوّل كلمة المفتاح لترتيب أقراص",
          "body": "كل حرف في كلمة المفتاح (A = 0 … Z = 25) بيختار قرص برقمه mod 20. تسلسل الأقراص ده هو الكومة اللي هنشتغل بيها.",
          "math": "KEY: CIPHER → 2, 8, 15, 7, 4, 17 → الأقراص 3، 9، 16، 8، 5، 18"
        },
        {
          "title": "لاقي الحرف الأصلي على قرصه",
          "body": "خد حرف الرسالة اللي جاي وحدد مكانه (0 إلى 25) على القرص اللي جاي في الترتيب.",
          "math": "R على القرص 3 → الموضع 19"
        },
        {
          "title": "اقرا 7 مواضع لقدام",
          "body": "حرف الشفرة هو اللي بعده 7 أماكن على نفس القرص، ولو وصلت للآخر بتلف من الأول.",
          "math": "(19 + 7) mod 26 = 0 → حرف القرص 3 عند 0"
        },
        {
          "title": "فك التشفير بالقراءة لورا",
          "body": "لاقي حرف الشفرة على نفس القرص وارجع 7 مواضع عشان تجيب الحرف الأصلي.",
          "math": "(0 − 7 + 26) mod 26 = 19 → R"
        }
      ],
      formula: {
        display: "C = Dₖ[(pos(P, Dₖ) + 7) mod 26]\nP = Dₖ[(pos(C, Dₖ) − 7 + 26) mod 26]",
        caption: "كل قرص أبجدية مخلوطة مستقلة، وكلمة المفتاح تختار أي قرص يشفّر كل حرف",
        symbols: [
          { sym: "Dₖ", meaning: "القرص الذي اختارته كلمة المفتاح لهذا الحرف" },
          { sym: "pos(X, Dₖ)", meaning: "موضع الحرف X على القرص Dₖ (من 0 إلى 25)" },
          { sym: "7", meaning: "المسافة الثابتة بين النص الأصلي والشيفرة على القرص" },
          { sym: "k", meaning: "المؤشر الذي يدور عبر ترتيب الأقراص المستمد من المفتاح" },
        ],
      },
      example: {
        plaintext: "RETREAT",
        keyLabel: "كلمة المفتاح",
        keyValue: "CIPHER",
        steps: [
          {
            "title": "ابنِ ترتيب الأقراص",
            "body": "كلمة CIPHER بتتحول للأرقام 2 و8 و15 و7 و4 و17، فالأقراص 3 و9 و16 و8 و5 و18 بتتكدس بالترتيب ده.",
            "math": "C=2  I=8  P=15  H=7  E=4  R=17"
          },
          {
            "title": "شفّر R على القرص 3",
            "body": "الحرف R موجود عند الموضع 19 على القرص 3، وبنتقدم 7 مواضع فنوصل للموضع 0، والحرف اللي هناك هو حرف الشفرة.",
            "math": "R: (19 + 7) mod 26 = 0 → disk 3[0]"
          },
          {
            "title": "شفّر E على القرص 9",
            "body": "الحرف التاني بيستخدم القرص التاني، وده أبجدية مخلوطة مختلفة تمامًا، فمالهاش علاقة بأي E تانية.",
            "math": "E: القرص 9، (pos + 7) mod 26"
          },
          {
            "title": "لاحظ تبعثر التكرار",
            "body": "كلمة RETREAT فيها R و E و T كل واحد مرتين، لكن كل نسخة بتقابل قرص مختلف، فمفيش نمط متكرر في الشفرة.",
            "math": "R,E,T,R,E,T → six different letters"
          },
          {
            "title": "الدوران",
            "body": "الحرف السابع بيرجع لأول قرص في الكومة، فطول الدورة يساوي طول كلمة المفتاح.",
            "math": "الحرف 7 → القرص 3 مجددًا"
          }
        ],
        ciphertext: "(يعتمد على الأقراص العشرين الثابتة — جرّبه مباشرة بالأسفل)",
      },
      strengths: [
        "مع 36 قرصًا حقيقيًا توجد ‎36!‎ ترتيبًا ممكنًا للكومة — يستحيل كسرها يدويًا بالقوة الغاشمة.",
        "كل قرص أبجدية مخلوطة مستقلة، فتحليل تكرار الحروف المفردة يفشل تمامًا.",
        "المفتاح (ترتيب الأقراص) مضغوط: كلمة قصيرة أو قائمة مرقمة هي كل ما يتشاركه الطرفان.",
        "متقدمة على عصرها لدرجة أن الجيش الأمريكي أعاد اختراع الفكرة نفسها واستخدمها بعد 130 عامًا.",
      ],
      weaknesses: [
        "الكومة تتكرر بدورة طول كلمة المفتاح، فالرسائل الطويلة تكشف هذه الدورة للاختبارات الإحصائية.",
        "هجوم النص المعروف مدمر: زوج واحد متطابق من نص أصلي وشيفرة يكشف هوية الأقراص وترتيبها.",
        "مع 20 قرصًا فقط، تكرار استخدام نفس كلمة المفتاح يضيّق الاحتمالات بسرعة.",
        "الأمان المادي كان كل شيء — الاستيلاء على الأسطوانة يعني سقوط النظام كله.",
      ],
      attacks: [
        { name: "محاذاة النص المعروف", desc: "بوجود زوج واحد من نص أصلي وشيفرة، جرّب كل قرص معروف عند كل موضع؛ القرص المطابق يكشف نفسه وصف الإزاحة.", cost: "ثوانٍ على الكمبيوتر" },
        { name: "اكتشاف الدورة", desc: "معامل التطابق واختبارات المسافات بأسلوب كاسيسكي تكشف طول كلمة المفتاح؛ ثم تنقسم الرسالة إلى شرائح مستقلة لكل قرص.", cost: "دقائق، بشكل آلي" },
        { name: "تحليل التكرار لكل شريحة", desc: "كل شريحة ذات قرص ثابت هي استبدال أحادي الأبجدية على أبجدية ذلك القرص وتستسلم لتحليل التكرار المعتاد.", cost: "دقائق لكل شريحة" },
      ],
      verdict:
        "عجلة جيفرسون كانت عبقرية — قوية لدرجة أن الجيش الأمريكي أعاد اختراعها واستخدمها بعد 130 عامًا — لكن كومتها المتكررة وهشاشتها أمام النص المعروف يجعلانها اليوم قطعة متحفية. وتظل واحدة من أكثر آلات التشفير المادية أناقة على الإطلاق.",
      lab: {
        inputPlaceholder: "اكتب رسالة؛ كلمة المفتاح تختار أي قرص يشفّر كل حرف…",
        presets: [
          { label: "عسكرية", value: "RETREAT AT SUNSET" },
          { label: "تاريخية", value: "THE WHEEL CIPHER OF THOMAS JEFFERSON" },
          { label: "تكرارات", value: "MEET ME AT THE SECRET MEETING" },
        ],
      },
    },
  },
};

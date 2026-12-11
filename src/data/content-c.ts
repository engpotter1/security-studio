import type { AlgorithmId } from "../lib/ciphers";
import type { AlgoContent, Localized } from "./types";

export const contentC: Partial<Record<AlgorithmId, Localized<AlgoContent>>> = {
  /* ===================== 5 · ONE-TIME PAD ===================== */
  otp: {
    en: {
      name: "One-Time Pad (OTP)",
      tagline: "The only cipher that is mathematically unbreakable — if the key is truly random, as long as the message, and never reused.",
      history:
        "Gilbert Vernam patented the idea at AT&T in 1918, and Joseph Mauborgne added the rule that the key must be random and used only once. Claude Shannon proved in 1949 that this construction has perfect secrecy: the ciphertext gives an attacker literally zero information about the plaintext. The Washington–Moscow hotline used one-time tapes for decades, and real spies carried pads of single-use key sheets.",
      what: [
        "The one-time pad is a stream of truly random key material, exactly as long as the message. Every plaintext symbol is combined with its own key symbol — addition mod 26 for letters, XOR for bits — and the key is destroyed after a single use.",
        "Because the key is random and never reused, every possible plaintext of that length is equally likely for a given ciphertext. An attacker with unlimited computing power still cannot tell 'ATTACK' from 'RETREAT': both are consistent with the ciphertext under some key. That is perfect secrecy, and no other cipher has it.",
      ],
      how: [
        { title: "Make a real random key", body: "Generate key material from a physical source of randomness (hardware noise, radioactive decay, dice). A pseudo-random generator is not enough: predictability is what breaks real-world pads.", math: "K = k₁k₂…kₙ ,  kᵢ ∈ {0,…,25} uniform" },
        { title: "Match the key to the message", body: "The key must be at least as long as the message. Shorter keys mean reuse, and reuse is fatal.", math: "|K| ≥ |P|" },
        { title: "Add the key symbol by symbol", body: "For letters add the two indices mod 26; for bits use XOR, which is addition mod 2 with no carries.", math: "cᵢ = (pᵢ + kᵢ) mod 26\ncᵢ = pᵢ ⊕ kᵢ" },
        { title: "Subtract to decrypt", body: "The receiver with the same key walks backwards. XOR is its own inverse, so the same operation encrypts and decrypts.", math: "pᵢ = (cᵢ − kᵢ) mod 26" },
        { title: "Destroy the key", body: "Both copies are burned after one message. The pad is a one-shot resource: the security proof assumes the key is never used twice.", math: "use(K) → destroy(K)" },
      ],
      formula: {
        display: "cᵢ = (pᵢ + kᵢ) mod 26\npᵢ = (cᵢ − kᵢ) mod 26\n\nbits:  c = p ⊕ k ,  p = c ⊕ k\nH(P) = H(P | C)   ← perfect secrecy",
        caption: "Symbol-wise addition with a key as long as the message, used once",
        symbols: [
          { sym: "pᵢ", meaning: "the i-th plaintext symbol (0–25 or one bit)" },
          { sym: "kᵢ", meaning: "the i-th key symbol, uniform and independent" },
          { sym: "cᵢ", meaning: "the i-th ciphertext symbol" },
          { sym: "H(P | C)", meaning: "uncertainty about the plaintext given the ciphertext — equal to H(P) means zero leakage" },
        ],
      },
      example: {
        plaintext: "HELLO",
        keyLabel: "Key (random, used once)",
        keyValue: "XMCKL",
        steps: [
          { title: "Number both strings", body: "H=7, E=4, L=11, L=11, O=14 and X=23, M=12, C=2, K=10, L=11.", math: "P = 7 4 11 11 14\nK = 23 12 2 10 11" },
          { title: "Add each pair mod 26", body: "7+23=30 → 4, 4+12=16, 11+2=13, 11+10=21, 14+11=25.", math: "30, 16, 13, 21, 25 → 4, 16, 13, 21, 25" },
          { title: "Read the ciphertext", body: "Index 4 is E, 16 is Q, 13 is N, 21 is V, 25 is Z.", math: "C = EQNVZ" },
          { title: "Decrypt by subtracting", body: "4−23 = −19 → 7 (H), 16−12 = 4 (E), and so on: the message comes back exactly.", math: "7 4 11 11 14 → HELLO" },
          { title: "Why nobody can break it", body: "With a different key the same EQNVZ decrypts to any other five-letter word. Nothing in the ciphertext favours HELLO over WORLD.", math: "K′ = DQZGP → P′ = WORLD" },
        ],
        ciphertext: "EQNVZ",
      },
      strengths: [
        "The only cipher with a mathematical proof of perfect secrecy (Shannon, 1949).",
        "No structure survives: frequency analysis, known plaintext and unlimited computing power all fail.",
        "The arithmetic is trivial — addition or XOR — so it is fast and easy to verify by hand.",
        "Key length equals message length, so there is no keyspace to search.",
      ],
      weaknesses: [
        "The key must be as long as every message: distributing that much secret material is the real problem.",
        "Reusing a pad once breaks everything — two ciphertexts XORed cancel the key and leave the plaintexts.",
        "The randomness must be genuine; a predictable generator turns the pad into a breakable stream cipher.",
        "It offers confidentiality only: no integrity, no authentication, and the key must be destroyed safely.",
      ],
      attacks: [
        { name: "Two-time pad (key reuse)", desc: "Encrypt two messages with the same pad and XOR the ciphertexts: the key vanishes and only the two plaintexts remain, which crib-dragging then splits apart.", cost: "instant, if the pad is reused" },
        { name: "Weak randomness", desc: "If the key comes from a short seed or a PRNG, the attacker recovers the seed and regenerates the pad.", cost: "depends on the generator" },
        { name: "Traffic analysis", desc: "Even a perfect pad cannot hide that a message was sent, when, and how long it was.", cost: "free — metadata is not encrypted" },
      ],
      verdict:
        "Perfect in theory, brutal in practice. The one-time pad is the yardstick every other cipher is measured against; its weakness is never the mathematics, it is the key.",
      lab: {
        inputPlaceholder: "Type a message — a fresh random key of the same length is generated for it…",
        presets: [
          { label: "Classic", value: "HELLO" },
          { label: "Field order", value: "ATTACK AT DAWN" },
          { label: "Long line", value: "The one-time pad is unbreakable when the key is random and never reused." },
        ],
      },
    },
    ar: {
      name: "One-Time Pad (OTP)",
      tagline: "الشفرة الوحيدة اللي مستحيل تتكسر رياضيًا — بشرط مفتاح عشوائي بطول الرسالة وميتستخدمش مرتين.",
      history:
        "جلبيرت فيرنام سجّل الفكرة في شركة AT&T سنة 1918، وجوزيف موبورجن ضاف الشرط المهم: المفتاح لازم يكون عشوائي ويتستخدم مرة واحدة بس. وفي 1949 كلود شانون أثبت إن التركيبة دي عندها سرية تامة: النص المشفر مابيدي للمهاجم أي معلومة عن النص الأصلي. الخط الساخن بين واشنطن وموسكو استخدم أشرطة مفاتيح لمرة واحدة لعقود، والجواسيس الحقيقيين كانوا بيحملوا دفاتر مفاتيح ورقية.",
      what: [
        "الـ One-Time Pad عبارة عن مفتاح عشوائي حقيقي بطول الرسالة بالظبط. كل حرف في الرسالة بيتجمع مع حرف مفتاح خاص بيه — جمع بالباقي 26 للحروف، أو XOR للبتات — وبعدها المفتاح بيتحرق وميتستخدمش تاني.",
        "وعشان المفتاح عشوائي ومستعملش قبل كده، فكل نص أصلي محتمل بنفس الطول بيبقى متساوي الاحتمال بالنسبة للنص المشفر. يعني حتى لو المهاجم عنده قوة حوسبة لا نهائية مش هيعرف يفرق بين ATTACK و RETREAT، لأن الاتنين متسقين مع نفس النص المشفر بمفتاح مختلف. دي السرية التامة، ومفيش شفرة تانية عندها الخاصية دي.",
      ],
      how: [
        { title: "ولّد مفتاح عشوائي حقيقي", body: "المفتاح لازم ييجي من مصدر عشوائية فيزيائي (ضوضاء عتاد، نشاط إشعاعي، زهر طاولة). مولد شبه عشوائي مش كفاية، لأن إمكانية التوقع هي اللي بتكسر الدفاتر الحقيقية.", math: "K = k₁k₂…kₙ ,  kᵢ ∈ {0,…,25} uniform" },
        { title: "طابق طول المفتاح مع الرسالة", body: "المفتاح لازم يكون بطول الرسالة على الأقل. لو أقصر يبقى هيتكرر، والتكرار قاتل.", math: "|K| ≥ |P|" },
        { title: "اجمع المفتاح رمز رمز", body: "للحروف: اجمع الرقمين بالباقي 26. للبتات: XOR، وهي جمع بالباقي 2 من غير ترحيل.", math: "cᵢ = (pᵢ + kᵢ) mod 26\ncᵢ = pᵢ ⊕ kᵢ" },
        { title: "اطرح عشان تفك", body: "المستقبِل اللي معاه نفس المفتاح بيرجع بالعكس. والـ XOR عكس نفسه، فنفس العملية بتشفر وبتفك.", math: "pᵢ = (cᵢ − kᵢ) mod 26" },
        { title: "اتلف المفتاح", body: "النسختين بيتحرقوا بعد رسالة واحدة. الدفتر مورد بيخلص: إثبات الأمان كله مبني على إن المفتاح ميتستخدمش مرتين.", math: "use(K) → destroy(K)" },
      ],
      formula: {
        display: "cᵢ = (pᵢ + kᵢ) mod 26\npᵢ = (cᵢ − kᵢ) mod 26\n\nbits:  c = p ⊕ k ,  p = c ⊕ k\nH(P) = H(P | C)   ← perfect secrecy",
        caption: "جمع رمز برمز بمفتاح بطول الرسالة، يُستخدم مرة واحدة",
        symbols: [
          { sym: "pᵢ", meaning: "الرمز رقم i في النص الأصلي (0–25 أو بت واحد)" },
          { sym: "kᵢ", meaning: "الرمز رقم i في المفتاح، عشوائي ومستقل" },
          { sym: "cᵢ", meaning: "الرمز رقم i في النص المشفر" },
          { sym: "H(P | C)", meaning: "عدم اليقين في النص الأصلي بعد معرفة المشفر — لو ساوي H(P) يبقى مفيش أي تسريب" },
        ],
      },
      example: {
        plaintext: "HELLO",
        keyLabel: "المفتاح (عشوائي، يُستخدم مرة واحدة)",
        keyValue: "XMCKL",
        steps: [
          { title: "رقّم النصين", body: "H=7، E=4، L=11، L=11، O=14 والمفتاح X=23، M=12، C=2، K=10، L=11.", math: "P = 7 4 11 11 14\nK = 23 12 2 10 11" },
          { title: "اجمع كل زوج بالباقي 26", body: "7+23=30 → 4، و4+12=16، و11+2=13، و11+10=21، و14+11=25.", math: "30, 16, 13, 21, 25 → 4, 16, 13, 21, 25" },
          { title: "اقرا النص المشفر", body: "الرقم 4 هو E، و16 هو Q، و13 هو N، و21 هو V، و25 هو Z.", math: "C = EQNVZ" },
          { title: "فك بالطرح", body: "4−23 = −19 → 7 (H)، و16−12 = 4 (E)، وهكذا: الرسالة بترجع زي ما هي بالظبط.", math: "7 4 11 11 14 → HELLO" },
          { title: "ليه مستحيل يتكسر", body: "بمفتاح تاني نفس EQNVZ بتفك لأي كلمة خماسية تانية. مفيش حاجة في النص المشفر ترجّح HELLO على WORLD.", math: "K′ = DQZGP → P′ = WORLD" },
        ],
        ciphertext: "EQNVZ",
      },
      strengths: [
        "الشفرة الوحيدة اللي عندها إثبات رياضي للسرية التامة (شانون، 1949).",
        "مفيش أي نمط بيفضل: تحليل التكرار والنص الأصلي المعروف وقوة الحوسبة اللا نهائية كلهم بيفشلوا.",
        "الحساب بسيط جدًا — جمع أو XOR — سريع وسهل تتحقق منه بالورقة.",
        "طول المفتاح = طول الرسالة، فمفيش فضاء مفاتيح تتجرب أصلًا.",
      ],
      weaknesses: [
        "المفتاح لازم يكون بطول كل رسالة: توزيع القدر الكبير ده من السر هو المشكلة الحقيقية.",
        "لو الدفتر اتستخدم مرتين كل حاجة بتقع — النصين المشفرين لما تعملهم XOR المفتاح بيروح ويتبقى النصين الأصليين.",
        "العشوائية لازم تكون حقيقية؛ مولد متوقع بيحوّل الدفتر لشفرة تيار قابلة للكسر.",
        "بيوفر السرية بس: مفيش سلامة، مفيش توثيق، ولازم المفتاح يتتلف بأمان.",
      ],
      attacks: [
        { name: "دفتر مستخدم مرتين", desc: "لو رسالتين اتشفرتوا بنفس الدفتر، XOR للنصين المشفرين بيشيل المفتاح ويتبقى النصين الأصليين، وبعدها التخمين بيفصل بينهم.", cost: "فوري لو الدفتر اتكرر" },
        { name: "عشوائية ضعيفة", desc: "لو المفتاح طالع من بذرة قصيرة أو مولد شبه عشوائي، المهاجم بيلاقي البذرة ويعيد توليد الدفتر.", cost: "على حسب المولد" },
        { name: "تحليل حركة الاتصالات", desc: "حتى الدفتر المثالي مش بيخبي إن رسالة اتبعتت، ولا وقتها ولا طولها.", cost: "مجاني — الميتاداتا مش مشفرة" },
      ],
      verdict:
        "مثالي في النظرية، قاسي في التطبيق. الـ One-Time Pad هو المسطرة اللي كل الشفرات التانية بتتقاس بيها، وضعفه مش في الرياضيات، ضعفه في المفتاح.",
      lab: {
        inputPlaceholder: "اكتب رسالة — هيتولّد لها مفتاح عشوائي جديد بنفس الطول…",
        presets: [
          { label: "الكلاسيكي", value: "HELLO" },
          { label: "أمر ميداني", value: "ATTACK AT DAWN" },
          { label: "جملة طويلة", value: "The one-time pad is unbreakable when the key is random and never reused." },
        ],
      },
    },
  },

  /* ===================== 8 · AES ===================== */
  aes: {
    en: {
      name: "AES (Advanced Encryption Standard)",
      tagline: "The world's working block cipher: 128-bit blocks, 128 / 192 / 256-bit keys, and ten to fourteen rounds of substitution and diffusion.",
      history:
        "AES grew out of the Rijndael design by two Belgian cryptographers, Joan Daemen and Vincent Rijmen. NIST ran an open worldwide competition from 1997 to 2000 and published the winner as FIPS-197 in 2001, replacing the aging DES. It is now approved even for top-secret US government traffic, it is built into every modern CPU (AES-NI), and it protects TLS, Wi-Fi (WPA2/3), disk encryption and VPNs.",
      what: [
        "AES is a symmetric block cipher: it takes a 128-bit block of data and a key of 128, 192 or 256 bits, and produces a 128-bit block of ciphertext. The same key decrypts. The number of rounds follows the key: 10, 12 or 14.",
        "Each round mixes the block in four moves — SubBytes (a non-linear byte substitution), ShiftRows (rotate the rows of the state), MixColumns (mix each column with a matrix over GF(2⁸)) and AddRoundKey (XOR a round key). Substitution creates confusion, the other two create diffusion, so a single changed input bit spreads across the whole block within two rounds.",
        "The cipher is only half the story: how you use it is the mode. This lab uses ECB, the simplest mode, where each 16-byte block is encrypted independently — which is exactly why real systems use CBC, CTR or GCM instead.",
      ],
      how: [
        { title: "Build the state", body: "The 16 input bytes are written into a 4×4 matrix column by column. Everything AES does happens on this state.", math: "state[r][c] = in[r + 4c]" },
        { title: "Expand the key", body: "The key is stretched into Nr+1 round keys of 16 bytes, each derived from the previous one by RotWord, SubWord and an XOR with a round constant.", math: "w[i] = w[i−Nk] ⊕ f(w[i−1])" },
        { title: "Add the first round key", body: "XOR the state with round key 0. This is the only step that brings the secret into the block.", math: "state ⊕= K₀" },
        { title: "Run the rounds", body: "SubBytes → ShiftRows → MixColumns → AddRoundKey, repeated Nr−1 times, then a final round without MixColumns.", math: "Nr = 10 / 12 / 14" },
        { title: "Choose a mode for real data", body: "A single block is not a message. ECB repeats patterns; CBC chains blocks with an IV; CTR turns AES into a stream; GCM also authenticates.", math: "Cᵢ = E(Pᵢ ⊕ Cᵢ₋₁)  (CBC)" },
      ],
      formula: {
        display: "C = AddRoundKey ∘ MixColumns ∘ ShiftRows ∘ SubBytes (…)\nSubBytes: b → S[b]  (GF(2⁸) inverse + affine)\nMixColumns: s′ = M · s ,  M = [[2,3,1,1],[1,2,3,1],[1,1,2,3],[3,1,1,2]]\nSᵣₒᵤₙd = (SubBytes, ShiftRows, MixColumns, AddRoundKey)",
        caption: "A substitution-permutation network over 4×4 byte states",
        symbols: [
          { sym: "state", meaning: "the 4×4 byte matrix holding the current block" },
          { sym: "S[b]", meaning: "the S-box: the multiplicative inverse in GF(2⁸) followed by a fixed affine map" },
          { sym: "M", meaning: "the MixColumns matrix, multiplication in GF(2⁸)" },
          { sym: "Kᵣ", meaning: "the 16-byte round key for round r" },
          { sym: "Nr", meaning: "round count: 10, 12 or 14 for 128, 192 or 256-bit keys" },
        ],
      },
      example: {
        plaintext: "00112233445566778899aabbccddeeff",
        keyLabel: "Key (128-bit, FIPS-197 vector)",
        keyValue: "000102030405060708090a0b0c0d0e0f",
        steps: [
          { title: "Load the block", body: "The 16 bytes fill the state column by column: column 0 is 00 11 22 33, column 1 is 44 55 66 77.", math: "state = [[00,44,88,cc],[11,55,99,dd],[22,66,aa,ee],[33,77,bb,ff]]" },
          { title: "Expand the key", body: "A 128-bit key gives Nk = 4 words and Nr = 10 rounds, so eleven 16-byte round keys.", math: "K₀ … K₁₀" },
          { title: "Initial AddRoundKey", body: "The state is XORed with K₀ before any substitution happens.", math: "state ⊕= K₀" },
          { title: "Nine full rounds", body: "Each round substitutes every byte, rotates rows, mixes columns and adds the next round key. After two rounds every output byte depends on every input byte.", math: "9 × (SB, SR, MC, ARK)" },
          { title: "Final round", body: "The tenth round drops MixColumns and only substitutes, shifts and adds the last key.", math: "SB, SR, ARK(K₁₀)" },
          { title: "Read the ciphertext", body: "This is the official FIPS-197 test vector — the same bytes every AES implementation must produce.", math: "69c4e0d8 6a7b0430 d8cdb780 70b4c55a" },
        ],
        ciphertext: "69c4e0d86a7b0430d8cdb78070b4c55a",
      },
      strengths: [
        "Extremely fast and hardware-accelerated everywhere (AES-NI gives gigabytes per second).",
        "128-bit blocks and 128/192/256-bit keys: 2¹²⁸ operations is far beyond any brute force.",
        "Analyzed for 25 years by the whole world's cryptographers with no practical break of the full cipher.",
        "Flexible modes turn it into encryption, authentication (GCM), disk encryption (XTS) or a stream.",
      ],
      weaknesses: [
        "Symmetric: both sides need the same secret key, so you still need a key-exchange step (RSA, ECDH).",
        "ECB mode leaks structure — identical plaintext blocks produce identical ciphertext blocks.",
        "A reused IV or nonce in CBC/CTR/GCM destroys security just as badly as a reused one-time pad.",
        "Implementations leak through side channels (cache timing, power) if the S-box lookups are not constant-time.",
      ],
      attacks: [
        { name: "Brute force on the key", desc: "Search all 2¹²⁸, 2¹⁹² or 2²⁵⁶ keys. No shortcut exists for the full cipher.", cost: "2¹²⁸ — infeasible" },
        { name: "ECB pattern analysis", desc: "Encrypt structured data in ECB and identical blocks show up as identical ciphertext blocks — the famous ECB penguin.", cost: "trivial with the ciphertext alone" },
        { name: "Padding oracle / side channels", desc: "Attack the protocol around AES, not AES itself: CBC padding errors and cache timing leak plaintext byte by byte.", cost: "thousands of queries" },
      ],
      verdict:
        "AES is the workhorse of modern confidentiality: fast, standardised, and unbroken when it is used with a sane mode and fresh nonces. Nearly every real-world AES failure is a mode or key-management mistake, not a weakness in the cipher.",
      lab: {
        inputPlaceholder: "Type a message — it is UTF-8 encoded, padded with PKCS#7 and encrypted in 16-byte blocks…",
        presets: [
          { label: "Short order", value: "MEET ME AT DAWN" },
          { label: "One block", value: "ATTACK AT DAWN!" },
          { label: "Longer text", value: "AES encrypts 16 bytes at a time, and ECB shows repeated blocks." },
        ],
      },
    },
    ar: {
      name: "AES (Advanced Encryption Standard)",
      tagline: "شفرة الكتل اللي الدنيا كلها شغالة بيها: بلوك 128 بت، ومفاتيح 128 / 192 / 256 بت، ومن 10 لـ 14 جولة خلط.",
      history:
        "AES طلعت من تصميم Rijndael بتاع عالمي التشفير البلجيكيين جوان ديمن وفينسنت رايمن. معهد NIST عمل مسابقة عالمية مفتوحة من 1997 لـ 2000 ونشر الفايز كمعيار FIPS-197 سنة 2001 بدل DES اللي بقى ضعيف. دلوقتي معتمدة حتى لأسرار الحكومة الأمريكية العليا، ومدمجة في كل معالج حديث (AES-NI)، وبتحمي TLS والواي فاي (WPA2/3) وتشفير الأقراص والـ VPN.",
      what: [
        "AES شفرة كتل متناظرة: بتاخد بلوك 128 بت ومفتاح 128 أو 192 أو 256 بت، وتطلّع بلوك مشفر 128 بت. نفس المفتاح بيفك. عدد الجولات بيتبع طول المفتاح: 10 أو 12 أو 14.",
        "كل جولة بتخلط البلوك بأربع حركات — SubBytes (تبديل بايت غير خطي)، ShiftRows (لف صفوف الحالة)، MixColumns (خلط كل عمود بمصفوفة في GF(2⁸)) و AddRoundKey (XOR بمفتاح الجولة). التبديل بيعمل الإرباك، والاتنين التانيين بيعملوا الانتشار، فأي بت واحد يتغير في المدخل بينتشر في البلوك كله خلال جولتين.",
        "الشفرة نص الحكاية بس: طريقة استخدامها هي الـ mode. المعمل هنا بيستخدم ECB، أبسط وضع، كل بلوك 16 بايت بيتشفر لوحده — وده بالظبط سبب إن الأنظمة الحقيقية بتستخدم CBC أو CTR أو GCM.",
      ],
      how: [
        { title: "ابنِ الحالة", body: "الـ16 بايت بتتكتب في مصفوفة 4×4 عمود عمود. كل عمليات AES بتحصل على الحالة دي.", math: "state[r][c] = in[r + 4c]" },
        { title: "وسّع المفتاح", body: "المفتاح بيتمدّد لـ Nr+1 مفاتيح جولة كل واحد 16 بايت، وكل واحد مشتق من اللي قبله بـ RotWord و SubWord و XOR بثابت جولة.", math: "w[i] = w[i−Nk] ⊕ f(w[i−1])" },
        { title: "ضيف أول مفتاح جولة", body: "اعمل XOR للحالة مع مفتاح الجولة صفر. دي الخطوة الوحيدة اللي بتدخّل السر في البلوك.", math: "state ⊕= K₀" },
        { title: "نفّذ الجولات", body: "SubBytes ← ShiftRows ← MixColumns ← AddRoundKey، متكررة Nr−1 مرة، وبعدها جولة أخيرة بدون MixColumns.", math: "Nr = 10 / 12 / 14" },
        { title: "اختار وضع للبيانات الحقيقية", body: "بلوك واحد مش رسالة. ECB بيكرر الأنماط، وCBC بيربط البلوكات بـ IV، وCTR بيحوّل AES لشفرة تيار، وGCM بيوثّق كمان.", math: "Cᵢ = E(Pᵢ ⊕ Cᵢ₋₁)  (CBC)" },
      ],
      formula: {
        display: "C = AddRoundKey ∘ MixColumns ∘ ShiftRows ∘ SubBytes (…)\nSubBytes: b → S[b]  (GF(2⁸) inverse + affine)\nMixColumns: s′ = M · s ,  M = [[2,3,1,1],[1,2,3,1],[1,1,2,3],[3,1,1,2]]\nSᵣₒᵤₙd = (SubBytes, ShiftRows, MixColumns, AddRoundKey)",
        caption: "شبكة تبديل وانتشار على حالة 4×4 بايت",
        symbols: [
          { sym: "state", meaning: "مصفوفة 4×4 بايت اللي شايلة البلوك الحالي" },
          { sym: "S[b]", meaning: "صندوق S: مقلوب العنصر في GF(2⁸) وبعده تحويل تآلفي ثابت" },
          { sym: "M", meaning: "مصفوفة MixColumns، والضرب في GF(2⁸)" },
          { sym: "Kᵣ", meaning: "مفتاح الجولة r وطوله 16 بايت" },
          { sym: "Nr", meaning: "عدد الجولات: 10 أو 12 أو 14 للمفاتيح 128 أو 192 أو 256" },
        ],
      },
      example: {
        plaintext: "00112233445566778899aabbccddeeff",
        keyLabel: "المفتاح (128 بت، متجه FIPS-197)",
        keyValue: "000102030405060708090a0b0c0d0e0f",
        steps: [
          { title: "حمّل البلوك", body: "الـ16 بايت بتملا الحالة عمود عمود: العمود الأول 00 11 22 33 والتاني 44 55 66 77.", math: "state = [[00,44,88,cc],[11,55,99,dd],[22,66,aa,ee],[33,77,bb,ff]]" },
          { title: "وسّع المفتاح", body: "مفتاح 128 بت بيطلع Nk = 4 كلمات و Nr = 10 جولات، يعني حداشر مفتاح جولة كل واحد 16 بايت.", math: "K₀ … K₁₀" },
          { title: "AddRoundKey الأولي", body: "الحالة بتتعملها XOR مع K₀ قبل أي تبديل.", math: "state ⊕= K₀" },
          { title: "تسع جولات كاملة", body: "كل جولة بتستبدل كل بايت، بتلف الصفوف، بتخلط الأعمدة وبتضيف مفتاح الجولة اللي بعدها. بعد جولتين كل بايت ناتج بيعتمد على كل بايت مدخل.", math: "9 × (SB, SR, MC, ARK)" },
          { title: "الجولة الأخيرة", body: "الجولة العاشرة بتشيل MixColumns وبتعمل تبديل ولف وXOR بآخر مفتاح بس.", math: "SB, SR, ARK(K₁₀)" },
          { title: "اقرا النص المشفر", body: "ده متجه الاختبار الرسمي في FIPS-197 — نفس البايتات اللي أي تطبيق AES لازم يطلعها.", math: "69c4e0d8 6a7b0430 d8cdb780 70b4c55a" },
        ],
        ciphertext: "69c4e0d86a7b0430d8cdb78070b4c55a",
      },
      strengths: [
        "سريعة جدًا ومسرّعة عتاديًا في كل حتة (AES-NI بتدي جيجابايت في الثانية).",
        "بلوك 128 بت ومفاتيح 128/192/256: 2¹²⁸ عملية أبعد بكتير من أي بحث شامل.",
        "متدرّسة 25 سنة بواسطة كل مشفّري العالم من غير أي كسر عملي للشفرة الكاملة.",
        "أوضاع مرنة بتحولها لتشفير، وتوثيق (GCM)، وتشفير أقراص (XTS)، أو شفرة تيار.",
      ],
      weaknesses: [
        "متناظرة: الطرفين محتاجين نفس المفتاح السري، فمحتاج خطوة تبادل مفاتيح (RSA أو ECDH).",
        "وضع ECB بيسرب التركيب — البلوكات المتطابقة بتطلع بلوكات مشفرة متطابقة.",
        "إعادة استخدام IV أو nonce في CBC/CTR/GCM بتكسر الأمان بنفس بشاعة تكرار دفتر الـ OTP.",
        "التطبيقات بتسرب من خلال القنوات الجانبية (توقيت الكاش، الطاقة) لو البحث في صندوق S مش ثابت الزمن.",
      ],
      attacks: [
        { name: "بحث شامل على المفتاح", desc: "جرّب كل 2¹²⁸ أو 2¹⁹² أو 2²⁵⁶ مفتاح. مفيش اختصار معروف للشفرة الكاملة.", cost: "2¹²⁸ — مستحيل" },
        { name: "تحليل أنماط ECB", desc: "لو شفرت بيانات منظمة بـ ECB البلوكات المتطابقة بتظهر متطابقة — بطريق ECB الشهير.", cost: "بسيط بالنص المشفر لوحده" },
        { name: "Oracle للحشو والقنوات الجانبية", desc: "الهجوم على البروتوكول حوالين AES مش على AES نفسه: أخطاء حشو CBC وتوقيت الكاش بيسربوا النص بايت بايت.", cost: "آلاف الاستعلامات" },
      ],
      verdict:
        "AES هو حصان السرية الحديث: سريع ومعياري وغير مكسور لما يتستخدم بوضع سليم و nonce جديد. تقريبًا كل فشل حقيقي في AES سببه خطأ في الوضع أو إدارة المفاتيح، مش ضعف في الشفرة نفسها.",
      lab: {
        inputPlaceholder: "اكتب رسالة — بتتحول لـ UTF-8 وتتحشى بـ PKCS#7 وتتشفر في بلوكات 16 بايت…",
        presets: [
          { label: "أمر قصير", value: "MEET ME AT DAWN" },
          { label: "بلوك واحد", value: "ATTACK AT DAWN!" },
          { label: "نص أطول", value: "AES encrypts 16 bytes at a time, and ECB shows repeated blocks." },
        ],
      },
    },
  },

  /* ===================== 9 · RSA ===================== */
  rsa: {
    en: {
      name: "RSA (Rivest–Shamir–Adleman)",
      tagline: "Two keys instead of one: a public key anyone can use, and a private key only you can hold.",
      history:
        "Ron Rivest, Adi Shamir and Leonard Adleman published RSA at MIT in 1977, building on Diffie and Hellman's 1976 idea of public-key cryptography. (Clifford Cocks had found the same construction at GCHQ in 1973, but it stayed classified until 1997.) RSA-129, a 129-digit challenge, was factored in 1994; today's keys are 2048 to 4096 bits. It signs certificates, secures TLS and SSH, signs software and drives most of the trust on the internet.",
      what: [
        "RSA is asymmetric: it uses a pair of keys that are mathematical inverses. The public key (n, e) encrypts and anybody may have it; the private key (n, d) decrypts and only the owner holds it. Encrypting with one and decrypting with the other works in either order, which is what makes digital signatures possible.",
        "Its security rests on a hard problem: multiplying two large primes is easy, factoring the product back is not. If an attacker factors n into p·q, they recompute d and the whole scheme collapses — which is why key size keeps growing.",
      ],
      how: [
        { title: "Pick two large primes", body: "Choose random primes p and q of the same size, typically 1024 bits each for a 2048-bit key.", math: "p, q prime" },
        { title: "Build the modulus", body: "Multiply them to get n, the modulus that is published, and compute Euler's totient φ(n) = (p−1)(q−1).", math: "n = p·q ,  φ(n) = (p−1)(q−1)" },
        { title: "Choose the public exponent", body: "Pick e coprime with φ(n). Almost everyone uses 65537, because it is prime and cheap for the square-and-multiply loop.", math: "gcd(e, φ(n)) = 1" },
        { title: "Compute the private exponent", body: "d is the modular inverse of e mod φ(n): the only number that undoes the public exponent.", math: "d = e⁻¹ mod φ(n)" },
        { title: "Encrypt and decrypt", body: "Split the message into numbers smaller than n. Encrypt with the public key, decrypt with the private one.", math: "c = m^e mod n ,  m = c^d mod n" },
        { title: "Pad before you encrypt", body: "Textbook RSA is deterministic and malleable. Real systems use OAEP padding so the same message never encrypts twice the same way.", math: "c = OAEP(m)^e mod n" },
      ],
      formula: {
        display: "n = p · q\nφ(n) = (p − 1)(q − 1)\ne · d ≡ 1 (mod φ(n))\n\nc = m^e mod n\nm = c^d mod n\n\nsignature: s = h(m)^d mod n",
        caption: "Trapdoor one-way function built on integer factorisation",
        symbols: [
          { sym: "p, q", meaning: "two large secret primes" },
          { sym: "n", meaning: "the public modulus, n = p·q" },
          { sym: "e", meaning: "public exponent, usually 65537" },
          { sym: "d", meaning: "private exponent, the modular inverse of e" },
          { sym: "φ(n)", meaning: "Euler's totient: how many numbers below n are coprime with n" },
        ],
      },
      example: {
        plaintext: "m = 65",
        keyLabel: "Small textbook key",
        keyValue: "p = 61, q = 53, e = 17",
        steps: [
          { title: "Multiply the primes", body: "61 × 53 = 3233, so the public modulus is 3233.", math: "n = 3233" },
          { title: "Compute the totient", body: "(61−1)(53−1) = 60 × 52 = 3120.", math: "φ(n) = 3120" },
          { title: "Find the private exponent", body: "17 · 2753 = 46801 = 15 × 3120 + 1, so 2753 is the inverse of 17 mod 3120.", math: "d = 2753" },
          { title: "Encrypt the message", body: "65¹⁷ mod 3233 = 2790. That is the ciphertext.", math: "c = 65^17 mod 3233 = 2790" },
          { title: "Decrypt it back", body: "2790²⁷⁵³ mod 3233 = 65 — the original number, recovered with the private key only.", math: "m = 2790^2753 mod 3233 = 65" },
        ],
        ciphertext: "2790",
      },
      strengths: [
        "Solves key distribution: the public key can be published, so no shared secret has to travel.",
        "Gives signatures as well as encryption — one primitive for confidentiality and authenticity.",
        "Well understood and universally supported in TLS, SSH, S/MIME, code signing and smart cards.",
        "Security reduces to one clean assumption: factoring large integers is hard.",
      ],
      weaknesses: [
        "Slow: thousands of times heavier than AES, so RSA encrypts a key, not the data.",
        "Textbook RSA is deterministic and malleable — without OAEP padding it is broken by chosen-ciphertext attacks.",
        "Small keys are factorable: 512-bit RSA fell in 1999, so 2048 bits is the modern minimum.",
        "A future quantum computer running Shor's algorithm would break it outright.",
      ],
      attacks: [
        { name: "Factoring n", desc: "The general number field sieve factors 2048-bit RSA in a time nobody can afford. The whole security claim rests here.", cost: "sub-exponential, ≈2¹¹⁰ for 2048-bit" },
        { name: "Small exponent / no padding", desc: "With tiny e and no padding, m^e may not wrap past n at all, so a plain integer root recovers m.", cost: "instant when unpadded" },
        { name: "Padding oracle (Bleichenbacher)", desc: "Feed crafted ciphertexts and watch the padding errors: the plaintext leaks without factoring anything.", cost: "millions of queries" },
      ],
      verdict:
        "RSA is the classic public-key system: elegant, provable in the right padding, and still everywhere. Its practical rules are simple — always pad, always use 2048 bits or more, and never invent your own scheme.",
      lab: {
        inputPlaceholder: "Type a message — it is split into chunks smaller than n and each chunk is raised to e mod n…",
        presets: [
          { label: "Short", value: "HELLO" },
          { label: "Order", value: "ATTACK AT DAWN" },
          { label: "Sentence", value: "RSA encrypts numbers, not letters." },
        ],
      },
    },
    ar: {
      name: "RSA (Rivest–Shamir–Adleman)",
      tagline: "مفتاحين مش واحد: مفتاح عام أي حد يستخدمه، ومفتاح خاص في إيدك لوحدك.",
      history:
        "رون ريفست وعادي شامير وليونارد أدلمان نشروا RSA في MIT سنة 1977، بناءً على فكرة ديفي وهلمان سنة 1976 عن التشفير بالمفتاح العام. (كليفورد كوكس كان وصل لنفس التركيبة في GCHQ سنة 1973 بس فضلت سرية لحد 1997.) وتحدي RSA-129 بـ129 رقم اتكسر سنة 1994، ومفاتيح النهاردة من 2048 لـ4096 بت. وهي اللي بتوقّع الشهادات وتأمّن TLS و SSH وتوقّع البرامج ومعظم الثقة على الإنترنت.",
      what: [
        "RSA غير متناظرة: بتستخدم زوج مفاتيح كل واحد عكس التاني رياضيًا. المفتاح العام (n, e) بيشفر وأي حد ممكن ياخده، والمفتاح الخاص (n, d) بيفك وهو مع صاحبه بس. التشفير بواحد والفك بالتاني بيشتغل في الاتجاهين، وده اللي بيخلي التوقيع الرقمي ممكن.",
        "أمانها مبني على مسألة صعبة: ضرب عددين أوليين كبيرين سهل، لكن تحليل الناتج لعوامله مش سهل. لو المهاجم حلّل n لـ p·q، بيحسب d من جديد والنظام كله بيقع — وعشان كده طول المفتاح بيكبر مع الوقت.",
      ],
      how: [
        { title: "اختار عددين أوليين كبيرين", body: "اختار p و q عشوائيين بنفس الحجم، غالبًا 1024 بت لكل واحد لمفتاح 2048 بت.", math: "p, q prime" },
        { title: "ابنِ المعامل", body: "اضربهم تحصل على n، وهو المعامل اللي بينشر، واحسب دالة أويلر φ(n) = (p−1)(q−1).", math: "n = p·q ,  φ(n) = (p−1)(q−1)" },
        { title: "اختار الأس العام", body: "اختار e أولي مع φ(n). الكل تقريبًا بيستخدم 65537 لأنه أولي ورخيص في حساب القوة بالتربيع والضرب.", math: "gcd(e, φ(n)) = 1" },
        { title: "احسب الأس الخاص", body: "d هو مقلوب e بالباقي φ(n): الرقم الوحيد اللي بيعكس الأس العام.", math: "d = e⁻¹ mod φ(n)" },
        { title: "اشفر وافك", body: "قسّم الرسالة لأرقام أصغر من n. اشفر بالمفتاح العام وافك بالخاص.", math: "c = m^e mod n ,  m = c^d mod n" },
        { title: "احشي قبل التشفير", body: "RSA الكتابية حتمية وقابلة للتلاعب. الأنظمة الحقيقية بتستخدم حشو OAEP فمفيش رسالة بتتشفر بنفس الشكل مرتين.", math: "c = OAEP(m)^e mod n" },
      ],
      formula: {
        display: "n = p · q\nφ(n) = (p − 1)(q − 1)\ne · d ≡ 1 (mod φ(n))\n\nc = m^e mod n\nm = c^d mod n\n\nsignature: s = h(m)^d mod n",
        caption: "دالة أحادية الاتجاه بباب خلفي مبني على تحليل الأعداد",
        symbols: [
          { sym: "p, q", meaning: "عددان أوليان كبيران وسريان" },
          { sym: "n", meaning: "المعامل العام، n = p·q" },
          { sym: "e", meaning: "الأس العام، غالبًا 65537" },
          { sym: "d", meaning: "الأس الخاص، مقلوب e بالباقي" },
          { sym: "φ(n)", meaning: "دالة أويلر: عدد الأرقام الأصغر من n والأولية معاها" },
        ],
      },
      example: {
        plaintext: "m = 65",
        keyLabel: "مفتاح كتابي صغير",
        keyValue: "p = 61, q = 53, e = 17",
        steps: [
          { title: "اضرب العددين الأوليين", body: "61 × 53 = 3233، يبقى المعامل العام 3233.", math: "n = 3233" },
          { title: "احسب دالة أويلر", body: "(61−1)(53−1) = 60 × 52 = 3120.", math: "φ(n) = 3120" },
          { title: "لاقي الأس الخاص", body: "17 × 2753 = 46801 = 15 × 3120 + 1، يبقى 2753 هو مقلوب 17 بالباقي 3120.", math: "d = 2753" },
          { title: "اشفر الرسالة", body: "65¹⁷ mod 3233 = 2790. ده النص المشفر.", math: "c = 65^17 mod 3233 = 2790" },
          { title: "فكها رجوع", body: "2790²⁷⁵³ mod 3233 = 65 — الرقم الأصلي، رجع بالمفتاح الخاص بس.", math: "m = 2790^2753 mod 3233 = 65" },
        ],
        ciphertext: "2790",
      },
      strengths: [
        "بتحل مشكلة توزيع المفاتيح: المفتاح العام بينشر، فمفيش سر مشترك لازم يسافر.",
        "بتدي توقيع رقمي بالإضافة للتشفير — أداة واحدة للسرية والتوثيق.",
        "مفهومة ومعتمدة عالميًا في TLS و SSH و S/MIME وتوقيع الكود والبطاقات الذكية.",
        "أمانها بيرجع لافتراض واحد نظيف: تحليل الأعداد الكبيرة صعب.",
      ],
      weaknesses: [
        "بطيئة: أثقل من AES بآلاف المرات، فبتشفر مفتاح مش البيانات.",
        "RSA الكتابية حتمية وقابلة للتلاعب — من غير حشو OAEP بتتكسر بهجمات النص المشفر المختار.",
        "المفاتيح الصغيرة بتتحلل: RSA-512 اتكسر سنة 1999، فالحد الأدنى الحديث 2048 بت.",
        "كمبيوتر كمي مستقبلي بيشغّل خوارزمية شور هيكسرها نهائيًا.",
      ],
      attacks: [
        { name: "تحليل n", desc: "غربال حقل الأعداد العام بيحلل RSA-2048 في زمن مفيش حد يقدر عليه. كل ادعاء الأمان واقف هنا.", cost: "تحت أسي، ≈2¹¹⁰ لـ2048 بت" },
        { name: "أس صغير بدون حشو", desc: "لو e صغير ومفيش حشو، m^e ممكن ميتعديش n أصلًا، فجذر صحيح عادي بيرجّع m.", cost: "فوري بدون حشو" },
        { name: "Oracle الحشو (بليشنباخر)", desc: "ابعت نصوص مشفرة مصنوعة وراقب أخطاء الحشو: النص بيتسرب من غير تحليل أي عدد.", cost: "ملايين الاستعلامات" },
      ],
      verdict:
        "RSA هو نظام المفتاح العام الكلاسيكي: أنيق، وصحيح مع الحشو المناسب، ولسه في كل حتة. قواعده العملية بسيطة — احشي دايماً، استخدم 2048 بت أو أكتر، ومتخترعش نظام من عندك.",
      lab: {
        inputPlaceholder: "اكتب رسالة — بتتقسم لقطع أصغر من n وكل قطعة بتترفع لـ e بالباقي n…",
        presets: [
          { label: "قصير", value: "HELLO" },
          { label: "أمر", value: "ATTACK AT DAWN" },
          { label: "جملة", value: "RSA encrypts numbers, not letters." },
        ],
      },
    },
  },
};

// CCITT fax decoding as TIFF has it (compressions 2, 3 and 4): Modified Huffman rows, T.4 (Group 3, one- or
// two-dimensional) and T.6 (Group 4) — how archives keep black-and-white scans. Pure TypeScript.

export class CcittError extends Error {}

type Table = Map<number, number>; // (length << 16 | code) → run

/** [run, code as written] — the code tables of ITU-T T.4. */
const WHITE_TERM = "00110101 000111 0111 1000 1011 1100 1110 1111 10011 10100 00111 01000 001000 000011 110100 110101 101010 101011 0100111 0001100 0001000 0010111 0000011 0000100 0101000 0101011 0010011 0100100 0011000 00000010 00000011 00011010 00011011 00010010 00010011 00010100 00010101 00010110 00010111 00101000 00101001 00101010 00101011 00101100 00101101 00000100 00000101 00001010 00001011 01010010 01010011 01010100 01010101 00100100 00100101 01011000 01011001 01011010 01011011 01001010 01001011 00110010 00110011 00110100";
const WHITE_MAKEUP = "11011 10010 010111 0110111 00110110 00110111 01100100 01100101 01101000 01100111 011001100 011001101 011010010 011010011 011010100 011010101 011010110 011010111 011011000 011011001 011011010 011011011 010011000 010011001 010011010 011000 010011011";
const BLACK_TERM = "0000110111 010 11 10 011 0011 0010 00011 000101 000100 0000100 0000101 0000111 00000100 00000111 000011000 0000010111 0000011000 0000001000 00001100111 00001101000 00001101100 00000110111 00000101000 00000010111 00000011000 000011001010 000011001011 000011001100 000011001101 000001101000 000001101001 000001101010 000001101011 000011010010 000011010011 000011010100 000011010101 000011010110 000011010111 000001101100 000001101101 000011011010 000011011011 000001010100 000001010101 000001010110 000001010111 000001100100 000001100101 000001010010 000001010011 000000100100 000000110111 000000111000 000000100111 000000101000 000001011000 000001011001 000000101011 000000101100 000001011010 000001100110 000001100111";
const BLACK_MAKEUP = "0000001111 000011001000 000011001001 000001011011 000000110011 000000110100 000000110101 0000001101100 0000001101101 0000001001010 0000001001011 0000001001100 0000001001101 0000001110010 0000001110011 0000001110100 0000001110101 0000001110110 0000001110111 0000001010010 0000001010011 0000001010100 0000001010101 0000001011010 0000001011011 0000001100100 0000001100101";
const EXTENDED_MAKEUP = "00000001000 00000001100 00000001101 000000010010 000000010011 000000010100 000000010101 000000010110 000000010111 000000011100 000000011101 000000011110 000000011111";

function table(term: string, makeup: string): Table {
  const t: Table = new Map();
  const add = (code: string, run: number) => t.set((code.length << 16) | parseInt(code, 2), run);
  term.split(" ").forEach((c, i) => add(c, i));
  makeup.split(" ").forEach((c, i) => add(c, (i + 1) * 64));
  EXTENDED_MAKEUP.split(" ").forEach((c, i) => add(c, 1792 + i * 64));
  return t;
}

let tables: [Table, Table] | undefined;

class Bits {
  p = 0; // in bits
  private readonly b: Uint8Array;
  private readonly reversed: boolean;
  constructor(b: Uint8Array, reversed: boolean) {
    this.b = b;
    this.reversed = reversed;
  }
  bit(): number {
    const byte = this.b[this.p >> 3];
    if (byte === undefined) throw new CcittError("the fax data ends early");
    const k = this.p & 7;
    this.p++;
    return this.reversed ? (byte >> k) & 1 : (byte >> (7 - k)) & 1;
  }
  peek(n: number): number {
    const at = this.p;
    let v = 0;
    for (let i = 0; i < n; i++) {
      const byte = this.b[(at + i) >> 3];
      const k = (at + i) & 7;
      v = (v << 1) | (byte === undefined ? 0 : this.reversed ? (byte >> k) & 1 : (byte >> (7 - k)) & 1);
    }
    return v;
  }
  get done(): boolean {
    return this.p >= this.b.length * 8;
  }
  align(): void {
    this.p = (this.p + 7) & ~7;
  }
}

/** One run's length: make-up codes and the terminating one. */
function run(bits: Bits, t: Table): number {
  let total = 0;
  for (;;) {
    let code = 0;
    let len = 0;
    let found: number | undefined;
    while (len < 13) {
      code = (code << 1) | bits.bit();
      len++;
      found = t.get((len << 16) | code);
      if (found !== undefined) break;
    }
    if (found === undefined) throw new CcittError("a damaged run in the fax data");
    total += found;
    if (found < 64) return total;
  }
}

/** Skip an EOL (eleven or more zeros and a one) when one is here; whether one was. */
function eol(bits: Bits): boolean {
  if (bits.peek(11) !== 0) return false;
  while (!bits.done && bits.peek(1) === 0) bits.bit();
  if (!bits.done) bits.bit();
  return true;
}

export interface FaxOptions {
  /** 2 = Modified Huffman (rows byte-aligned), 3 = T.4, 4 = T.6. */
  compression: 2 | 3 | 4;
  /** T4Options (tag 292): bit 0 two-dimensional, bit 2 rows padded to a byte before EOL. */
  t4?: number;
  /** FillOrder 2: the bits of a byte from the lowest. */
  reversed?: boolean;
}

/** Rows of `width` pixels: 1 = black, 0 = white (as fax has it), one byte a pixel. */
export function decodeFax(data: Uint8Array, width: number, rows: number, o: FaxOptions): Uint8Array {
  tables ??= [table(WHITE_TERM, WHITE_MAKEUP), table(BLACK_TERM, BLACK_MAKEUP)];
  const [white, black] = tables;
  const out = new Uint8Array(width * rows);
  const bits = new Bits(data, !!o.reversed);
  // changing elements of the row above and of this one (a position where the colour changes), ended by width twice
  let ref = [width, width];
  let cur: number[] = [];
  const twoD = o.compression === 4 || (o.compression === 3 && !!((o.t4 ?? 0) & 1));
  for (let y = 0; y < rows; y++) {
    if (bits.done) break;
    let twoDRow = o.compression === 4;
    if (o.compression === 3) {
      if ((o.t4 ?? 0) & 4) {
        // EOL ends on a byte boundary: fill zeros come before it
        if (bits.peek(11) === 0) eol(bits);
      } else eol(bits);
      if (twoD) twoDRow = bits.bit() === 0;
    }
    cur = [];
    if (!twoDRow) {
      let a = 0;
      let colour = 0;
      while (a < width) {
        const n = run(bits, colour ? black : white);
        a = Math.min(width, a + n);
        cur.push(a);
        colour ^= 1;
      }
    } else {
      let a0 = -1;
      let colour = 0;
      // b1: the first changing element of the row above right of a0, of the opposite colour of a0's
      const b1of = () => {
        let i = 0;
        while (i < ref.length && (ref[i]! <= a0 || (i & 1) !== colour)) i++;
        return i;
      };
      while (a0 < width) {
        const bi = b1of();
        const b1 = ref[bi] ?? width;
        const b2 = ref[bi + 1] ?? width;
        if (bits.peek(4) === 1) {
          // pass
          bits.p += 4;
          a0 = b2;
          continue;
        }
        if (bits.peek(3) === 1) {
          bits.p += 3;
          const start = Math.max(0, a0);
          const r1 = run(bits, colour ? black : white);
          const r2 = run(bits, colour ? white : black);
          const a1 = Math.min(width, start + r1);
          const a2 = Math.min(width, a1 + r2);
          cur.push(a1, a2);
          a0 = a2;
          continue;
        }
        let d: number;
        if (bits.peek(1) === 1) {
          bits.p += 1;
          d = 0;
        } else if (bits.peek(3) === 3) {
          bits.p += 3;
          d = 1;
        } else if (bits.peek(3) === 2) {
          bits.p += 3;
          d = -1;
        } else if (bits.peek(6) === 3) {
          bits.p += 6;
          d = 2;
        } else if (bits.peek(6) === 2) {
          bits.p += 6;
          d = -2;
        } else if (bits.peek(7) === 3) {
          bits.p += 7;
          d = 3;
        } else if (bits.peek(7) === 2) {
          bits.p += 7;
          d = -3;
        } else if (eol(bits)) {
          // an EOL inside a row (Group 4's end of the page): the rest of the row stays white
          y = rows;
          break;
        } else throw new CcittError("an unknown code in the fax data");
        const a1 = Math.max(0, Math.min(width, b1 + d));
        cur.push(a1);
        a0 = a1;
        colour ^= 1;
      }
    }
    // the row: colours between the changing elements
    let x = 0;
    let colour = 0;
    for (const c of cur) {
      const to = Math.min(width, c);
      if (colour) out.fill(1, y * width + x, y * width + to);
      x = Math.max(x, to);
      colour ^= 1;
    }
    ref = [...cur.filter((c, i) => i === 0 || c >= cur[i - 1]!), width, width];
    if (o.compression === 2) bits.align();
  }
  return out;
}

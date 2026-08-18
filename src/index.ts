import { brotliCompressSync, brotliDecompressSync, constants as zlibConstants } from "node:zlib";

const B63_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_";
const B63_LOOKUP = new Map<string, bigint>(Array.from(B63_ALPHABET).map((char, index) => [char, BigInt(index)]));
const B63_BIG = BigInt(B63_ALPHABET.length);

function encodeBase63(bytes: Uint8Array): string {
  if (bytes.length === 0) return "";

  let zeroes = 0;
  while (zeroes < bytes.length && bytes[zeroes] === 0) {
    ++zeroes;
  }

  let num = BigInt(0);
  for (let i = zeroes; i < bytes.length; ++i) {
    num = (num << BigInt(8)) | BigInt(bytes[i]);
  }

  let encoded = "";
  while (num > BigInt(0)) {
    const remainder = Number(num % B63_BIG);
    num /= B63_BIG;
    encoded = B63_ALPHABET[remainder] + encoded;
  }

  return B63_ALPHABET[0].repeat(zeroes) + encoded;
}

function decodeBase63(str: string): Uint8Array {
  if (str.length === 0) return new Uint8Array(0);

  let zeroes = 0;
  while (zeroes < str.length && str[zeroes] === B63_ALPHABET[0]) {
    ++zeroes;
  }

  let num = BigInt(0);
  for (let i = zeroes; i < str.length; ++i) {
    const value = B63_LOOKUP.get(str[i]);
    if (value === undefined) {
      throw new Error(`Invalid Base63 character '${str[i]}' at index ${i}`);
    }
    num = num * B63_BIG + value;
  }

  const bytes: number[] = [];
  while (num > BigInt(0)) {
    bytes.unshift(Number(num & BigInt(0xff)));
    num >>= BigInt(8);
  }

  const result = new Uint8Array(zeroes + bytes.length);
  result.set(bytes, zeroes);
  return result;
}

export function encode(input: string): string {
  const bytes = brotliCompressSync(input, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 11 } });
  return encodeBase63(bytes);
}

export function decode(input: string): string {
  const bytes = decodeBase63(input);
  return brotliDecompressSync(bytes).toString("utf8");
}

export default function steganoji(input: string, emoji: string | bigint): `<:${string}:${string | bigint}>`;
export default function steganoji(input: string): string;
export default function steganoji(input: string, emoji?: string | bigint) {
  if (!emoji) {
    const [_, match = ""] = /(?:<a?:(\w+):\d+>)/.exec(input) ?? [];
    return decode(match);
  }
  return `<:${encode(input)}:${emoji}>`;
}

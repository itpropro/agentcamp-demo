import { randomBytes } from 'node:crypto'

interface GenerateUuidV7Options {
  date?: Date
  random?: Uint8Array
}

function toHexByte(value: number): string {
  return value.toString(16).padStart(2, '0')
}

function toUuidString(bytes: Uint8Array): string {
  const hex = Array.from(bytes, toHexByte).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}

export function generateUuidV7(options: GenerateUuidV7Options = {}): string {
  const timestampMs = (options.date ?? new Date()).getTime()
  const randomSource = options.random ?? randomBytes(16)

  if (randomSource.length !== 16) {
    throw new Error('UUIDv7 random source must be exactly 16 bytes.')
  }

  const bytes = Uint8Array.from(randomSource)
  let value = timestampMs

  for (let index = 5; index >= 0; index--) {
    bytes[index] = value & 0xff
    value = Math.floor(value / 256)
  }

  const byte6 = bytes[6] ?? 0
  const byte8 = bytes[8] ?? 0
  bytes[6] = (byte6 & 0x0f) | 0x70
  bytes[8] = (byte8 & 0x3f) | 0x80

  return toUuidString(bytes)
}

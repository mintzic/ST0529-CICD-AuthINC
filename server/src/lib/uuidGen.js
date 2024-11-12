// Constants
const UUID_VERSIONS = {
  TIMESTAMP: 1,
  RANDOM: 4,
};

const UUID_FORMATS = {
  STANDARD: 'standard',
  SIMPLE: 'simple',
  BASE64: 'base64',
  CUSTOM: 'custom',
};

const UUID_CONFIG = {
  VERSION_BITS_V4: 0x40,
  VERSION_BITS_V1: 0x10,
  VARIANT_BITS: 0x80,
  HEX_LENGTH: 32,
  BYTE_SIZE: 16,
};

// Hex character lookup table for faster conversion
const HEX_CHARS = '0123456789abcdef'.split('');

class UUIDGenerator {
  constructor(options = {}) {
    this.config = {
      version: UUID_VERSIONS.RANDOM,
      format: UUID_FORMATS.STANDARD,
      uppercase: false,
      timestamp: null,
      template: null,
      placeholder: 'x',
      preserveCase: false,
      ...options,
    };
  }

  // Efficient random bytes generation
  static getRandomBytes(count) {
    return (
      crypto?.getRandomValues?.(new Uint8Array(count)) ||
      new Uint8Array(count).map(() => Math.floor(Math.random() * 256))
    );
  }

  // Optimized hex conversion using lookup table
  static bytesToHex(bytes) {
    const hexChars = new Array(bytes.length * 2);
    for (let i = 0; i < bytes.length; i++) {
      const byte = bytes[i];
      hexChars[i * 2] = HEX_CHARS[byte >> 4];
      hexChars[i * 2 + 1] = HEX_CHARS[byte & 0x0f];
    }
    return hexChars.join('');
  }

  generateV4() {
    const bytes = UUIDGenerator.getRandomBytes(UUID_CONFIG.BYTE_SIZE);
    bytes[6] = (bytes[6] & 0x0f) | UUID_CONFIG.VERSION_BITS_V4;
    bytes[8] = (bytes[8] & 0x3f) | UUID_CONFIG.VARIANT_BITS;
    return bytes;
  }

  generateV1() {
    const bytes = new Uint8Array(UUID_CONFIG.BYTE_SIZE);
    const timestamp = this.config.timestamp || Date.now();
    const timeHex = timestamp.toString(16).padStart(12, '0');

    // Optimize time field assignment
    for (let i = 0; i < 6; i++) {
      bytes[i] = parseInt(timeHex.slice(i * 2, (i + 1) * 2), 16);
    }

    bytes[6] = (bytes[6] & 0x0f) | UUID_CONFIG.VERSION_BITS_V1;
    bytes[8] = (bytes[8] & 0x3f) | UUID_CONFIG.VARIANT_BITS;

    // Add random node identifier
    bytes.set(UUIDGenerator.getRandomBytes(6), 10);

    return bytes;
  }

  applyTemplate(hex) {
    if (!this.config.template) return hex;

    const { placeholder, preserveCase } = this.config;
    const normalizeChar = preserveCase ? (char) => char : (char) => char.toLowerCase();

    const placeholderChar = normalizeChar(placeholder);
    const result = new Array(this.config.template.length);
    let hexIndex = 0;

    for (let i = 0; i < this.config.template.length; i++) {
      const char = this.config.template[i];
      result[i] = normalizeChar(char) === placeholderChar && hexIndex < hex.length ? hex[hexIndex++] : char;
    }

    return result.join('');
  }

  formatUUID(hex) {
    switch (this.config.format) {
      case UUID_FORMATS.SIMPLE:
        return this.config.template ? this.applyTemplate(hex) : hex;

      case UUID_FORMATS.BASE64:
        const bytes = new Uint8Array(UUID_CONFIG.BYTE_SIZE);
        for (let i = 0; i < UUID_CONFIG.BYTE_SIZE; i++) {
          bytes[i] = parseInt(hex.slice(i * 2, (i + 1) * 2), 16);
        }
        return btoa(String.fromCharCode(...bytes));

      case UUID_FORMATS.CUSTOM:
        return this.applyTemplate(hex);

      case UUID_FORMATS.STANDARD:
      default:
        if (this.config.template) {
          return this.applyTemplate(hex);
        }
        return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
    }
  }

  generate() {
    const uuidBytes = this.config.version === UUID_VERSIONS.TIMESTAMP ? this.generateV1() : this.generateV4();

    let hex = UUIDGenerator.bytesToHex(uuidBytes);
    if (this.config.uppercase) {
      hex = hex.toUpperCase();
    }

    return this.formatUUID(hex);
  }
}

module.exports = {
  generateUUID: (options = {}) => new UUIDGenerator(options).generate(),
  UUID_VERSIONS,
  UUID_FORMATS,
  UUID_CONFIG,
};

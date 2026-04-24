import { ITftTeamCodeDecoded, TTftTeamCodeVersion } from './team-code.models';

const SET_ID_PREFIX = 'TFTSet';
const SET_ID_PATTERN = /^TFTSet\d+$/;

function parseHexByte(hex: string): number {
  if (!/^[0-9a-fA-F]{2}$/.test(hex)) {
    throw new Error('Invalid hex byte');
  }
  return Number.parseInt(hex, 16);
}

function assertEvenHexLength(hex: string): void {
  if (hex.length % 2 !== 0) {
    throw new Error('Hex payload length must be even');
  }
}

export function decodeTeamCode(code: string): ITftTeamCodeDecoded {
  const setIdIndex = code.lastIndexOf(SET_ID_PREFIX);
  if (setIdIndex <= 0) {
    throw new Error('Invalid team code: missing set id');
  }

  const hexPayload = code.slice(0, setIdIndex);
  const setId = code.slice(setIdIndex);

  if (!SET_ID_PATTERN.test(setId)) {
    throw new Error('Invalid team code: invalid set id');
  }

  assertEvenHexLength(hexPayload);

  const bytes: number[] = [];
  for (let i = 0; i < hexPayload.length; i += 2) {
    bytes.push(parseHexByte(hexPayload.slice(i, i + 2)));
  }

  if (bytes.length === 0) {
    throw new Error('Invalid team code: empty payload');
  }

  const versionByte = bytes[0];
  const version: TTftTeamCodeVersion =
    versionByte === 1
      ? 1
      : versionByte === 2
        ? 2
        : (() => {
            throw new Error('Unsupported team code version');
          })();

  const payloadBytes = bytes.slice(1);

  const championCodes: number[] = [];

  if (version === 1) {
    for (const b of payloadBytes) {
      if (b !== 0) {
        championCodes.push(b);
      }
    }

    return {
      version,
      setId,
      championCodes,
    };
  }

  let lastNonZeroIndex = -1;
  for (let i = payloadBytes.length - 1; i >= 0; i--) {
    if (payloadBytes[i] !== 0) {
      lastNonZeroIndex = i;
      break;
    }
  }

  if (lastNonZeroIndex === -1) {
    return {
      version,
      setId,
      championCodes,
    };
  }

  const effectiveLength = Math.ceil((lastNonZeroIndex + 1) / 3) * 3;
  const effectivePayload = payloadBytes.slice(0, effectiveLength);

  for (let i = 0; i < effectivePayload.length; i += 3) {
    const a = effectivePayload[i];
    const b = effectivePayload[i + 1];
    const c = effectivePayload[i + 2];

    const idx1 = (a << 4) | (b >> 4);
    const idx2 = ((b & 0x0f) << 8) | c;

    if (idx1 !== 0) {
      championCodes.push(idx1);
    }

    if (idx2 !== 0) {
      championCodes.push(idx2);
    }
  }

  return {
    version,
    setId,
    championCodes,
  };
}

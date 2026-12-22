import { describe, expect, it } from 'vitest';
import { bangkokWallClockToUtcIso, utcIsoToBangkokWallClock } from './bangkokDateTime';

describe('bangkokWallClockToUtcIso', () => {
  /**
   * iss-0105 / MS-083: admin "สิ้นสุด" 17 ธ.ค. 09:18 (Thai) was stored as 09:18 UTC
   * so checkout still accepted the code until 16:18 Thai.
   */
  it('converts Thai 09:18 wall clock to 02:18 UTC (iss-0105 / MS-083)', () => {
    expect(bangkokWallClockToUtcIso('2026-12-17T09:18')).toBe('2026-12-17T02:18:00.000Z');
  });

  /**
   * iss-0105: admin "สิ้นสุด" 17 ธ.ค. 23:52 listed as 18 ธ.ค. because 23:52 was stored as UTC.
   */
  it('keeps 23:52 Thai on the same calendar day in UTC', () => {
    expect(bangkokWallClockToUtcIso('2026-12-17T23:52')).toBe('2026-12-17T16:52:00.000Z');
  });

  it('leaves already-zoned ISO instants unchanged', () => {
    expect(bangkokWallClockToUtcIso('2026-12-17T02:18:00.000Z')).toBe('2026-12-17T02:18:00.000Z');
    expect(bangkokWallClockToUtcIso('2026-12-17T09:18:00+07:00')).toBe('2026-12-17T02:18:00.000Z');
  });

  it('returns undefined for empty values', () => {
    expect(bangkokWallClockToUtcIso('')).toBeUndefined();
    expect(bangkokWallClockToUtcIso(undefined)).toBeUndefined();
  });
});

describe('utcIsoToBangkokWallClock', () => {
  it('hydrates 02:18 UTC as 09:18 Thai for the DateTimePicker (iss-0105 / MS-083)', () => {
    expect(utcIsoToBangkokWallClock('2026-12-17T02:18:00.000Z')).toBe('2026-12-17T09:18');
  });

  it('hydrates 16:52 UTC as 23:52 Thai on 17 Dec, not 18 Dec', () => {
    expect(utcIsoToBangkokWallClock('2026-12-17T16:52:00.000Z')).toBe('2026-12-17T23:52');
  });

  it('returns empty string for empty values', () => {
    expect(utcIsoToBangkokWallClock('')).toBe('');
    expect(utcIsoToBangkokWallClock(null)).toBe('');
  });
});

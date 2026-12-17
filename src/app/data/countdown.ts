import { WEDDING, Wedding } from './wedding';

export type CountdownPhase =
  | 'upcoming'
  | 'tomorrow'
  | 'wedding_day'
  | 'seating'
  | 'ceremony'
  | 'reception'
  | 'married';

export interface WeddingCountdown {
  readonly phase: CountdownPhase;
  readonly statusBadge: string;
  readonly heading: string;
  readonly subtitle: string;
  readonly showTimer: boolean;
  readonly showDays: boolean;
  readonly isLive: boolean;
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
  readonly afterTitle?: string;
  readonly afterLead?: string;
  readonly afterCtaLabel?: string;
  readonly afterCtaSection?: string;
  readonly passed: boolean;
}

const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;

function formatClock12(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(normalized / 60);
  const minute = normalized % 60;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

function parseClockMinutes(dateIso: string): number {
  const match = /T(\d{2}):(\d{2})/.exec(dateIso);
  if (!match) {
    return 8 * 60 + 30;
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

function formatLocality(address: string): string {
  const parts = address
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length < 2) {
    return address.trim();
  }
  return parts
    .slice(-2)
    .map((part) => part.replace(/^City of\s+/i, ''))
    .join(', ');
}

/**
 * Computes the live countdown and editorial event timeline status for Gilfred & Karyle's wedding.
 * All phase boundaries are anchored to the ISO timestamp's date & timezone offset
 * (e.g. `2026-12-19T08:30:00+08:00`) so guests worldwide see accurate Philippine Time phases.
 */
export function computeWeddingCountdown(
  nowMs: number,
  dateIso: string = WEDDING.dateIso,
  wedding: Wedding = WEDDING,
): WeddingCountdown {
  const ceremonyStartMs = Date.parse(dateIso);
  const match = /^(\d{4}-\d{2}-\d{2})T.*([+-]\d{2}:\d{2}|Z)$/.exec(dateIso);
  const ceremonyMinutes = parseClockMinutes(dateIso);
  const weddingDayStartMs = match
    ? Date.parse(`${match[1]}T00:00:00${match[2]}`)
    : ceremonyStartMs - ceremonyMinutes * MINUTE_MS;

  const tomorrowStartMs = weddingDayStartMs - DAY_MS;
  const seatingStartMs = ceremonyStartMs - 30 * MINUTE_MS; // 8:00 AM
  const receptionStartMs = ceremonyStartMs + 90 * MINUTE_MS; // 10:00 AM
  const marriedStartMs = ceremonyStartMs + 7 * HOUR_MS; // 3:30 PM

  const ceremonyTimeLabel = formatClock12(ceremonyMinutes);
  const seatingTimeLabel = formatClock12(ceremonyMinutes - 30);
  const fullDateLabel = `${wedding.dateLong.month} ${Number(wedding.dateLong.day)}, ${wedding.dateLong.year}`;
  const ceremonyLocality = formatLocality(wedding.ceremony.address);
  const receptionLocality = formatLocality(wedding.reception.address);

  const diff = ceremonyStartMs - nowMs;

  if (diff > 0) {
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86_400);
    const hours = Math.floor((totalSeconds % 86_400) / 3_600);
    const minutes = Math.floor((totalSeconds % 3_600) / 60);
    const seconds = totalSeconds % 60;

    if (nowMs >= seatingStartMs) {
      return {
        phase: 'seating',
        statusBadge: 'This Is the Day · Now Seating',
        heading: 'Almost Time',
        subtitle: `Guests are now being seated · Ceremony begins at ${ceremonyTimeLabel}`,
        showTimer: true,
        showDays: false,
        isLive: true,
        days: 0,
        hours,
        minutes,
        seconds,
        passed: false,
      };
    }

    if (nowMs >= weddingDayStartMs) {
      return {
        phase: 'wedding_day',
        statusBadge: 'This Is the Day',
        heading: 'Until we say I do',
        subtitle: `Ceremony begins at ${ceremonyTimeLabel} · Guests seated by ${seatingTimeLabel}`,
        showTimer: true,
        showDays: false,
        isLive: true,
        days: 0,
        hours,
        minutes,
        seconds,
        passed: false,
      };
    }

    if (nowMs >= tomorrowStartMs) {
      return {
        phase: 'tomorrow',
        statusBadge: 'Tomorrow Is the Day',
        heading: 'Until we say I do',
        subtitle: `Ceremony begins tomorrow at ${ceremonyTimeLabel}`,
        showTimer: true,
        showDays: days > 0,
        isLive: false,
        days,
        hours,
        minutes,
        seconds,
        passed: false,
      };
    }

    return {
      phase: 'upcoming',
      statusBadge: 'Counting Down',
      heading: 'Until we say I do',
      subtitle: `${wedding.dateLong.weekday}, ${fullDateLabel} · Ceremony at ${ceremonyTimeLabel}`,
      showTimer: true,
      showDays: true,
      isLive: false,
      days,
      hours,
      minutes,
      seconds,
      passed: false,
    };
  }

  if (nowMs < receptionStartMs) {
    return {
      phase: 'ceremony',
      statusBadge: 'This Is the Day · Ceremony in Progress',
      heading: 'This Is the Day',
      subtitle: `${wedding.ceremony.venue} · ${ceremonyLocality}`,
      showTimer: false,
      showDays: false,
      isLive: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      afterTitle: 'The Ceremony Has Begun',
      afterLead: `${wedding.groom} & ${wedding.bride} are exchanging their vows. Reception lunch will follow at ${wedding.reception.venue}.`,
      afterCtaLabel: 'View ceremony venue',
      afterCtaSection: 'venue',
      passed: true,
    };
  }

  if (nowMs < marriedStartMs) {
    return {
      phase: 'reception',
      statusBadge: 'This Is the Day · Reception',
      heading: 'Just Married',
      subtitle: `${wedding.reception.venue} · ${receptionLocality}`,
      showTimer: false,
      showDays: false,
      isLive: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      afterTitle: 'Celebrating Together',
      afterLead: `Thank you for witnessing our vows. Join us as we celebrate over lunch at ${wedding.reception.venue}.`,
      afterCtaLabel: 'View reception venue',
      afterCtaSection: 'venue',
      passed: true,
    };
  }

  return {
    phase: 'married',
    statusBadge: 'Forever Begins',
    heading: 'Happily Married',
    subtitle: fullDateLabel,
    showTimer: false,
    showDays: false,
    isLive: false,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    afterTitle: 'Thank You for Celebrating With Us',
    afterLead: 'Your love, prayers, and presence made our wedding day truly unforgettable.',
    afterCtaLabel: 'See our moments',
    afterCtaSection: 'gallery',
    passed: true,
  };
}

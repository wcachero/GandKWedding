import { computeWeddingCountdown } from './countdown';
import { WEDDING } from './wedding';

const DATE_ISO = WEDDING.dateIso; // 2026-12-19T08:30:00+08:00

describe('computeWeddingCountdown', () => {
  it('shows upcoming countdown with days more than one day before the wedding', () => {
    const res = computeWeddingCountdown(Date.parse('2026-12-15T08:30:00+08:00'), DATE_ISO);
    expect(res.phase).toBe('upcoming');
    expect(res.statusBadge).toBe('Counting Down');
    expect(res.subtitle).toBe('Saturday, December 19, 2026 · Ceremony at 8:30 AM');
    expect(res.showTimer).toBe(true);
    expect(res.showDays).toBe(true);
    expect(res.days).toBe(4);
    expect(res.hours).toBe(0);
    expect(res.passed).toBe(false);
  });

  it('shows Tomorrow Is the Day on December 18', () => {
    const res = computeWeddingCountdown(Date.parse('2026-12-18T16:30:00+08:00'), DATE_ISO);
    expect(res.phase).toBe('tomorrow');
    expect(res.statusBadge).toBe('Tomorrow Is the Day');
    expect(res.subtitle).toBe('Ceremony begins tomorrow at 8:30 AM');
    expect(res.showTimer).toBe(true);
    expect(res.hours).toBe(16);
    expect(res.passed).toBe(false);
  });

  it('shows This Is the Day with hours/minutes/seconds to 8:30 AM on wedding morning', () => {
    const res = computeWeddingCountdown(Date.parse('2026-12-19T00:33:39+08:00'), DATE_ISO);
    expect(res.phase).toBe('wedding_day');
    expect(res.statusBadge).toBe('This Is the Day');
    expect(res.subtitle).toBe('Ceremony begins at 8:30 AM · Guests seated by 8:00 AM');
    expect(res.showTimer).toBe(true);
    expect(res.showDays).toBe(false);
    expect(res.isLive).toBe(true);
    expect(res.days).toBe(0);
    expect(res.hours).toBe(7);
    expect(res.minutes).toBe(56);
    expect(res.seconds).toBe(21);
    expect(res.passed).toBe(false);
  });

  it('shows Now Seating status between 8:00 AM and 8:29:59 AM on wedding day', () => {
    const res = computeWeddingCountdown(Date.parse('2026-12-19T08:15:00+08:00'), DATE_ISO);
    expect(res.phase).toBe('seating');
    expect(res.statusBadge).toBe('This Is the Day · Now Seating');
    expect(res.heading).toBe('Almost Time');
    expect(res.subtitle).toBe('Guests are now being seated · Ceremony begins at 8:30 AM');
    expect(res.showTimer).toBe(true);
    expect(res.showDays).toBe(false);
    expect(res.minutes).toBe(15);
    expect(res.passed).toBe(false);
  });

  it('transitions to Ceremony in Progress right at 8:30 AM using Gilfred & Karyle details', () => {
    const res = computeWeddingCountdown(Date.parse('2026-12-19T08:30:00+08:00'), DATE_ISO);
    expect(res.phase).toBe('ceremony');
    expect(res.statusBadge).toBe('This Is the Day · Ceremony in Progress');
    expect(res.subtitle).toBe('Santa Rosa de Lima Parish Church · Santa Rosa, Laguna');
    expect(res.showTimer).toBe(false);
    expect(res.isLive).toBe(true);
    expect(res.afterTitle).toBe('The Ceremony Has Begun');
    expect(res.afterLead).toContain('Gilfred & Karyle');
    expect(res.afterLead).toContain('Sherinal Events Place — Grand Pavilion');
    expect(res.afterCtaSection).toBe('venue');
    expect(res.passed).toBe(true);
  });

  it('transitions to Reception at 10:00 AM', () => {
    const res = computeWeddingCountdown(Date.parse('2026-12-19T11:30:00+08:00'), DATE_ISO);
    expect(res.phase).toBe('reception');
    expect(res.statusBadge).toBe('This Is the Day · Reception');
    expect(res.heading).toBe('Just Married');
    expect(res.subtitle).toBe('Sherinal Events Place — Grand Pavilion · Santa Rosa, Laguna');
    expect(res.afterCtaSection).toBe('venue');
    expect(res.passed).toBe(true);
  });

  it('transitions to Happily Married after the celebration concludes at 3:30 PM', () => {
    const res = computeWeddingCountdown(Date.parse('2026-12-19T16:00:00+08:00'), DATE_ISO);
    expect(res.phase).toBe('married');
    expect(res.statusBadge).toBe('Forever Begins');
    expect(res.heading).toBe('Happily Married');
    expect(res.subtitle).toBe('December 19, 2026');
    expect(res.afterCtaSection).toBe('gallery');
    expect(res.passed).toBe(true);
  });
});

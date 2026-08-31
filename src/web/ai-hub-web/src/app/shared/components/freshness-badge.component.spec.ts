import { TestBed } from '@angular/core/testing';
import { FreshnessBadge } from './freshness-badge.component';

/**
 * Unit test for FreshnessBadge — verifies the §40 freshness category logic:
 * 🟢 <24h, 🟡 1-7d, 🟠 7-30d, 🔴 >30d, ⚪ unknown.
 */
describe('FreshnessBadge', () => {
  async function setup(lastVerified: string | null | undefined) {
    await TestBed.configureTestingModule({
      imports: [FreshnessBadge]
    }).compileComponents();
    const fixture = TestBed.createComponent(FreshnessBadge);
    fixture.componentRef.setInput('lastVerified', lastVerified);
    fixture.detectChanges();
    return fixture;
  }

  const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
  const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

  it('shows verified (🟢) for < 24h', async () => {
    const f = await setup(hoursAgo(3));
    const el = f.nativeElement.querySelector('.fresh');
    expect(el.className).toContain('fresh--verified');
    expect(el.textContent).toContain('🟢');
  });

  it('shows recent (🟡) for 1-7 days', async () => {
    const f = await setup(daysAgo(3));
    expect(f.nativeElement.querySelector('.fresh').className).toContain('fresh--recent');
  });

  it('shows aging (🟠) for 7-30 days', async () => {
    const f = await setup(daysAgo(14));
    expect(f.nativeElement.querySelector('.fresh').className).toContain('fresh--aging');
  });

  it('shows stale (🔴) for > 30 days', async () => {
    const f = await setup(daysAgo(60));
    expect(f.nativeElement.querySelector('.fresh').className).toContain('fresh--stale');
  });

  it('shows unknown (⚪) when no date', async () => {
    const f = await setup(null);
    expect(f.nativeElement.querySelector('.fresh').className).toContain('fresh--unknown');
    expect(f.nativeElement.querySelector('.fresh').textContent).toContain('unverified');
  });
});

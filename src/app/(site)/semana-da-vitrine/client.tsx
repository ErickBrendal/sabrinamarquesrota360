'use client';
import { SemanaVitrine } from '@/components/vitrine/SemanaVitrine';
import { track } from '@/lib/analytics/client';
export function VitrineClient() {
  return <SemanaVitrine onDayDone={(day, t) => track('mission_completed', { props: { mission: 'semana_vitrine', day: day.toLowerCase(), track: t } })} />;
}

'use client';
import { useEffect } from 'react';
import { track } from '@/lib/analytics/client';
/** Registra uma visualização da landing (sem dados pessoais). */
export function LandingView() { useEffect(() => { track('landing_view', { props: { page: 'home' } }); }, []); return null; }


import { FocusMode } from './types';

export const FOCUS_MODES: { label: FocusMode; duration: number; description: string }[] = [
  { label: 'Deep Work', duration: 60, description: 'Highest friction, no distractions' },
  { label: 'Study', duration: 45, description: 'Optimized for learning sessions' },
  { label: 'Social Detox', duration: 30, description: 'Break the scroll habit' },
];

export const INITIAL_WEEKLY_DATA = [
  { day: 'Mon', minutes: 120 },
  { day: 'Tue', minutes: 45 },
  { day: 'Wed', minutes: 180 },
  { day: 'Thu', minutes: 90 },
  { day: 'Fri', minutes: 150 },
  { day: 'Sat', minutes: 210 },
  { day: 'Sun', minutes: 60 },
];

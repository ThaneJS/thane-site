import { mount } from 'thane';
import { StationClock } from './components/StationClock.js';
import { Timetable } from './components/Timetable.js';

const aside = document.body.appendChild(document.createElement('aside'));

mount(Timetable);
mount(StationClock, { target: aside });

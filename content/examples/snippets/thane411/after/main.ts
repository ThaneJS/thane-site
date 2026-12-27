import { mount } from 'thane';
import { StationClock } from './station-clock.component.js';
import { Timetable } from './timetable.component.js';

const aside = document.body.appendChild(document.createElement('aside'));

mount(Timetable);
mount(StationClock, { target: aside });

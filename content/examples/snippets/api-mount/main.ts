import { mount } from 'thane';
import { PlatformNotice } from './platform-notice.component.js';

mount(PlatformNotice, { props: { platform: 4, train: 'the 09:15 to Bristol' } });

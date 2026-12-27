import { mount, registerGlobalStyles } from 'thane';
import { TicketCard } from './ticket-card.component.js';
import utilities from './utilities.css';

registerGlobalStyles(utilities);
mount(TicketCard);

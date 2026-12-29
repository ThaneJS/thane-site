import { mount, registerGlobalStyles } from 'thane';
import { TicketCard } from './components/TicketCard.js';
import utilities from './utilities.css';

registerGlobalStyles(utilities);
mount(TicketCard);

import { defineComponent, html } from 'thane';
import styles from './recipe-step.component.css';

const RecipeStep = defineComponent<{ number: number; text: string }>(({ props }) => ({
  template: html`
    <span class="number">${props.number}</span>
    <p>${props.text}</p>
  `,
  styles,
}));

export const Focaccia = defineComponent(
  () => html`
    ${RecipeStep({ number: 1, text: 'Mix flour, water, yeast and salt, and leave it overnight.' })}
    ${RecipeStep({ number: 2, text: 'Press it into an oiled tin with your fingers.' })}
    ${RecipeStep({ number: 3, text: 'Bake it for 25 minutes at 230 °C.' })}
  `,
);

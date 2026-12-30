import { defineComponent, html } from 'thane';
import styles from './AppWindow.css';

/** An example app at work in the page, with the ways to its code */
export const AppWindow = defineComponent<{ id: string; title: string; size: string }>(({ props }) => ({
  template: html`
    <div class="window app-window" id="app-${props.id}">
      <div class="window-bar">
        <span class="file-tab">${props.title}</span>
        <span class="window-tools">
          <a class="window-tool" href="/apps/${props.id}/" data-native target="_blank">Open in a tab</a>
        </span>
      </div>
      <iframe src="/apps/${props.id}/" title="${props.title}, running" loading="lazy"></iframe>
      <div class="window-status">
        <span class="builds">${props.size}</span>
        <a class="open" href="/playground?app=${props.id}">Open in the playground <i class="icon i-arrow"></i></a>
        <a class="open" href="/apps/${props.id}.zip" data-native>Download the project</a>
      </div>
    </div>
  `,
  styles,
}));

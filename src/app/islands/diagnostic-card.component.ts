import { defineComponent, html, repeat, when } from 'thane';
import type { CodeDiagnostic } from '../models/code.model.js';

/** What the build printed: the code, where, the message, and the line to write instead */
export const DiagnosticCard = defineComponent<{ diagnostics: CodeDiagnostic[] }>(
  ({ props }) => html`
    <div class="diagnostics">
      ${repeat(
        props.diagnostics,
        (one) => html`
          <div class="diagnostic">
            <p class="diagnostic-head">
              ${when(
                one.code.startsWith('THANE'),
                html`<a href="/errors/${one.code.toLowerCase()}">${one.code}</a>`,
                html`<b>${one.code}</b>`,
              )}
              <span>${one.file}:${one.line}:${one.column}</span>
            </p>
            <p class="diagnostic-message">${one.message}</p>
            ${when(one.sourceLine, (line) => html`<pre class="diagnostic-line"><code>${line}</code></pre>`)}
            ${when(one.fix, (fix) => html`<p class="diagnostic-fix"><b>fix:</b> ${fix}</p>`)}
          </div>
        `,
        { key: (one) => `${one.code} ${one.line} ${one.column} ${one.message}` },
      )}
    </div>
  `,
);

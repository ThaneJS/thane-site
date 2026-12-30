/** Stands in for the page a server sends. In a project this is the server's own HTML, and no TypeScript. */
document.body.innerHTML = `
  <h1>Teas of the week</h1>
  <h2>Assam</h2>
  <p>Malty, and good with milk.</p>
  <div data-reviews="Assam">Reviews need JavaScript.</div>
  <h2>Sencha</h2>
  <p>Grassy. Not with boiling water.</p>
  <div data-reviews="Sencha">Reviews need JavaScript.</div>
`;

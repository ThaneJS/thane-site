<script lang="ts">
  type Book = { id: number; title: string; read: boolean };

  let books = $state<Book[]>([
    { id: 1, title: 'The Living Mountain', read: true },
    { id: 2, title: 'Waterlog', read: false },
  ]);
  let title = $state('');
  const unread = $derived(books.filter((book) => !book.read).length);

  function add(event: SubmitEvent) {
    event.preventDefault();
    books.push({ id: Date.now(), title, read: false });
    title = '';
  }
</script>

<form onsubmit={add}>
  <label for="title">Title</label>
  <input id="title" required bind:value={title} />
  <button>Add the book</button>
</form>
<ul>
  {#each books as book (book.id)}
    <li>
      <input id="book-{book.id}" type="checkbox" bind:checked={book.read} />
      <label for="book-{book.id}">{book.title}</label>
    </li>
  {:else}
    <li>Nothing to read</li>
  {/each}
</ul>
<p>{unread} still to read</p>

/** Stands in for an upload. An app sends the files with `fetch(url, { method: 'POST', body: form })` */
export const sendPhotos = async (form: FormData): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 900));
  console.log(`Sent ${form.getAll('photo').length} photos`);
};

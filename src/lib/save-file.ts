/** Lets the browser save what was already loaded. */
export function saveFile(file: Blob, name: string) {
  const address = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = address;
  link.download = name;
  link.click();
  // The browser reads the file after this function returns.
  window.setTimeout(() => URL.revokeObjectURL(address), 10_000);
}

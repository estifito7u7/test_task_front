export async function urlToBase64(url: string): Promise<string> {
  const response = await fetch(url, { mode: "cors" });
  const blob = await response.blob();

  return blobToBase64(blob);
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

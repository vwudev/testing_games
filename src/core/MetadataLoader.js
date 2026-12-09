export async function loadMetadata(url = "../assets/metadata/index.json") {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Metadata load failed: ${url} (${response.status})`);
  return response.json();
}

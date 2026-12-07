export async function request(token, path, method = 'GET', body) {
  const r = await fetch('https://api.github.com' + path, { method, headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status}`);
  return r.json();
}

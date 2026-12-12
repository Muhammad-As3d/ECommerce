// Reads what's inside the JWT the API gives us at login (no verification here — the API verifies it).
// JwtProvider.cs puts these claims in the token:
//   sub, email, given_name, family_name, roles: ["Admin"], permissions: ["product:add", …]
// The login response itself has no roles/permissions, so this is the only place to get them.
export function readToken(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(payload), (c) => c.charCodeAt(0));
    const claims = JSON.parse(new TextDecoder().decode(bytes)); // TextDecoder → Arabic names decode correctly
    return {
      roles: toArray(claims.roles),
      permissions: toArray(claims.permissions),
    };
  } catch {
    return { roles: [], permissions: [] };
  }
}

// a claim with one value can come as a string instead of an array
const toArray = (value) => (Array.isArray(value) ? value : value ? [value] : []);

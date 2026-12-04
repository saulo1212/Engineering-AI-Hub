/**
 * Drives the login form of the LOCAL Keycloak realm, as a browser would, and returns the
 * redirect back to the application callback (with `code` and `state`). Test-only: it
 * refuses any issuer that is not on localhost, so it can never target a corporate provider.
 */

const LOGIN_FORM_ACTION =
  /<form[^>]*\bid="kc-form-login"[^>]*\baction="([^"]+)"|<form[^>]*\baction="([^"]+)"[^>]*\bid="kc-form-login"/;

export function assertLocalIssuer(issuer: string): void {
  const { hostname } = new URL(issuer);
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    throw new Error(`Refusing to run OIDC integration tests against non-local issuer ${issuer}`);
  }
}

function decodeHtmlAttribute(value: string): string {
  return value.replaceAll('&amp;', '&').replaceAll('&#x3D;', '=').replaceAll('&quot;', '"');
}

class CookieJar {
  private readonly cookies = new Map<string, string>();

  store(response: Response): void {
    for (const header of response.headers.getSetCookie()) {
      const pair = header.split(';')[0] ?? '';
      const separator = pair.indexOf('=');
      if (separator > 0) {
        this.cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
      }
    }
  }

  header(): string {
    return [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; ');
  }
}

export async function signInAtLocalKeycloak(
  authorizationUrl: string,
  username: string,
  password: string,
): Promise<URL> {
  assertLocalIssuer(authorizationUrl);
  const jar = new CookieJar();

  const page = await fetch(authorizationUrl, { redirect: 'manual' });
  jar.store(page);
  if (page.status !== 200) {
    throw new Error(`Keycloak login page returned ${page.status}`);
  }
  const match = LOGIN_FORM_ACTION.exec(await page.text());
  const action = match?.[1] ?? match?.[2];
  if (!action) {
    throw new Error('Keycloak login form not found');
  }

  const submitted = await fetch(decodeHtmlAttribute(action), {
    method: 'POST',
    redirect: 'manual',
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie: jar.header() },
    body: new URLSearchParams({ username, password, credentialId: '' }),
  });
  const location = submitted.headers.get('location');
  if (submitted.status !== 302 || !location) {
    throw new Error(`Keycloak login did not redirect (status ${submitted.status})`);
  }
  return new URL(location);
}

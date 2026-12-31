# Security configuration

Set these values in Vercel Project Settings → Environment Variables (Production and Preview as appropriate):

- `MONGO_URI`: MongoDB Atlas connection string.
- `JWT_SECRET`: a unique random secret of at least 32 characters. Generate one with `openssl rand -base64 48`.
- `ALLOWED_ORIGINS`: comma-separated exact origins allowed to call the API, including the production Vercel URL and any custom domain.

Do not commit real credentials or secrets. Rotate any MongoDB credential that has previously been committed to Git history or exposed in an example file.

## Authentication changes

- Login returns a server-signed, eight-hour bearer token.
- Existing plaintext user passwords are upgraded to scrypt hashes on successful login; newly created or changed passwords are hashed.
- Private API routes validate the token and reload the active user from MongoDB on each request.
- User-management endpoints require the admin role; business endpoints enforce the matching user permission server-side.
- The frontend attaches the bearer token to API requests and clears local session data after a 401 response.

## Deployment note

After setting environment variables, deploy the `security-professional-upgrade` branch as a Vercel Preview first. Test login, every role's permissions, invoice/quotation creation and printing, payment updates, and logout before merging into production.

This baseline is not a substitute for a full security review. For stronger protection, move bearer tokens from localStorage to Secure, HttpOnly, SameSite cookies with CSRF protection, and add rate limiting / monitoring at the edge.

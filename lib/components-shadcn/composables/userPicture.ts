/** Where a user's picture is served, a person's or an AI agent's, to anyone.
 * 404 when there is none. */
export const userPictureURL = (userId: string) =>
  `${import.meta.env.VITE_HTTP_API}/public-api/v1/users/${encodeURIComponent(userId)}/profile/picture`;

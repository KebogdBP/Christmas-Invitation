declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    RSVP_ORGANIZER_KEY?: string;
    BUCKET?: R2Bucket;
  }
}

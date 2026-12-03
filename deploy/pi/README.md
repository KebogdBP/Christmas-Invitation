# Raspberry Pi deployment

The invitation is served from the Raspberry Pi at
`https://zvezda-rozhdestva.tail3b711c.ts.net/`.

Tailscale Funnel forwards public HTTPS traffic to the Pi's loopback port 8125.

## Layout

- `/srv/christmas-invitation/site`: generated static pages and assets
- `/srv/christmas-invitation/server.py`: Python standard-library HTTP and RSVP API
- `/srv/christmas-invitation/data/replies.sqlite3`: durable guest responses
- `/etc/christmas-invitation.env`: private organizer key and public origin (0600)
- `christmas-invitation.service`: enabled systemd service
- `christmas-invitation-backup.timer`: daily snapshots, seven-day rotation

The database is outside `site`, so replacing the static files preserves replies,
visitor counts and callback requests.
Backups are local to the same SD card; copy them elsewhere for protection from
card failure.
Keep the organizer code in a private file outside the Git checkout.

## MAX notifications

Callback requests appear on /organizer immediately. Guests may also copy the
request and open the organizer's MAX profile from the invitation.

To enable automatic delivery, use a published MAX bot and set `MAX_BOT_TOKEN`
and exactly one of `MAX_CHAT_ID` or `MAX_USER_ID` in
`/etc/christmas-invitation.env`. The bot needs permission to send to that
recipient. Restart `christmas-invitation.service` after changing the environment.
The service sends queued requests and retries temporary delivery failures.

[MAX Bot API](https://dev.max.ru/docs-api/methods/POST/messages)

## Rebuild after editing the invitation

From the `christmas-invitation` project directory:

```sh
npm run build
npm start
# In another terminal while the local preview listens on 127.0.0.1:8787:
python3 deploy/pi/export_static.py
tar -C deploy/pi -cf - server.py site | ssh -o UseKeychain=yes rpi-tail 'tar -C /srv/christmas-invitation -xf -'
```

The Python process reads static files on every request, so it does not need a
restart for a page or asset update. Restart it after changing `server.py`.

## Checks

```sh
ssh -o UseKeychain=yes rpi-tail 'systemctl is-active christmas-invitation.service; sudo tailscale funnel status'
curl -I https://zvezda-rozhdestva.tail3b711c.ts.net/
```

Only the invitation service is published through Funnel. The Pi's SSH and
other local apps are not exposed by this configuration.

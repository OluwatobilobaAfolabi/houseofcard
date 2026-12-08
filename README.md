# House of Cards website

## Run it on this computer

    npm install
    npm run dev

Then open http://localhost:3000. Without accounts set up, test bookings are kept in `.data/bookings.json` and test emails in `.data/outbox.json`. Nothing is sent.

## Change something

| What | File |
| --- | --- |
| Phone, email, address, check-in times, airport price | `src/content/site.ts` |
| Room prices, floors, descriptions | `src/content/room-facts.ts` |
| Room photos and 360° tours | `src/content/rooms.ts`, with photos in `src/assets/rooms` |
| House rules | `src/content/house-rules.ts` |
| Amenities | `src/content/amenities.ts` |

Set a value to `null` to hide it. `npm run launch-check` lists what is still missing.

## 360° tours

Each view needs six square photos (front, right, back, left, top, bottom). Tours stay hidden until added. To try the viewer with a sample room, put `SAMPLE_TOURS=1` in `.env.local`. This never works on the live site.

## Bookings

A request is checked, saved, then emailed to the owner and the guest. The owner confirms each stay. The site does not take payments or know which dates are free.

## Go live

1. Create accounts with Vercel (hosting), Neon (database) and Resend (email).
2. In Resend, verify the domain that emails will come from.
3. Add every setting in `.env.example` to Vercel, except the last two, which are for testing.
4. Put the Neon address in `.env.local` as `DATABASE_URL`, then run `node --env-file=.env.local node_modules/.bin/drizzle-kit migrate` to create the bookings table.
5. Deploy, then send one test booking.

If a live setting is missing, the form tells guests their request was not saved. It never pretends.

## Checks

    npm run typecheck
    npm run lint
    npm test
    npm run test:e2e
    SAMPLE_TOURS=1 npm run test:e2e -- tour

Browser tests use the Google Chrome installed on this computer.

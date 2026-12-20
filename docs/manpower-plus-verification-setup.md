# Manpower and Gojek PLUS setup

## Supabase Storage

Create a bucket named `travel-pass-plus-proofs` in Supabase Storage and keep it **private**. Limit uploads to 5 MB and allow JPEG, PNG, and PDF files. The app stores only the object path and verification metadata in Postgres. Manpower receives a signed URL that expires after five minutes.

Configure these server-side environment variables in local `.env` and Vercel Project Settings:

- `SUPABASE_URL=https://rltgfqmwmegspzhebryf.supabase.co`
- `SUPABASE_SECRET_KEY=` use a Supabase secret key from Project Settings → API Keys
- `SUPABASE_PLUS_PROOFS_BUCKET=travel-pass-plus-proofs`

Never put `SUPABASE_SECRET_KEY` in a `VITE_` variable or in frontend code.

## Manpower accounts

SPG and GS use the same portal login at `/spg/login`, with their manpower code and PIN. The `GroundStaffPlacementSeeder` creates the GS location rows; `GroundStaffSeeder` refers to those locations by code and stores each GS name. Set each PIN in the server environment before running `php artisan db:seed` against the intended database. SPG PIN variables are `SPG_M01_PIN` through `SPG_M08_PIN`; GS PIN variables are `GS_TP1_PIN` through `GS_TP17_PIN`.

`GS-TP8` remains uncreated until the staff name is known. Its PIN variable is reserved.

## Registration flow

- Manpower registers an in-person customer, uploads PLUS evidence, records the subscription expiry, and activates the account. Audit fields capture the manpower user, assigned merchant/T-Hub, and registration time.
- Online customers submit their PLUS evidence and receive a generated Travel Pass code. Their account stays pending until Manpower reviews the proof.
- Customer sign-in accepts only the Travel Pass code. Pending or rejected accounts cannot enter the e-book.

The Laravel migration adds audit and verification tables. Apply it only after reviewing the migration against the target database. This setup does not apply migrations or seed users on the hosted database.

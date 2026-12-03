# Spooler Reference Data

These CSVs are source/reference data used for validation and maintenance. The live browser app embeds its own configuration in `index.html`; it does not fetch these files at runtime.

- `materials-generic.csv` — complete printer-menu material/variant reference
- `materials-elegoo.csv` — Elegoo-brand subset

If the app config changes, update the source reference deliberately and replace the archived validator only after a maintained, passing validation command exists.

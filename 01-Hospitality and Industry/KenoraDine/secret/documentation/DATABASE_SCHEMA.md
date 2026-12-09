# Database schema

## Reservation
Collection: `reservations`. Fields: `name` (required, trimmed, max 100), `email` (required, lowercase), `date` (required, indexed), `guests` (1–8), `notes` (max 500, optional), `status` (`requested`, `confirmed`, or `cancelled`, default `requested`, indexed), plus Mongoose timestamps. No user account or payment records are stored. MongoDB creates the collection on first reservation write.

For a real deployment define retention, backup, access-control and privacy policies before storing customer data.


Local demo behavior: when MONGODB_URI is blank, API records are held in memory for the life of that server process and are lost when it stops. Configure MongoDB before expecting persistent records.

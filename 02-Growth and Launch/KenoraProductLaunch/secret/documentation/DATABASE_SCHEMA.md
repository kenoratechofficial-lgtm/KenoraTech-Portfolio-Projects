# KenoraProductLaunch database schema

MongoDB collection: kenoraproductlaunchrecords. Mongoose fields: title (required, trimmed, max 120), description (required, trimmed, max 1000), status (default New, max 40), createdAt (indexed date), plus created/updated timestamps. API list limits results to 100, newest first. Records are not linked to authenticated users because authentication is not part of this demo.


Local demo behavior: when MONGODB_URI is blank, API records are held in memory for the life of that server process and are lost when it stops. Configure MongoDB before expecting persistent records.

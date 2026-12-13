# splitwise-server

Express and MongoDB API for splitting shared expenses inside groups. It is the back end for splitwise-webapp. Users sign up, create groups, add members, record expenses, and see who owes whom.

## Status

A personal project built to learn full-stack development. It is not deployed as a public service, and it has no automated tests yet.

## Features

- **Accounts:** sign up, sign in, auto-login from a stored token, change password, edit password, and delete an account. Account deletion and password changes are confirmed through a link sent by email.
- **Groups:** create and delete groups, add members, add contacts, leave a group, and fetch a group with its details.
- **Expenses:** add, edit and delete expenses inside a group.
- **Debts:** find-debts.js calculates who owes whom in a group from the recorded expenses.
- **Activity feed:** each user can fetch their own activity. Adding, editing or deleting an expense, and adding a contact, each write an activity entry.
- **Background jobs:** Agenda, which stores its jobs in MongoDB, sends the delete-account and change-password emails and writes the activity entries.
- **Sample data:** load-sample-data.js fills the database with fake users, groups and expenses for local testing.

## Stack

- Node.js with Express 4
- MongoDB with Mongoose 8
- Agenda for background jobs
- Nodemailer over Gmail SMTP for email
- Security middleware: helmet, hpp, xss-clean, express-mongo-sanitize, and cors
- JWT for authentication, bcrypt for password hashing

## Routes

- /auth: signup, signin, autoLogin, change-password, edit-password
- /group: create-group, delete-group, add-member, add-contacts, leave-group, get-group/:groupId, get-group-details/:groupId
- /user: findUser, editName, editDisplayPicture, getMyActivities, delete-account-request, delete-account
- /expense: add-expense/:groupId, edit-expense/:groupId, delete-expense/:groupId

## Configuration

Set these environment variables:

- MONGO_URI: MongoDB connection string
- JWT_SECRET: secret used to sign and verify tokens
- CLIENT_URI: base URL of the web app, used to build the links in emails
- MAIL_USERNAME and MAIL_PASSWORD: the Gmail address and an app password used to send email
- PORT (optional): the port to listen on. Defaults to 5001.

## Running it

You need Node.js and a MongoDB database.

~~~
npm install
export MONGO_URI=mongodb://localhost:27017/splitwise
export JWT_SECRET=a_long_random_value
export CLIENT_URI=http://localhost:3000
export MAIL_USERNAME=you@gmail.com
export MAIL_PASSWORD=your_app_password
npm start
~~~

To load sample data, run node load-sample-data.js after the database is reachable.

## Notes

- Email links carry the token that confirms the action, so set CLIENT_URI to the real web app address and keep the mail account secure.

# InkSpace – Smart Markdown Notes App

InkSpace is a full-stack notes management application built using the MERN stack. It provides users with a simple and organized workspace to create, edit, manage and share notes.

The application combines Markdown editing, Google authentication, note organization, public sharing and PIN-based security in one platform.

## Features

- **Google Authentication:** Secure login using Google.
- **Notes Management:** Create, view, edit and delete notes.
- **Markdown Editor:** Write notes using Markdown with a live preview.
- **Favorites:** Mark important notes for quick access.
- **Recently Edited:** Access notes based on their latest updates.
- **Public Sharing:** Generate shareable links for notes.
- **PIN Lock:** Protect private notes using a four-digit PIN.

## Technologies Used

- **Frontend:** React.js, Vite, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose
- **Authentication:** Firebase Authentication
- **Markdown Rendering:** React Markdown
- **Version Control:** Git and GitHub

## Application Architecture

InkSpace follows a client-server architecture.

- **Frontend:** React.js handles the user interface and user interactions.
- **Backend:** Node.js and Express.js handle application logic and REST API requests.
- **Database:** MongoDB stores notes and their associated information.
- **Authentication:** Firebase Authentication manages Google sign-in.

## Project Structure

InkSpace/
│
├── client/                 # React frontend
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── firebase/
│
├── server/                 # Node.js and Express backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   └── utils/
│
├── README.md
└── .gitignore

## Setup and Installation

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Firebase project with Google Authentication enabled

### 1. Clone the Repository

git clone https://github.com/pallavidhamande12-prog/InkSpace.git
cd InkSpace

### 2. Install Dependencies

Install backend dependencies:

npm --prefix server install

Install frontend dependencies:

npm --prefix client install

### 3. Configure Environment Variables

Create a `.env` file inside the `server` folder and configure the required MongoDB and Firebase Admin credentials. Refer to `server/.env.example` for the required variables.

Create a `.env` file inside the `client` folder and add the Firebase configuration variables required by the application.

### 4. Run the Application

Start the backend server:

npm --prefix server run dev

Start the frontend in a separate terminal:

npm --prefix client run dev

Open the local URL displayed by Vite in your browser to access InkSpace.

## Testing

The application was tested across its major workflows, including:

- Google authentication.
- Creating, editing and deleting notes.
- Markdown editing and preview.
- Favorites and recently edited notes.
- Public note sharing.
- PIN-based note locking and unlocking.

Additional checks included frontend linting, production build verification and automated backend security tests for note locking.

## AI Development Experience – Code0

Code0 VS Code Extension was used as an AI-assisted development tool during the development of InkSpace.

The following are five key development activities where Code0 assisted:

**1. Authentication**
- Assisted with Google login integration.
- Independently verified login, logout and authentication flow.

**2. Backend and Database Integration**
- Assisted with REST API development and MongoDB integration.
- Tested API responses and database operations.

**3. Notes Management**
- Assisted with implementing CRUD operations.
- Verified note creation, editing and deletion.

**4. Markdown and Note Organization**
- Assisted with Markdown editor, live preview, favorites and recently edited features.
- Independently verified rendering and note organization.

**5. Public Sharing and Security**
- Assisted with public note sharing and four-digit PIN locking.
- Tested sharing access, PIN verification and locked-note protection.

Code0 helped accelerate development and debugging. The generated changes were reviewed, tested and verified independently before being included in the application.

## Known Limitations

- Real-time collaborative editing is not currently implemented.
- Publicly shared notes are read-only.
- PIN recovery is not currently available.
- Search and notification interface elements are not fully implemented.
- The application currently uses a local backend URL and requires configuration for deployment.

## Future Improvements

- Implement real-time collaborative editing.
- Add note search and notification functionality.
- Improve deployment and production configuration.

## GitHub Repository

[InkSpace – GitHub Repository](https://github.com/pallavidhamande12-prog/InkSpace)
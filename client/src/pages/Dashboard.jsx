import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import NoteCard from "../components/NoteCard";

function Dashboard({ user }) {

  // Temporary sample notes
  const notes = [
    {
      id: 1,
      title: "My First Note",
      content: "Welcome to InkSpace! Start writing down your thoughts and ideas.",
      date: "Today",
      isFavourite: true,
    },
    {
      id: 2,
      title: "Project Ideas",
      content: "Ideas and plans for upcoming projects. Keep everything organised.",
      date: "Yesterday",
      isFavourite: false,
    },
    {
      id: 3,
      title: "Learning React",
      content: "Components, JSX, Props, State and Hooks. My React learning journey.",
      date: "Dec 18, 2026",
      isFavourite: true,
    },
    {
      id: 4,
      title: "Meeting Notes",
      content: "Important points and discussions from the latest meeting.",
      date: "Dec 17, 2026",
      isFavourite: false,
    },
  ];

  return (
    <div className="app-container">

      <Sidebar user={user} />

      <main className="main-content">

        <Header />

        <section className="dashboard-welcome">
          <div>
            <h2>Welcome back! 👋</h2>
            <p>Your thoughts, all in one place.</p>
          </div>

          <div className="notes-count">
            <span>{notes.length}</span>
            <p>Total Notes</p>
          </div>
        </section>

        <section className="notes-section">

          <div className="section-heading">
            <div>
              <h2>Your Notes</h2>
              <p>Pick up where you left off.</p>
            </div>
          </div>

          <div className="notes-grid">

            {notes.map((note) => (
              <NoteCard
                key={note.id}
                title={note.title}
                content={note.content}
                date={note.date}
                isFavourite={note.isFavourite}
              />
            ))}

          </div>

        </section>

      </main>

    </div>
  );
}

export default Dashboard;
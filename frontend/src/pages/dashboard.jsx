
import "./dashboard.css";

const reports = [
  {
    id: 1,
    title: "Black Wallet",
    type: "Lost",
    category: "Accessories",
    location: "University Library",
    date: "Nov 25, 2026",
  },
  {
    id: 2,
    title: "Blue Water Bottle",
    type: "Found",
    category: "Personal Items",
    location: "Building B",
    date: "Nov 26, 2026",
  },
];

const matches = [
  {
    id: 1,
    title: "Black Leather Wallet",
    category: "Accessories",
    location: "University Library",
    score: 95,
    level: "High Potential Match",
  },
  {
    id: 2,
    title: "Black Small Wallet",
    category: "Accessories",
    location: "Student Center",
    score: 72,
    level: "Possible Match",
  },
];

function Dashboard() {
  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <span>MY ACCOUNT</span>
        <h1>Student Dashboard</h1>
        <p>Welcome to your personal FindIt dashboard!</p>
      </div>

      <div className="dashboard-stats">
        <div className="dashboard-stat">
          <h3>My Lost Items</h3>
          <p>1</p>
        </div>

        <div className="dashboard-stat">
          <h3>My Found Items</h3>
          <p>1</p>
        </div>

        <div className="dashboard-stat">
          <h3>Suggested Matches</h3>
          <p>2</p>
        </div>
      </div>

      <section className="dashboard-reports">
        <h2>My Recent Reports</h2>

        <div className="reports-container">
          {reports.map((report) => (
            <div className="report-card" key={report.id}>
              <span className={`report-type ${report.type.toLowerCase()}`}>
                {report.type}
              </span>
              <h3>{report.title}</h3>
              <p>Category: {report.category}</p>
              <p>Location: {report.location}</p>
              <p>Date: {report.date}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-matches">
        <h2>Suggested Matches</h2>

        <div className="matches-container">
          {matches.map((match) => (
            <div className="match-card" key={match.id}>
              <div className="match-info">
                <h3>{match.title}</h3>
                <p>{match.category} • {match.location}</p>
                <span className={`match-label ${
                  match.score >= 90 ? "high" : "possible"
                }`}>
                  {match.level}
                </span>
              </div>

              <div className="match-score">
                <strong>{match.score}%</strong>
                <p>Match Score</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;

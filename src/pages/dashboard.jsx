import Calendar from "../components/Calendar";

function Dashboard() {
  return (
    <div className="dashboard">

      <div className="calendar-section">
        <Calendar />
      </div>

      <div className="summary-section">
        <h2>Current Week</h2>

        <p>1 Aug - 7 Aug</p>

        <h3>Tasks</h3>

        <ul>
          <li>Learn LinkedList</li>
          <li>Solve 20 DSA Questions</li>
          <li>Gym 5 Days</li>
        </ul>
      </div>

    </div>
  );
}

export default Dashboard;
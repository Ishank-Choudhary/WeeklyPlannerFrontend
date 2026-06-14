import Calendar from "../components/Calendar";

export default function CalendarPage() {
  return (
    <div style={{ padding: 24, display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: 'min(900px, 100%)' }}>
        <h2 style={{ color: 'white', textAlign: 'center' }}>Calendar</h2>
        <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center' }}>
          <Calendar view="month" />
        </div>
      </div>
    </div>
  );
}

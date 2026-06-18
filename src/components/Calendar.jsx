import { useState, useEffect } from "react";

function Calendar({ view = 'year', initialMonth, initialYear }) {
  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const todayIso = `${currentYear}-${String(currentMonth + 1).padStart(2,'0')}-${String(currentDay).padStart(2,'0')}`;

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const NOTES_KEY = 'calendar-notes-v1';

  const [selectedDate, setSelectedDate] = useState(todayIso); // ISO date string YYYY-MM-DD
  const [notes] = useState(() => {
    try {
      const raw = localStorage.getItem(NOTES_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore localStorage parse errors
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore localStorage write errors
    }
  }, [notes]);

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const shortDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const handlePrevYear = () => setSelectedYear((y) => y - 1);
  const handleNextYear = () => setSelectedYear((y) => y + 1);
  const handleToday = () => setSelectedYear(currentYear);

  // month view state
  const [selectedMonth, setSelectedMonth] = useState(typeof initialMonth === 'number' ? initialMonth : currentMonth);
  const [selectedYearForMonth, setSelectedYearForMonth] = useState(typeof initialYear === 'number' ? initialYear : currentYear);
  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYearForMonth(selectedYearForMonth - 1);
    } else setSelectedMonth((m) => m - 1);
  };
  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYearForMonth(selectedYearForMonth + 1);
    } else setSelectedMonth((m) => m + 1);
  };
  const renderMonth = (mIndex) => {
    const firstDay = new Date(selectedYear, mIndex, 1).getDay();
    const daysInMonth = new Date(selectedYear, mIndex + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    return (
      <div key={mIndex} className="month-box">
        <div className="month-name">{months[mIndex]}</div>
        <div className="date-grid">
          {days.map((dn) => (
            <div key={dn} className="day-name small">{dn}</div>
          ))}
          {cells.map((c, idx) => {
            const isToday = c === currentDay && mIndex === currentMonth && selectedYear === currentYear;
            const iso = c ? `${selectedYear}-${String(mIndex+1).padStart(2,'0')}-${String(c).padStart(2,'0')}` : null;
            const isSelected = iso && iso === selectedDate;
            return (
              <div
                key={idx}
                role={c ? 'button' : undefined}
                tabIndex={c ? 0 : -1}
                onKeyDown={c ? (e)=>{ if (e.key === 'Enter') setSelectedDate(iso);} : undefined}
                onClick={c ? ()=>setSelectedDate(iso) : undefined}
                className={`date-cell ${isToday ? 'current-date' : ''} ${isSelected ? 'selected-date' : ''}`}
                aria-label={c ? `${months[mIndex]} ${c}, ${selectedYear}` : ''}
                data-date={iso}
              >
                {c || ''}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // If month view requested, render single month UI
  if (view === 'month') {
    const daysInMonth = new Date(selectedYearForMonth, selectedMonth + 1, 0).getDate();
    const firstDay = new Date(selectedYearForMonth, selectedMonth, 1).getDay();
    const dates = [];
    for (let i = 0; i < firstDay; i++) dates.push(null);
    for (let d = 1; d <= daysInMonth; d++) dates.push(d);

    return (
      <div className="calendar calendar-month">
        <div className="calendar-control-row">
          <button className="calendar-icon-btn" type="button" onClick={() => setSelectedYearForMonth((year) => year - 1)} aria-label="Previous year">‹</button>
          <div className="calendar-control-value">{selectedYearForMonth}</div>
          <button className="calendar-icon-btn" type="button" onClick={() => setSelectedYearForMonth((year) => year + 1)} aria-label="Next year">›</button>
        </div>

        <div className="calendar-control-row month-control">
          <button className="calendar-icon-btn ghost" type="button" onClick={handlePrevMonth} aria-label="Previous month">‹</button>
          <div className="calendar-month-name">{months[selectedMonth]}</div>
          <button className="calendar-icon-btn ghost" type="button" onClick={handleNextMonth} aria-label="Next month">›</button>
        </div>

        <div className="calendar-days">
          {shortDays.map((day)=> <div key={day} className="day-name">{day}</div>)}
        </div>

        <div className="calendar-dates">
          {dates.map((date, index)=>{
            const isToday = date === currentDay && selectedMonth === currentMonth && selectedYearForMonth === currentYear;
            const iso = date ? `${selectedYearForMonth}-${String(selectedMonth+1).padStart(2,'0')}-${String(date).padStart(2,'0')}` : null;
            const isSelected = iso && iso === selectedDate;
            return (
              <div
                key={index}
                className={`calendar-date ${isToday ? 'current-date' : ''} ${isSelected ? 'selected-date' : ''}`}
                role={date ? 'button' : undefined}
                tabIndex={date ? 0 : -1}
                aria-label={date ? `${months[selectedMonth]} ${date}, ${selectedYearForMonth}` : ''}
                data-date={iso}
                onClick={date ? () => setSelectedDate(iso) : undefined}
                onKeyDown={date ? (e) => { if (e.key === 'Enter') setSelectedDate(iso); } : undefined}
              >
                {date}
              </div>
            );
          })}
        </div>

        <div className="calendar-legend">
          <span><i className="legend-dot today-dot"></i>Today</span>
          <span><i className="legend-dot selected-dot"></i>Selected</span>
        </div>
      </div>
    );
  }

  // default: year view
  return (
    <div className="calendar">
      <div className="calendar-header">
        <button className="nav-btn" onClick={handlePrevYear}>←</button>

        <div className="calendar-selectors">
          <select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))} className="year-select">
            {Array.from({ length: 21 }, (_, i) => currentYear - 10 + i).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        <button className="nav-btn" onClick={handleNextYear}>→</button>
        <button className="today-btn" onClick={handleToday}>Today</button>
      </div>

      <div className="year-calendar">
        <div className="month-grid">
          {months.map((_, i) => renderMonth(i))}
        </div>
      </div>
    </div>
  );
}

export default Calendar;

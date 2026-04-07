import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState({ meetings: [], tasks: [], projects: [], calendarEvents: [] });
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [newEvent, setNewEvent] = useState({ title: '', type: 'important', color: '#dc2626' });
  
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const load = () => {
    Promise.all([api.getMeetings(), api.getTasks(), api.getProjects(), api.getCalendarEvents()])
      .then(([m, t, p, ce]) => setEvents({ meetings: m, tasks: t, projects: p, calendarEvents: ce }))
      .catch(console.error);
  };

  useEffect(() => { load(); }, []);

  const daysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const getEventsForDay = (day) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayEvents = [];

    events.meetings.filter(m => m.date === dateStr).forEach(m => dayEvents.push({ ...m, eventType: 'meeting', color: '#3b82f6', label: `14:00 ${m.title}` }));
    events.tasks.filter(t => t.dueDate === dateStr).forEach(t => dayEvents.push({ ...t, eventType: 'task', color: '#f59e0b', label: `✅ ${t.title}` }));
    events.projects.filter(p => p.endDate === dateStr).forEach(p => dayEvents.push({ ...p, eventType: 'project', color: '#22c55e', label: `🏁 Due: ${p.name}` }));
    events.calendarEvents.filter(ce => ce.date === dateStr).forEach(ce => dayEvents.push({ ...ce, eventType: 'custom', color: ce.color, label: `⭐ ${ce.title}` }));

    return dayEvents;
  };

  const handleAddEvent = async () => {
    if (!newEvent.title) return showToast('Title required', 'error');
    if (!selectedDate) return;
    
    try {
      await api.createCalendarEvent({ 
        title: newEvent.title, 
        date: selectedDate, 
        type: newEvent.type, 
        color: newEvent.color 
      });
      showToast('Event added', 'success');
      setShowModal(false);
      setNewEvent({ title: '', type: 'important', color: '#dc2626' });
      load();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const delCustomEvent = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete event?')) return;
    try {
      await api.deleteCalendarEvent(id);
      showToast('Event deleted', 'success');
      load();
    } catch (err) { showToast(err.message, 'error'); }
  };

  const renderCells = () => {
    const cells = [];
    const emptyDays = firstDayOfMonth(currentDate);
    const totalDays = daysInMonth(currentDate);

    for (let i = 0; i < emptyDays; i++) {
      cells.push(<div key={`empty-${i}`} className="calendar-cell empty" />);
    }

    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayEvents = getEventsForDay(day);
      const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString();

      cells.push(
        <div key={day} className={`calendar-cell ${isToday ? 'today' : ''}`} onClick={() => {
          if (isAdmin) {
            setSelectedDate(dateStr);
            setShowModal(true);
          }
        }}>
          <div className="calendar-day-number">{day}</div>
          <div className="calendar-events">
            {dayEvents.map((evt, i) => (
              <div key={evt.id || i} className="calendar-event-pill" style={{ background: `${evt.color}20`, color: evt.color, borderLeft: `2px solid ${evt.color}` }} title={evt.label}>
                <span className="truncate">{evt.label}</span>
                {evt.eventType === 'custom' && isAdmin && (
                  <span className="event-del" onClick={(e) => delCustomEvent(e, evt.id)}>×</span>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }
    return cells;
  };

  return (
    <div>
      <style>{`
        .calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 1px; background: var(--border-light); border: 1px solid var(--border-light); border-radius: 12px; overflow: hidden; }
        .calendar-header-cell { background: var(--bg); padding: 12px; text-align: center; font-weight: 600; font-size: 13px; color: var(--text-muted); }
        .calendar-cell { background: #fff; min-height: 120px; padding: 8px; transition: background 0.2s; cursor: pointer; }
        .calendar-cell:hover { background: #f8fafc; }
        .calendar-cell.empty { background: #fdfdfd; cursor: default; }
        .calendar-cell.today { background: #eff6ff; }
        .calendar-day-number { font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 8px; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 50%; }
        .calendar-cell.today .calendar-day-number { background: var(--primary); color: #fff; }
        .calendar-events { display: flex; flex-direction: column; gap: 4px; }
        .calendar-event-pill { font-size: 11px; padding: 4px 6px; border-radius: 4px; font-weight: 600; display: flex; justify-content: space-between; align-items: center; }
        .truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .event-del { cursor: pointer; opacity: 0.5; padding: 0 2px; }
        .event-del:hover { opacity: 1; color: red; }
      `}</style>

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div className="page-title">Calendar</div>
          <div className="page-subtitle">Manage upcoming meetings, due dates, and important events</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)' }}>
          <button className="btn btn-outline btn-sm" onClick={prevMonth}>←</button>
          <span style={{ fontWeight: 700, minWidth: 140, textAlign: 'center' }}>
            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <button className="btn btn-outline btn-sm" onClick={nextMonth}>→</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#3b82f6' }} /> Meetings</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b' }} /> Task Due</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e' }} /> Project Due</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#dc2626' }} /> Custom/Important</div>
        {isAdmin && <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>Click on any day to add a custom event</div>}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="calendar-grid">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="calendar-header-cell">{d}</div>
          ))}
          {renderCells()}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Add Custom Event for {selectedDate}</span>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Event Title*</label>
                <input className="form-control" value={newEvent.title} onChange={e => setNewEvent({ ...newEvent, title: e.target.value })} autoFocus />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-control" value={newEvent.type} onChange={e => setNewEvent({ ...newEvent, type: e.target.value })}>
                    <option value="important">Important</option>
                    <option value="milestone">Milestone</option>
                    <option value="holiday">Holiday/OOO</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Color</label>
                  <input type="color" className="form-control" style={{ padding: 4, height: 42 }} value={newEvent.color} onChange={e => setNewEvent({ ...newEvent, color: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddEvent}>Add Event</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;

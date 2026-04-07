const mongoose = require('mongoose');
const { Schema } = mongoose;

const UserSchema = new Schema({
  name:       { type: String, required: true },
  email:      { type: String, required: true, unique: true, lowercase: true },
  password:   { type: String, required: true },
  role:       { type: String, enum: ['admin','member'], default: 'member' },
  avatar:     { type: String, default: '' },
  department: { type: String, default: 'General' },
  status:     { type: String, default: 'active' },
  phone:      { type: String, default: '' },
  bio:        { type: String, default: '' },
  skills:     { type: [String], default: [] },
  experience: { type: String, default: '' },
  linkedin:   { type: String, default: '' },
  isNewUser:  { type: Boolean, default: true },
}, { timestamps: true });

const TeamMemberSchema = new Schema({
  _id: false,
  id:       String,
  name:     String,
  email:    String,
  avatar:   String,
  role:     String,
  progress: { type: Number, default: 0 },
});

const ProjectSchema = new Schema({
  name:        { type: String, required: true },
  description: { type: String, default: '' },
  status:      { type: String, default: 'planning' },
  priority:    { type: String, default: 'medium' },
  progress:    { type: Number, default: 0 },
  startDate:   { type: String, default: '' },
  endDate:     { type: String, default: '' },
  tags:        [String],
  teamMembers: [TeamMemberSchema],
}, { timestamps: true });

const TaskSchema = new Schema({
  title:       { type: String, required: true },
  description: { type: String, default: '' },
  projectId:   { type: Schema.Types.ObjectId, ref: 'Project', default: null },
  assigneeId:  { type: Schema.Types.ObjectId, ref: 'User',    default: null },
  status:      { type: String, default: 'todo' },
  priority:    { type: String, default: 'medium' },
  dueDate:     { type: String, default: '' },
  tags:        [String],
}, { timestamps: true });

const ContactSchema = new Schema({
  name:    { type: String, required: true },
  email:   { type: String, required: true },
  phone:   { type: String, default: '' },
  company: { type: String, default: '' },
  role:    { type: String, default: '' },
  status:  { type: String, default: 'active' },
  notes:   { type: String, default: '' },
  avatar:  { type: String, default: '' },
}, { timestamps: true });

const MessageSchema = new Schema({
  fromId:      { type: Schema.Types.ObjectId, ref: 'User' },
  fromName:    String,
  toId:        { type: Schema.Types.ObjectId, ref: 'User',    default: null },
  projectId:   { type: Schema.Types.ObjectId, ref: 'Project', default: null },
  content:     { type: String, required: true },
  isBroadcast: { type: Boolean, default: false },
  read:        { type: Boolean, default: false },
}, { timestamps: true });

const AttendeeSchema = new Schema({
  _id: false, id: String, name: String, email: String, avatar: String,
});

const MeetingSchema = new Schema({
  title:       { type: String, required: true },
  description: { type: String, default: '' },
  projectId:   { type: Schema.Types.ObjectId, ref: 'Project', default: null },
  date:        String,
  time:        String,
  duration:    { type: Number, default: 30 },
  meetingLink: { type: String, default: '' },
  attendees:   [AttendeeSchema],
  status:      { type: String, default: 'upcoming' },
}, { timestamps: true });

const CalendarEventSchema = new Schema({
  title:     { type: String, required: true },
  date:      String,
  type:      { type: String, default: 'general' },
  color:     { type: String, default: '#5b67f8' },
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', default: null },
}, { timestamps: true });

const ActivitySchema = new Schema({
  type:    String,
  message: String,
  userId:  { type: Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

const NotificationSchema = new Schema({
  userId:  { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type:    String,
  icon:    String,
  title:   String,
  sub:     String,
  read:    { type: Boolean, default: false },
}, { timestamps: true });

module.exports = {
  User:          mongoose.model('User',          UserSchema),
  Project:       mongoose.model('Project',       ProjectSchema),
  Task:          mongoose.model('Task',          TaskSchema),
  Contact:       mongoose.model('Contact',       ContactSchema),
  Message:       mongoose.model('Message',       MessageSchema),
  Meeting:       mongoose.model('Meeting',       MeetingSchema),
  CalendarEvent: mongoose.model('CalendarEvent', CalendarEventSchema),
  Activity:      mongoose.model('Activity',      ActivitySchema),
  Notification:  mongoose.model('Notification',  NotificationSchema),
};

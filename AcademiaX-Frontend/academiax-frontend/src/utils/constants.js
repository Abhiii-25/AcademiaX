// These values must mirror the backend exactly - com.academiax.constant.RoleType
export const ROLES = {
  ADMIN: 'ROLE_ADMIN',
  FACULTY: 'ROLE_FACULTY',
  STUDENT: 'ROLE_STUDENT',
};

export const ROLE_HOME_ROUTE = {
  [ROLES.ADMIN]: '/admin/dashboard',
  [ROLES.FACULTY]: '/faculty/dashboard',
  [ROLES.STUDENT]: '/student/dashboard',
};

// localStorage keys
export const STORAGE_KEYS = {
  TOKEN: 'academiax_token',
  USER: 'academiax_user',
};

// Matches com.academiax.constant.MaterialType
export const MATERIAL_TYPES = ['PDF', 'PPT', 'NOTES', 'VIDEO_LINK'];

// Matches com.academiax.constant.AttendanceStatus
export const ATTENDANCE_STATUSES = ['PRESENT', 'ABSENT'];

// Standard department codes seeded by the backend DataSeeder
export const DEPARTMENT_CODES = ['CSE', 'IT', 'ECE', 'EEE', 'AIML', 'MECH', 'CIVIL'];

export const DAYS_OF_WEEK = [
  'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY',
];

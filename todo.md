# Project TODO

## Frontend Features
- [x] Dashboard layout with sidebar navigation
- [x] Issues table displaying ID, timestamp, description, severity, and status
- [x] Log New Issue form with description input and severity selector (Low, Medium, High)
- [x] Severity badges with color coding (red=High, yellow=Medium, green=Low)
- [x] Issue status management (mark as Resolved or Closed)
- [x] Summary stats cards: total issues, open issue count, high-severity issue count
- [x] Filter and search functionality by severity or status

## Backend Features
- [x] Migrate SQLite data to MySQL backend
- [x] Create API endpoints for CRUD operations on issues
- [x] Implement API endpoints for summary statistics
- [x] Implement API endpoints for filtering and searching issues

## Styling and Polish
- [x] Implement elegant and professional visual design
- [x] Ensure responsive design for various screen sizes

## Technical Tasks
- [x] Design and implement Drizzle schema for issues table
- [x] Create Drizzle migrations for the new schema
- [x] Implement tRPC procedures for all backend functionalities
- [x] Integrate tRPC with the React frontend
- [ ] Write Vitest tests for backend procedures
- [ ] Verify data integrity after migration
- [x] Add search input and client-side text-search support for issues
- [ ] Implement SQLite-to-MySQL migration script for existing data
- [x] Add delete endpoint and UI for removing issues with proper query invalidation
- [x] Enhance enterprise UI polish with refined theming and typography
- [x] Validate responsive design across all screen sizes (tested on mobile 375x812 and desktop)


## Multilingual Support
- [ ] Install i18n dependencies (react-i18next, i18next)
- [ ] Create translation file structure and translation files
- [ ] Integrate i18n into React components
- [ ] Add language selector to sidebar
- [ ] Persist language preference in localStorage
- [ ] Test multilingual functionality across all pages

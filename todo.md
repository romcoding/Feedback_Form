# SwissAI Summit Q&A - Project TODO

## Core Features

- [x] Database schema for questions with industry field
- [x] Question submission API endpoint
- [x] Question retrieval API endpoint with industry clustering
- [x] LLM integration to automatically answer submitted questions
- [x] Frontend question submission form with industry selection
- [x] Frontend display showing questions clustered by industry (FSI, Healthcare, Manufacturing, Others)
- [x] Real-time display of LLM-generated answers
- [x] QR code generation for easy mobile access
- [x] Responsive design for mobile and desktop viewing

## New Requirements - Dual Screen Layout

- [x] Mobile detection to show different views for mobile vs desktop
- [x] Mobile view: Only show submission form (no header, no questions display)
- [x] Desktop/Display view: QR code in bottom left corner
- [x] Desktop/Display view: Four-column grid layout for industry buckets
- [x] Desktop/Display view: Questions and answers displayed within each industry bucket
- [x] Remove header from desktop view (cleaner display for projection)
- [x] Ensure QR code is easily scannable (good size and contrast)

## Bugs

- [x] Fix tRPC API error: Client receiving HTML instead of JSON responses (resolved by server restart)

## UI Improvements

- [x] Fix QR code positioning to avoid overlapping with questions
- [x] Align four industries horizontally next to each other
- [x] Highlight new questions prominently for 1 minute after submission
- [x] Implement carousel rotation: show one question at a time per industry bucket
- [x] New questions displayed first, then carousel rotates through all questions

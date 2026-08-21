# Defect / Test Checklist

Build: TG2 MIGRATION 013A GITHUB CORRECTED INPUT UX

## PASS
- rebuilt from protected 012
- JavaScript syntax
- module imports
- HTML entry points
- failed 013 `window..` leftover absent
- speech-synthesis startup code absent
- Type button
- Speak button
- Stop speaking state
- manual editing stops dictation
- selectionStart / selectionEnd insertion
- equal Type / Speak layout
- high-risk TypeScript JavaScript checks
- secret scan
- ZIP integrity

## TEST FIRST AFTER GITHUB UPLOAD
1. Home page renders rather than blue/blank screen
2. Open Solve a Problem
3. Type button allows normal editing anywhere
4. Speak changes immediately to Stop speaking
5. dictated text appears
6. click into an earlier word while speaking
7. microphone stops
8. edit the earlier word normally
9. place cursor in the middle and press Speak again
10. new speech inserts at that location

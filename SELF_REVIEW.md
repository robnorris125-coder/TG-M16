# TG2 012 Self Review

## What improved

### Voice
The implementation is materially clearer than 011 because the user controls the end of the speech session. The visual control says Stop speaking before recognition is established, and Chrome session drop-outs are treated as a reconnect rather than a completed answer.

### Solve a Problem
The product no longer needs to manufacture a generic strategic action to appear useful. The value is in structuring the problem cleanly and sending a high-quality brief to Expert Review.

### Find Opportunities
Tracking an identified opportunity is separated from claiming to know the correct strategy. This is more credible.

### Review My Business
Evidence and priority remain useful, but Expert Review is treated as judgement rather than pretending a generic algorithm is an expert.

### Numbers
This remains the strongest deterministic part of the product because the system can calculate real commercial scenarios without pretending.

### My Plan
Removing generic role suggestions reduces noise and reduces the risk that generic content is mistaken for tailored advice.

### My Progress
This is closer to real customer value because it asks what changed, not merely whether a task was ticked off.

## Remaining concerns

- Web Speech API behaviour varies by Chrome version, device and permission state. Static code checks cannot prove the Chromebook microphone works.
- localStorage remains a prototype data layer.
- Expert Review status and notifications are still local test behaviour, not a production operations system.
- the full new-user to returning-user lifecycle still needs to be tested on the deployed build.

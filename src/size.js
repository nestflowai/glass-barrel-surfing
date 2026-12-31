// How long the ride in The Glass House is, and what follows from it. No imports, so every file can read it while it loads
export const RUN=300;                 // meters a wave rolls after it breaks. The same for every size, so every size ends at the same beach
export const EX=RUN-150,              // how much longer than the first hall
 WIDE=40+.8*(RUN+20),                 // half the width of the water at the beach
 STEP=EX>60?20.1:13.4;                // from one roof arch to the next

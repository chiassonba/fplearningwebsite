# FPLab stock applet template

The working specimen is `../fplab-template.html`, listed only under Under Construction for owner QA. Don't adopt this scaffold elsewhere before approval.

After approval, copy the specimen to a new slug and change the title, subject, worked example, and topic module. Keep the shared masthead, toolbar, student-code hookup, theme, and quiz runtime. Use the diagram panel and the optional Explore panel for the experiment or visualization. Avoid changing the shared files for an individual lab.

In the topic module, provide task types with an ID, label, category (application, algebra, or theory), and a function that generates a fresh question. Supply the prompt, actual givens, numeric answer or fixed choices, units, and worked steps. Pass a draw function for the assigned diagram. The shell starts with Mixed selected, shuffles five application, three algebra, and two theory questions per ten, validates attempts, and submits only valid graded checks under the confirmed student code. Each category needs multiple distinct task types, not just alternate numbers.

Before release, verify that desktop uses the available width without larger text, Mobile stays stacked, Enlarge shows only the chosen diagram, every problem type, the code carried over from the index and to another applet, correct and incorrect grading, and a saved receipt from a test receiver. Check realistic ranges and the math independently. Request the receiver slug update if the approved production list does not yet contain it. Never test by writing synthetic attempts to an actual student's record.
